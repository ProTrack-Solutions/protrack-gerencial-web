"use client";

import { Plus, Users } from "lucide-react";
import { DashCard } from "@/components/DashCard";
import { GoalProgressBar, GoalStatusBadge } from "@/components/GoalProgress";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Goal,
  GoalMetric,
  GoalSalesTotals,
  GoalUserProgress,
} from "@/interfaces/goals.interface";
import {
  GOAL_METRICS,
  GOAL_TONE,
  formatGoalValue,
  formatPercent,
  goalTone,
} from "@/utils/goalFormat";
import { GoalRowActions } from "./GoalRowActions";

const realized = (metric: GoalMetric, totals: GoalSalesTotals) =>
  metric === "revenue" ? Math.max(totals.net_revenue, 0) : totals.sales_count;

const HEADER: Record<GoalMetric, string> = {
  revenue: "Faturamento",
  sales_count: "Quantidade de vendas",
};

interface MetricCellProps {
  metric: GoalMetric;
  totals: GoalSalesTotals;
  goal?: Goal;
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
}

function MetricCell({ metric, totals, goal, onEdit, onDelete }: MetricCellProps) {
  if (!goal) {
    return (
      <div className="space-y-0.5">
        <p className="font-medium tabular-nums">
          {formatGoalValue(metric, realized(metric, totals))}
        </p>
        <p className="text-xs text-muted-foreground">Sem meta</p>
      </div>
    );
  }

  const tone = GOAL_TONE[goalTone(goal)];
  return (
    <div className="min-w-48 space-y-1.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-medium tabular-nums">
            {formatGoalValue(metric, goal.progress.achieved)}
          </p>
          <p className="text-xs text-muted-foreground tabular-nums">
            meta {formatGoalValue(metric, goal.target_value)}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <span className={`text-sm font-bold tabular-nums ${tone.text}`}>
            {formatPercent(goal.progress.percent)}
          </span>
          <GoalRowActions goal={goal} onEdit={onEdit} onDelete={onDelete} />
        </div>
      </div>
      <GoalProgressBar goal={goal} className="h-1.5" />
      <GoalStatusBadge goal={goal} />
    </div>
  );
}

interface UsersProgressTableProps {
  users: GoalUserProgress[];
  companyTotals?: GoalSalesTotals;
  onCreateForUser: (userId: string) => void;
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
}

/** Acompanhamento por usuário: realizado, meta e % de cada tipo */
export function UsersProgressTable({
  users,
  companyTotals,
  onCreateForUser,
  onEdit,
  onDelete,
}: UsersProgressTableProps) {
  return (
    <DashCard
      title="Acompanhamento por usuário"
      icon={<Users className="h-4 w-4" />}
      delay={120}
    >
      {users.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Nenhum usuário ativo para acompanhar neste mês.
        </p>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuário</TableHead>
                {GOAL_METRICS.map((m) => (
                  <TableHead key={m}>{HEADER[m]}</TableHead>
                ))}
                <TableHead className="w-12 text-right">
                  <span className="sr-only">Ações</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => {
                const goals = u.goals ?? [];
                const hasAll = GOAL_METRICS.every((m) =>
                  goals.some((g) => g.metric === m),
                );
                return (
                  <TableRow key={u.user_id} className="align-top">
                    <TableCell className="font-medium">
                      {u.name}
                      {u.role === "ADMIN" && (
                        <span className="block text-xs font-normal text-muted-foreground">
                          Administrador
                        </span>
                      )}
                    </TableCell>
                    {GOAL_METRICS.map((m) => (
                      <TableCell key={m}>
                        <MetricCell
                          metric={m}
                          totals={u.totals}
                          goal={goals.find((g) => g.metric === m)}
                          onEdit={onEdit}
                          onDelete={onDelete}
                        />
                      </TableCell>
                    ))}
                    <TableCell className="text-right">
                      {!hasAll && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 cursor-pointer"
                          title="Definir meta para este usuário"
                          aria-label={`Definir meta para ${u.name}`}
                          onClick={() => onCreateForUser(u.user_id)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
            {companyTotals && (
              <TableFooter>
                <TableRow>
                  <TableCell className="font-semibold">Total da empresa</TableCell>
                  {GOAL_METRICS.map((m) => (
                    <TableCell key={m} className="font-semibold tabular-nums">
                      {formatGoalValue(m, realized(m, companyTotals))}
                    </TableCell>
                  ))}
                  <TableCell />
                </TableRow>
              </TableFooter>
            )}
          </Table>
        </div>
      )}
    </DashCard>
  );
}
