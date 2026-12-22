import {
  BirthdayPreview,
  UpsertWhatsappAutomationRequest,
  WhatsappAutomation,
  WhatsappTrigger,
  WhatsappTriggerOption,
} from "@/interfaces/whatsapp-automations.interface";
import { api } from "./api";

export const ListWhatsappTriggers = async (): Promise<
  WhatsappTriggerOption[]
> => {
  const response = await api.get<WhatsappTriggerOption[]>(
    "/whatsapp-automations/triggers",
  );
  return response.data;
};

export const UpsertWhatsappAutomation = async (
  trigger: WhatsappTrigger,
  params: UpsertWhatsappAutomationRequest,
): Promise<WhatsappAutomation> => {
  const response = await api.put<WhatsappAutomation>(
    `/whatsapp-automations/${trigger}`,
    params,
  );
  return response.data;
};

export const SetWhatsappAutomationActive = async (
  trigger: WhatsappTrigger,
  active: boolean,
): Promise<WhatsappAutomation> => {
  const response = await api.patch<WhatsappAutomation>(
    `/whatsapp-automations/${trigger}/active`,
    null,
    { params: { active } },
  );
  return response.data;
};

export const GetBirthdayPreview = async (
  month?: number,
): Promise<BirthdayPreview> => {
  const response = await api.get<BirthdayPreview>(
    "/whatsapp-automations/birthday/preview",
    { params: month ? { month } : undefined },
  );
  return response.data;
};
