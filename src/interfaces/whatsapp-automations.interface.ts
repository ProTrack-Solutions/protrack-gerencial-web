// Contratos de /whatsapp-automations (disparos automáticos de WhatsApp).
// Espelham internal/whatsapp_automations/domain no backend.

export type WhatsappTrigger = "birthday" | "sale_overdue" | "due_reminder";

export interface WhatsappVariableInfo {
  key: string;
  label: string;
  example: string;
  triggers: WhatsappTrigger[];
}

export interface WhatsappTemplate {
  id: string;
  /** null = catálogo da ProTrack; preenchido = template da conta própria */
  company_id: string | null;
  name: string;
  display_name: string;
  description: string;
  category: string;
  language_code: string;
  header_text: string | null;
  header_variable: string | null;
  body_text: string;
  /** Chave de cada {{n}} do corpo: variables[n-1] */
  variables: string[];
  footer_text: string | null;
  allowed_triggers: WhatsappTrigger[];
  status: string;
  rejection_reason: string | null;
  meta_template_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WhatsappAutomation {
  id: string;
  trigger: WhatsappTrigger;
  template_id: string;
  static_values: Record<string, string>;
  send_hour: number;
  days_offset: number;
  is_active: boolean;
  updated_at: string;
}

export interface WhatsappTriggerOption {
  trigger: WhatsappTrigger;
  label: string;
  supported: boolean;
  variables: WhatsappVariableInfo[];
  templates: WhatsappTemplate[];
  automation: WhatsappAutomation | null;
}

export interface UpsertWhatsappAutomationRequest {
  template_id: string;
  static_values: { custom_text?: string };
  send_hour: number;
  days_offset: number;
  is_active: boolean;
}

export interface BirthdayPreview {
  month: number;
  total_birthdays: number;
  /** Aniversariantes com WhatsApp e consentimento registrado */
  eligible_birthdays: number;
  estimated_cost_cents: number;
}

export interface CustomerWhatsappOptInResponse {
  customer_id: string;
  opt_in: boolean;
  opt_in_at: string | null;
  opt_out_at: string | null;
}
