"use client";

import { Building2, Plus } from "lucide-react";
import { DashCard } from "@/components/DashCard";
import { GoalProgress } from "@/components/GoalProgress";
import { Button } from "@/components/ui/button";
import { Goal, GoalMetric, GoalSalesTotals } from "@/interfaces/goals.interface";
import {
  GOAL_METRIC_LABEL,
  GOAL_METRICS,
  formatGoalValue,
} from "@/utils/goalFormat";
import { GoalRowActions } from "./GoalRowActions";

interface CompanyGoalsProps {
  goals: Goal[];
  totals?: GoalSalesTotals;
  onCreate: (metric: GoalMetric) => void;
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
}

const realized = (metric: GoalMetric, totals?: GoalSalesTotals) =>
  metric === "revenue"
    ? Math.max(totals?.net_revenue ?? 0, 0)
    : (totals?.sales_count ?? 0);

/** Meta da empresa em destaque: faturamento e quantidade lado a lado */
export function CompanyGoals({
  goals,
  totals,
  onCreate,
  onEdit,
  onDelete,
}: CompanyGoalsProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {GOAL_METRICS.map((metric, i) => {
        const goal = goals.find((g) => g.metric === metric);
        return (
          <DashCard
            key={metric}
            title={`Empresa · ${GOAL_METRIC_LABEL[metric]}`}
            icon={<Building2 className="h-4 w-4" />}
            delay={60 * i}
          >
            {goal ? (
              <GoalProgress
                goal={goal}
                title="Meta do mês"
                detailed
                actions={
                  <GoalRowActions goal={goal} onEdit={onEdit} onDelete={onDelete} />
                }
              />
            ) : (
              <div className="flex flex-1 flex-col items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Sem meta de {GOAL_METRIC_LABEL[metric].toLowerCase()} da
                    empresa neste mês.
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Realizado até agora:{" "}
                    <span className="font-semibold text-foreground tabular-nums">
                      {formatGoalValue(metric, realized(metric, totals))}
                    </span>
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="cursor-pointer gap-2"
                  onClick={() => onCreate(metric)}
                >
                  <Plus className="h-4 w-4" /> Definir meta
                </Button>
              </div>
            )}
          </DashCard>
        );
      })}
    </div>
  );
}
