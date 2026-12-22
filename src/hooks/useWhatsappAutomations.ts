import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  UpsertWhatsappAutomationRequest,
  WhatsappTrigger,
} from "@/interfaces/whatsapp-automations.interface";
import {
  GetBirthdayPreview,
  ListWhatsappTriggers,
  SetWhatsappAutomationActive,
  UpsertWhatsappAutomation,
} from "@/service/whatsapp-automations.service";

export const WHATSAPP_AUTOMATIONS_KEY = "whatsapp-automations";

/** Gatilhos com templates compatíveis e a automação atual de cada um */
export const useWhatsappTriggers = (enabled = true) =>
  useQuery({
    queryKey: [WHATSAPP_AUTOMATIONS_KEY, "triggers"],
    queryFn: ListWhatsappTriggers,
    enabled,
    staleTime: 30_000,
  });

/** Aniversariantes do mês, quantos recebem e custo estimado */
export const useBirthdayPreview = (month?: number, enabled = true) =>
  useQuery({
    queryKey: [WHATSAPP_AUTOMATIONS_KEY, "birthday-preview", month ?? null],
    queryFn: () => GetBirthdayPreview(month),
    enabled,
    staleTime: 60_000,
  });

export const useWhatsappAutomationMutations = () => {
  const queryClient = useQueryClient();
  const onSuccess = () =>
    queryClient.invalidateQueries({ queryKey: [WHATSAPP_AUTOMATIONS_KEY] });

  const upsert = useMutation({
    mutationFn: ({
      trigger,
      params,
    }: {
      trigger: WhatsappTrigger;
      params: UpsertWhatsappAutomationRequest;
    }) => UpsertWhatsappAutomation(trigger, params),
    onSuccess,
  });

  const setActive = useMutation({
    mutationFn: ({
      trigger,
      active,
    }: {
      trigger: WhatsappTrigger;
      active: boolean;
    }) => SetWhatsappAutomationActive(trigger, active),
    onSuccess,
  });

  return { upsert, setActive };
};
