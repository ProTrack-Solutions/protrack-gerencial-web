import {
  AssistantChatRequest,
  AssistantChatResponse,
} from "@/interfaces/assistant.interface";
import { api } from "./api";

// O modelo roda local (Ollama): a primeira pergunta carrega o modelo e pode
// passar de 1 minuto. A API corta em 180s; aqui damos uma folga.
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
