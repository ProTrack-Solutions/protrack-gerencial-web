"use client";

import { useState } from "react";
import { AlertCircle, Plus, RefreshCw, Target } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/DashCard";
import { DialogConfirm } from "@/components/DialogConfirm";
import { Button } from "@/components/ui/button";
import { useGoalActions, useGoalsUsersProgress } from "@/hooks/useGoals";
import { Goal, GoalMetric } from "@/interfaces/goals.interface";
import {
  GOAL_METRIC_LABEL,
  currentMonth,
  formatMonth,
  getGoalErrorMessage,
} from "@/utils/goalFormat";
import { CompanyGoals } from "./components/CompanyGoals";
import { GoalDialog, GoalDraft } from "./components/GoalDialog";
import { MonthPicker } from "./components/MonthPicker";
import { UsersProgressTable } from "./components/UsersProgressTable";

type DialogState =
  | { open: false }
  | { open: true; goal: Goal | null; draft: GoalDraft; key: number };

/** Metas da empresa e por usuário (só ADMIN; ver moduleAccess.const) */
export default function GoalsPage() {
  const [month, setMonth] = useState(currentMonth);
  const [dialog, setDialog] = useState<DialogState>({ open: false });
  const [toDelete, setToDelete] = useState<Goal | null>(null);

  const { data, isLoading, isError, error, isFetching, refetch } =
    useGoalsUsersProgress(month);
  const { remove } = useGoalActions();

  const companyGoals = data?.company_goals ?? [];
  const users = data?.users ?? [];
  const hasAnyGoal =
    companyGoals.length > 0 || users.some((u) => (u.goals ?? []).length > 0);

  const openCreate = (draft: Partial<GoalDraft> = {}) =>
    setDialog({
      open: true,
      goal: null,
      draft: { month, ...draft },
      key: Date.now(),
    });

  const openEdit = (goal: Goal) =>
    setDialog({ open: true, goal, draft: { month: goal.month }, key: Date.now() });

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await remove.mutateAsync(toDelete.id);
      toast.success("Meta excluída.");
    } catch (err) {
      toast.error(getGoalErrorMessage(err, "Não foi possível excluir a meta."));
    } finally {
      setToDelete(null);
    }
  };

  const deleteDescription = toDelete
    ? `A meta de ${GOAL_METRIC_LABEL[toDelete.metric].toLowerCase()} ${
        toDelete.scope === "company"
          ? "da empresa"
          : `de ${toDelete.user_name ?? "usuário"}`
      } em ${formatMonth(toDelete.month)} será excluída. As vendas não são afetadas.`
    : "";

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Metas
          </h1>
          <p className="mt-1 text-muted-foreground">
            Defina metas mensais para a empresa e para cada usuário e acompanhe
            o andamento.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MonthPicker value={month} onChange={setMonth} />
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 cursor-pointer"
            aria-label="Atualizar"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          </Button>
          <Button className="h-9 cursor-pointer gap-2" onClick={() => openCreate()}>
            <Plus className="h-4 w-4" /> Nova meta
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Skeleton className="h-52 rounded-2xl" />
            <Skeleton className="h-52 rounded-2xl" />
          </div>
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed py-12 text-center">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-muted-foreground">
            {getGoalErrorMessage(error, "Não foi possível carregar as metas.")}
          </p>
          <Button variant="outline" className="cursor-pointer" onClick={() => refetch()}>
            Tentar novamente
          </Button>
        </div>
      ) : (
        <>
          {!hasAnyGoal ? (
            <div className="flex flex-col items-center justify-center space-y-3 rounded-2xl border-2 border-dashed py-12">
              <div className="rounded-full bg-primary/10 p-4">
                <Target className="h-10 w-10 text-primary" />
              </div>
              <div className="max-w-md space-y-1 text-center">
                <p className="font-semibold">
                  Nenhuma meta em <span className="capitalize">{formatMonth(month)}</span>
                </p>
                <p className="text-sm text-muted-foreground">
                  Crie a primeira meta de faturamento ou de quantidade de vendas,
                  para a empresa ou para um usuário. O realizado é calculado
                  automaticamente pelas vendas.
                </p>
              </div>
              <Button className="cursor-pointer gap-2" onClick={() => openCreate()}>
                <Plus className="h-4 w-4" /> Criar primeira meta
              </Button>
            </div>
          ) : (
            <CompanyGoals
              goals={companyGoals}
              totals={data?.company_totals}
              onCreate={(metric: GoalMetric) => openCreate({ metric, scope: "company" })}
              onEdit={openEdit}
              onDelete={setToDelete}
            />
          )}

          <UsersProgressTable
            users={users}
            companyTotals={data?.company_totals}
            onCreateForUser={(userId) => openCreate({ scope: "user", user_id: userId })}
            onEdit={openEdit}
            onDelete={setToDelete}
          />
        </>
      )}

      {dialog.open && (
        <GoalDialog
          key={dialog.key}
          open
          onOpenChange={(open) => !open && setDialog({ open: false })}
          goal={dialog.goal}
          draft={dialog.draft}
        />
      )}

      <DialogConfirm
        id={toDelete?.id ?? ""}
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Excluir meta?"
        description={deleteDescription}
        onDelete={handleDelete}
      />
    </div>
  );
}
