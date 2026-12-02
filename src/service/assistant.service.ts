import {
  AssistantChatRequest,
  AssistantRating,
  AssistantChatResponse,
  AssistantToolUsage,
} from "@/interfaces/assistant.interface";
import { api, getAccessToken, logout } from "./api";

// O modelo roda local (Ollama) e pode demorar. A API corta em 180s; aqui
// damos uma folga.
const ASSISTANT_TIMEOUT_MS = 200_000;

export const PostAssistantChat = async (
  body: AssistantChatRequest,
  signal?: AbortSignal,
): Promise<AssistantChatResponse> => {
  const response = await api.post<AssistantChatResponse>(
    "/assistant/chat",
    body,
    { timeout: ASSISTANT_TIMEOUT_MS, signal },
  );
  return response.data;
};

export interface AssistantStreamHandlers {
  /** A Bia chamou uma ferramenta (relatório, estoque...) */
  onTool: (tool: AssistantToolUsage) => void;
  /** Pedaço do texto da resposta */
  onDelta: (delta: string) => void;
  /** Descartar o texto parcial: era só um preâmbulo antes de uma consulta */
  onReset: () => void;
}

/** Erro com a mensagem da API, para mostrar direto ao usuário */
export class AssistantStreamError extends Error {}

/**
 * Pergunta à Bia com a resposta em streaming (Server-Sent Events). Usa fetch
 * porque o axios não entrega o corpo aos poucos no navegador. Resolve com a
 * resposta completa no evento "done".
 */
export async function StreamAssistantChat(
  body: AssistantChatRequest,
  handlers: AssistantStreamHandlers,
  signal?: AbortSignal,
): Promise<AssistantChatResponse> {
  const token = await getAccessToken();
  let response: Response;
  try {
    response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/assistant/chat/stream`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
        credentials: "include",
        signal,
      },
    );
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new AssistantStreamError(
      "Não foi possível conectar ao servidor. Verifique sua conexão.",
    );
  }

  if (!response.ok || !response.body) {
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      await logout(
        data?.code === "SESSION_REPLACED"
          ? "/login?reason=session_replaced"
          : undefined,
      );
    }
    throw new AssistantStreamError(
      data?.error || "Não foi possível falar com a Bia.",
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // Eventos SSE são separados por linha em branco
    let sep: number;
    while ((sep = buffer.indexOf("\n\n")) !== -1) {
      const raw = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);

      let event = "message";
      let data = "";
      for (const line of raw.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) data += line.slice(5).trim();
        // linhas ": ping" são só para manter a conexão viva
      }
      if (!data) continue;

      const payload = JSON.parse(data);
      switch (event) {
        case "tool":
          handlers.onTool(payload.tool);
          break;
        case "delta":
          handlers.onDelta(payload.delta);
          break;
        case "reset":
          handlers.onReset();
          break;
        case "done":
          return payload.response as AssistantChatResponse;
        case "error":
          throw new AssistantStreamError(
            payload.error || "Não foi possível falar com a Bia.",
          );
      }
    }
  }
  throw new AssistantStreamError("A conexão com a Bia foi interrompida.");
}

/** Avalia uma resposta da Bia. Votar de novo troca o voto. */
export const SendAssistantFeedback = async (
  interactionId: string,
  rating: AssistantRating,
  comment?: string,
): Promise<void> => {
  await api.post(`/assistant/interactions/${interactionId}/feedback`, {
    rating,
    comment: comment?.trim() || undefined,
  });
};
