"use client";

import { useState } from "react";
import { Building2, Loader2, Save, Target, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGoalActions } from "@/hooks/useGoals";
import { useUsers } from "@/hooks/useUsers";
import { Goal, GoalMetric, GoalScope } from "@/interfaces/goals.interface";
import {
  GOAL_METRIC_LABEL,
  GOAL_METRICS,
  formatMonth,
  getGoalErrorMessage,
  goalValueToInput,
  isValidMonth,
  maskIntegerInput,
  maskMoneyInput,
  parseIntegerInput,
  parseMoneyInput,
} from "@/utils/goalFormat";

/** Valores iniciais ao abrir para criar (ex.: atalho "definir meta" da linha) */
export interface GoalDraft {
  metric?: GoalMetric;
  scope?: GoalScope;
  user_id?: string;
  month: string;
}

interface GoalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Meta em edição; sem ela o modal cria uma nova */
  goal?: Goal | null;
  draft: GoalDraft;
}

const SCOPE_OPTIONS: { value: GoalScope; label: string; icon: typeof Building2 }[] = [
  { value: "company", label: "Empresa", icon: Building2 },
  { value: "user", label: "Usuário", icon: UserIcon },
];

/**
 * Criar ou editar meta. Na edição a API só aceita valor e observação: tipo,
 * escopo e mês aparecem só para leitura.
 */
