"use client";

import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useClientDetail, useClientWhatsappOptIn } from "@/hooks/useClients";
import { getApiErrorMessage } from "@/utils/apiError";

export const WHATSAPP_OPT_IN_LABEL =
  "Aceita receber mensagens de WhatsApp (aniversário e promoções)";

/** Consentimento de marketing no WhatsApp, salvo direto ao alternar */
export function WhatsappOptInToggle({ customerId }: { customerId: string }) {
  const { data, isLoading } = useClientDetail(customerId);
  const mutation = useClientWhatsappOptIn(customerId);
  const checked = mutation.isPending
    ? !!mutation.variables
    : !!data?.whatsapp_marketing_opt_in;

  return (
    <div className="flex items-start justify-between gap-3">
      <Label
        htmlFor={`wa-opt-in-${customerId}`}
        className="text-sm font-normal leading-snug"
      >
        {WHATSAPP_OPT_IN_LABEL}
      </Label>
      <Switch
        id={`wa-opt-in-${customerId}`}
        className="cursor-pointer"
        checked={checked}
        disabled={isLoading || !data || mutation.isPending}
        onCheckedChange={(optIn) =>
          mutation.mutate(optIn, {
            onSuccess: () =>
              toast.success(
                optIn
                  ? "Consentimento de WhatsApp registrado."
                  : "Consentimento de WhatsApp removido.",
              ),
            onError: (error) =>
              toast.error(
                getApiErrorMessage(
                  error,
                  "Erro ao salvar o consentimento de WhatsApp.",
                ),
              ),
          })
        }
      />
    </div>
  );
}
