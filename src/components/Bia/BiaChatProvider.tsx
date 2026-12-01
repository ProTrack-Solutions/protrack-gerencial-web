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
import { isCancel } from "axios";
import {
  AssistantChatMessage,
  ChatEntry,
} from "@/interfaces/assistant.interface";
import { PostAssistantChat } from "@/service/assistant.service";
import { getApiErrorMessage } from "@/utils/apiError";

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
    return saved ? (JSON.parse(saved) as ChatEntry[]) : [];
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
    .filter((e) => !e.error)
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
    setEntries([...history, userEntry]);
    pendingRef.current = true;
    setPending(true);

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const resp = await PostAssistantChat(
        { messages: buildHistory(history, question) },
        controller.signal,
      );
      setEntries((curr) => [
        ...curr,
        {
          id: newId(),
          role: "assistant",
          content:
            resp.reply ||
            "Não consegui montar uma resposta. Tente reformular a pergunta.",
          tools: resp.tools_used,
          durationMs: resp.duration_ms,
        },
      ]);
      setUnread(true);
    } catch (err) {
      const message = isCancel(err)
        ? "Pergunta cancelada."
        : getApiErrorMessage(err, "Não foi possível falar com a Bia.");
      setEntries((curr) =>
        curr.map((e) => (e.id === userEntry.id ? { ...e, error: message } : e)),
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