export function GoalDialog({ open, onOpenChange, goal, draft }: GoalDialogProps) {
  const isEditing = !!goal;
  const { create, update } = useGoalActions();
  const { users } = useUsers();

  const [metric, setMetric] = useState<GoalMetric>(
    goal?.metric ?? draft.metric ?? "revenue",
  );
  const [scope, setScope] = useState<GoalScope>(
    goal?.scope ?? draft.scope ?? "company",
  );
  const [userId, setUserId] = useState(goal?.user_id ?? draft.user_id ?? "");
  const [month, setMonth] = useState(goal?.month ?? draft.month);
  const [value, setValue] = useState(
    goal ? goalValueToInput(goal.metric, goal.target_value) : "",
  );
  const [notes, setNotes] = useState(goal?.notes ?? "");

  const submitting = create.isPending || update.isPending;
  const activeUsers = (users ?? [])
    .filter((u) => u.status === "ACTIVE" || u.id === userId)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  const numericValue =
    metric === "revenue" ? parseMoneyInput(value) : parseIntegerInput(value);

  const changeMetric = (next: GoalMetric) => {
    // Reaproveita o número digitado no formato do novo tipo
    const current = numericValue;
    setMetric(next);
    setValue(
      current > 0
        ? goalValueToInput(next, next === "sales_count" ? Math.round(current) : current)
        : "",
    );
  };

  const validate = () => {
    if (!isEditing) {
      if (!isValidMonth(month)) return "Informe o mês da meta.";
      if (scope === "user" && !userId) return "Selecione o usuário da meta.";
    }
    if (numericValue <= 0) return "Informe um valor de meta maior que zero.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }
    const trimmedNotes = notes.trim() || null;

    try {
      if (isEditing) {
        await update.mutateAsync({
          id: goal.id,
          params: { target_value: numericValue, notes: trimmedNotes },
        });
        toast.success("Meta atualizada!");
      } else {
        await create.mutateAsync({
          metric,
          scope,
          user_id: scope === "user" ? userId : null,
          month,
          target_value: numericValue,
          notes: trimmedNotes,
        });
        toast.success("Meta criada!");
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(
        getGoalErrorMessage(
          err,
          isEditing ? "Não foi possível salvar a meta." : "Não foi possível criar a meta.",
        ),
      );
    }
  };

  const userName =
    goal?.user_name ?? activeUsers.find((u) => u.id === goal?.user_id)?.name;

  return (
    <Dialog open={open} onOpenChange={(next) => !submitting && onOpenChange(next)}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-lg">
        <div className="bg-linear-to-r from-primary to-primary/80 p-6 text-primary-foreground">
          <DialogHeader className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white/15 p-2">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-primary-foreground">
                  {isEditing ? "Editar meta" : "Nova meta"}
                </DialogTitle>
                <DialogDescription className="text-primary-foreground/80">
                  {isEditing
                    ? "Altere o valor ou a observação. Para mudar tipo, escopo ou mês, exclua e crie outra."
                    : "O realizado é calculado automaticamente pelas vendas do mês."}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 p-6">
            {isEditing ? (
              <dl className="grid grid-cols-3 gap-3 rounded-lg border bg-muted/40 p-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Tipo</dt>
                  <dd className="font-medium">{GOAL_METRIC_LABEL[goal.metric]}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Escopo</dt>
                  <dd className="truncate font-medium">
                    {goal.scope === "company" ? "Empresa" : (userName ?? "Usuário")}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Mês</dt>
                  <dd className="font-medium capitalize">{formatMonth(goal.month)}</dd>
                </div>
              </dl>
            ) : (
              <>
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {GOAL_METRICS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => changeMetric(m)}
                        className={`cursor-pointer rounded-lg border p-3 text-left text-sm transition-colors ${
                          metric === m
                            ? "border-primary bg-primary/5 font-semibold text-primary"
                            : "hover:bg-muted/50"
                        }`}
                      >
                        {GOAL_METRIC_LABEL[m]}
                        <span className="block text-xs font-normal text-muted-foreground">
                          {m === "revenue"
                            ? "Vendas menos devoluções (R$)"
                            : "Número de vendas no mês"}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Escopo</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {SCOPE_OPTIONS.map(({ value: s, label, icon: Icon }) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setScope(s)}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm transition-colors ${
                          scope === s
                            ? "border-primary bg-primary/5 font-semibold text-primary"
                            : "hover:bg-muted/50"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {scope === "user" && (
                  <div className="space-y-2">
                    <Label htmlFor="goal-user">
                      Usuário <span className="text-destructive">*</span>
                    </Label>
                    <Select value={userId} onValueChange={setUserId}>
                      <SelectTrigger id="goal-user" className="h-9 w-full">
                        <SelectValue placeholder="Selecione o usuário" />
                      </SelectTrigger>
                      <SelectContent>
                        {activeUsers.length === 0 ? (
                          <div className="px-2 py-1.5 text-sm text-muted-foreground">
                            Nenhum usuário ativo
                          </div>
                        ) : (
                          activeUsers.map((u) => (
                            <SelectItem key={u.id} value={u.id}>
                              {u.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="goal-month">
                    Mês <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="goal-month"
                    type="month"
                    min="2000-01"
                    max="2100-12"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="h-9"
                  />
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="goal-value">
                {metric === "revenue" ? "Meta de faturamento" : "Meta de vendas"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                {metric === "revenue" && (
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                    R$
                  </span>
                )}
                <Input
                  id="goal-value"
                  inputMode="numeric"
                  autoComplete="off"
                  autoFocus={isEditing}
                  value={value}
                  placeholder={metric === "revenue" ? "0,00" : "0"}
                  onChange={(e) =>
                    setValue(
                      metric === "revenue"
                        ? maskMoneyInput(e.target.value)
                        : maskIntegerInput(e.target.value),
                    )
                  }
                  className={`h-9 tabular-nums ${metric === "revenue" ? "pl-9" : ""}`}
                />
                {metric === "sales_count" && (
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                    vendas
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="goal-notes">Observação</Label>
              <Textarea
                id="goal-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Opcional. Ex.: meta de Natal, campanha de inverno"
                rows={3}
                maxLength={500}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 px-6 pb-6">
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer"
              disabled={submitting}
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" className="cursor-pointer gap-2" disabled={submitting}>
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isEditing ? "Salvar" : "Criar meta"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
