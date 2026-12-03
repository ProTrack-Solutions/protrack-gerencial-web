import { Check, Gift } from "lucide-react";
import { PlanIcon } from "@/components/PlanIcon";
import { PlansResponse } from "@/interfaces/plans.interface";
import { getDiscountPercent, getOriginalPriceCents } from "@/utils/planPricing";

interface InvitePlanStepProps {
  plan: PlansResponse;
  expiresAt: string | null;
}

const formatBRL = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/**
 * Plano de um link de assinatura: já vem escolhido e não pode ser trocado,
 * porque o link vale só para ele.
 */
export default function InvitePlanStep({
  plan,
  expiresAt,
}: InvitePlanStepProps) {
  const originalPriceCents = getOriginalPriceCents(plan);
  const discountPercent = getDiscountPercent(plan);
  const cycle =
    plan.billing_cycle?.toLowerCase() === "yearly" ? "/ano" : "/mês";
  const features = [...(plan.features ?? [])]
    .filter((f) => f.is_enabled)
    .sort((a, b) => a.display_order - b.display_order);

  return (
    <div className="space-y-3">
      <div className="chip-green flex items-start gap-2 rounded-2xl px-4 py-3 text-sm">
        <Gift className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Você recebeu uma <strong>condição exclusiva</strong>. O plano abaixo
          já está aplicado ao seu cadastro
          {expiresAt
            ? ` e vale até ${new Date(expiresAt).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}`
            : ""}
          .
        </span>
      </div>

      <div className="relative w-full rounded-2xl border-2 border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.06)] p-5 text-left shadow-[0_16px_40px_-20px_hsl(211_79%_50%/0.7)]">
        <div className="flex items-start gap-4">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[hsl(var(--night))] text-white">
            <PlanIcon name={plan.icon} className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-extrabold">
                {plan.name}
              </h3>
              <div className="shrink-0 text-right">
                {originalPriceCents && (
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="text-xs text-muted-foreground line-through">
                      {formatBRL(originalPriceCents)}
                    </span>
                    <span className="chip-green rounded-full px-1.5 text-xs font-bold">
                      -{discountPercent}%
                    </span>
                  </div>
                )}
                <span className="font-display text-2xl font-extrabold">
                  {formatBRL(plan.price_cents)}
                </span>
                <span className="text-xs text-muted-foreground">{cycle}</span>
              </div>
            </div>
            {plan.description && (
              <p className="mb-2 text-xs text-muted-foreground">
                {plan.description}
              </p>
            )}
            {plan.trial_days > 0 && (
              <p className="chip-green mb-2 inline-block rounded-full px-2 py-0.5 text-xs font-semibold">
                {plan.trial_days} dias grátis para testar
              </p>
            )}
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {features.map((f) => (
                <span
                  key={f.id}
                  className="flex items-center gap-1 text-xs text-muted-foreground"
                >
                  <Check className="h-3 w-3 text-[hsl(155_55%_40%)]" /> {f.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
