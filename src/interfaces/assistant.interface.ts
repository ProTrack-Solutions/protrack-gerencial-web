export type AssistantRole = "user" | "assistant";

export type AssistantRating = "up" | "down";

/** Mensagem no formato que a API aceita (o histórico é reenviado a cada pergunta) */
export interface AssistantChatMessage {
  role: AssistantRole;
  content: string;
}

export interface AssistantChatRequest {
  messages: AssistantChatMessage[];
}

/** Consulta que a IA fez para responder (relatório, estoque baixo, projeção...) */
export interface AssistantToolUsage {
  name: string;
  arguments: Record<string, unknown>;
  error?: string;
}

export interface AssistantChatResponse {
  reply: string;
  tools_used: AssistantToolUsage[];
  model: string;
  duration_ms: number;
  /** Id da resposta para o 👍/👎 (ausente se o registro falhou) */
  interaction_id?: string;
}

/** Mensagem como a tela guarda: inclui as consultas e o estado de erro */
export interface ChatEntry {
  id: string;
  role: AssistantRole;
  content: string;
  tools?: AssistantToolUsage[];
  durationMs?: number;
  /** Pergunta que falhou: fica na tela com "tentar de novo", mas não vai no histórico */
  error?: string;
  /** Resposta ainda chegando (streaming) */
  streaming?: boolean;
  interactionId?: string;
  feedback?: AssistantRating;
  feedbackComment?: string;
}
