"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import {
  AssistantChatMessage,
  AssistantRating,
  ChatEntry,
} from "@/interfaces/assistant.interface";
import {
  AssistantStreamError,
  SendAssistantFeedback,
  StreamAssistantChat,
} from "@/service/assistant.service";

// Limites da API (internal/assistant/domain)
const MAX_MESSAGES = 20;
export const MAX_MESSAGE_LENGTH = 4000;

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`;

// A conversa fica na aba (sessionStorage), separada por usuário: sobrevive a
// trocar de página e a recarregar, mas some ao fechar o navegador.
const storageKey = (userId: string) => `protrack:assistant:${userId}`;

function loadConversation(userId: string): ChatEntry[] {
  try {
    const saved = sessionStorage.getItem(storageKey(userId));
    if (!saved) return [];
    // Resposta que estava chegando quando a página recarregou: descarta
    return (JSON.parse(saved) as ChatEntry[]).filter((e) => !e.streaming);
  } catch {
    return []; // conversa salva corrompida: começa do zero
  }
}

/** Histórico que vai para a API: sem perguntas que falharam e dentro dos limites */
function buildHistory(
  entries: ChatEntry[],
  question: string,
): AssistantChatMessage[] {
  const previous = entries
    .filter((e) => !e.error && !e.streaming)
    .map((e) => ({
      role: e.role,
      content:
        e.content.length > MAX_MESSAGE_LENGTH
          ? `${e.content.slice(0, MAX_MESSAGE_LENGTH - 1)}…`
          : e.content,
    }));
  return [
    ...previous.slice(-(MAX_MESSAGES - 1)),
    { role: "user", content: question },
  ];
}

interface BiaChatContextValue {
  entries: ChatEntry[];
  pending: boolean;
  /** Resposta chegou com a janelinha fechada: mostra a bolinha no botão */
  unread: boolean;
  markRead: () => void;
  ask: (question: string) => void;
  retry: (entry: ChatEntry) => void;
  cancel: () => void;
  newConversation: () => void;
  /** 👍/👎 numa resposta (com comentário opcional no 👎) */
  rate: (entryId: string, rating: AssistantRating, comment?: string) => void;
}

const BiaChatContext = createContext<BiaChatContextValue | null>(null);

export function useBiaChat() {
  const ctx = useContext(BiaChatContext);
  if (!ctx) throw new Error("useBiaChat precisa estar dentro de BiaChatProvider");
  return ctx;
}

/**
 * Estado da conversa com a Bia, no layout do dashboard: a página /assistant e
 * a janelinha flutuante usam a mesma conversa, e uma pergunta em andamento não
 * é perdida ao trocar de página. Monte com key={userId}.
 */
export function BiaChatProvider({
  userId,
  children,
}: {
  userId: string;
  children: React.ReactNode;
}) {
  const [entries, setEntries] = useState<ChatEntry[]>(() =>
    loadConversation(userId),
  );
  const [pending, setPending] = useState(false);
  const [unread, setUnread] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  // Leitura síncrona dentro de ask() sem depender de render
  const entriesRef = useRef(entries);
  const pendingRef = useRef(false);

  useEffect(() => {
    entriesRef.current = entries;
    sessionStorage.setItem(storageKey(userId), JSON.stringify(entries));
  }, [entries, userId]);

  // Sair do dashboard (logout) cancela a pergunta em andamento
  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(async (raw: string, history: ChatEntry[]) => {
    const question = raw.trim();
    if (!question || pendingRef.current) return;

    const userEntry: ChatEntry = { id: newId(), role: "user", content: question };
    // Resposta "em construção": recebe as consultas e o texto conforme chegam
    const replyId = newId();
    const placeholder: ChatEntry = {
      id: replyId,
      role: "assistant",
      content: "",
      tools: [],
      streaming: true,
    };
    setEntries([...history, userEntry, placeholder]);
    pendingRef.current = true;
    setPending(true);

    const updateReply = (fn: (e: ChatEntry) => ChatEntry) =>
      setEntries((curr) => curr.map((e) => (e.id === replyId ? fn(e) : e)));

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const resp = await StreamAssistantChat(
        { messages: buildHistory(history, question) },
        {
          onTool: (tool) =>
            updateReply((e) => ({ ...e, tools: [...(e.tools ?? []), tool] })),
          onDelta: (delta) =>
            updateReply((e) => ({ ...e, content: e.content + delta })),
          onReset: () => updateReply((e) => ({ ...e, content: "" })),
        },
        controller.signal,
      );
      // A resposta final do servidor é a fonte da verdade
      updateReply((e) => ({
        ...e,
        content:
          resp.reply ||
          "Não consegui montar uma resposta. Tente reformular a pergunta.",
        tools: resp.tools_used,
        durationMs: resp.duration_ms,
        interactionId: resp.interaction_id,
        streaming: false,
      }));
      setUnread(true);
    } catch (err) {
      const message = controller.signal.aborted
        ? "Pergunta cancelada."
        : err instanceof AssistantStreamError
          ? err.message
          : "Não foi possível falar com a Bia.";
      setEntries((curr) =>
        curr
          .filter((e) => e.id !== replyId)
          .map((e) => (e.id === userEntry.id ? { ...e, error: message } : e)),
      );
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      pendingRef.current = false;
      setPending(false);
    }
  }, []);

  const value = useMemo<BiaChatContextValue>(
    () => ({
      entries,
      pending,
      unread,
      markRead: () => setUnread(false),
      ask: (question) => send(question, entriesRef.current),
      retry: (entry) =>
        send(
          entry.content,
          entriesRef.current.filter((e) => e.id !== entry.id),
        ),
      cancel: () => abortRef.current?.abort(),
      rate: (entryId, rating, comment) => {
        const entry = entriesRef.current.find((e) => e.id === entryId);
        if (!entry?.interactionId) return;
        const previous = { feedback: entry.feedback, feedbackComment: entry.feedbackComment };
        const patch = (fields: Partial<ChatEntry>) =>
          setEntries((curr) =>
            curr.map((e) => (e.id === entryId ? { ...e, ...fields } : e)),
          );
        // Otimista: marca na hora e desfaz se a API recusar
        patch({ feedback: rating, feedbackComment: comment });
        SendAssistantFeedback(entry.interactionId, rating, comment).catch(() => {
          patch(previous);
          toast.error("Não foi possível enviar sua avaliação.");
        });
      },
      newConversation: () => {
        abortRef.current?.abort();
        setEntries([]);
        setUnread(false);
      },
    }),
    [entries, pending, unread, send],
  );

  return (
    <BiaChatContext.Provider value={value}>{children}</BiaChatContext.Provider>
  );
}
