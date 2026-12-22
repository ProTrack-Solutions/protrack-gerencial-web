"use client";

import Link from "next/link";
import { ArrowRight, Building2, Target, User as UserIcon } from "lucide-react";
import { DashCard, Skeleton } from "@/components/DashCard";
import { GoalProgress } from "@/components/GoalProgress";
import { useMyGoals } from "@/hooks/useGoals";
import { useMe } from "@/hooks/useMe";
import { Goal } from "@/interfaces/goals.interface";
import { GOAL_METRIC_LABEL, GOAL_METRICS, formatMonth } from "@/utils/goalFormat";

const byMetric = (goals: Goal[] | null | undefined) =>
  [...(goals ?? [])].sort(
    (a, b) => GOAL_METRICS.indexOf(a.metric) - GOAL_METRICS.indexOf(b.metric),
  );

function GoalGroup({
  icon,
  label,
  goals,
}: {
  icon: React.ReactNode;
  label: string;
  goals: Goal[];
}) {
  if (goals.length === 0) return null;
  return (
    <div className="space-y-3">
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </p>
      {goals.map((goal) => (
        <GoalProgress
          key={goal.id}
          goal={goal}
          title={GOAL_METRIC_LABEL[goal.metric]}
        />
      ))}
    </div>
  );
}

interface MyGoalsCardProps {
  className?: string;
  delay?: number;
  /**
   * Sem metas no mês: `hide` não renderiza nada (telas de operação, como a
   * venda); `discreet` mostra um aviso pequeno (dashboard).
   */
  whenEmpty?: "hide" | "discreet";
}

/** Card "Minhas metas": metas do usuário e da empresa no mês atual */
export function MyGoalsCard({
  className = "",
  delay = 0,
  whenEmpty = "discreet",
}: MyGoalsCardProps) {
  const { data, isLoading, isError } = useMyGoals();
  const { user } = useMe();
  const isAdmin = user?.role === "ADMIN";

  const mine = byMetric(data?.mine);
  const company = byMetric(data?.company);
  const empty = mine.length === 0 && company.length === 0;

  // Falha ao buscar metas não deve poluir a tela: o card simplesmente some
  if (isError) return null;
  if (!isLoading && empty && whenEmpty === "hide") return null;

  const action = isAdmin ? (
    <Link
      href="/goals"
      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
    >
      {empty ? "Definir metas" : "Gerenciar"} <ArrowRight className="h-3 w-3" />
    </Link>
  ) : undefined;

  return (
    <DashCard
      className={className}
      title={
        <span>
          Minhas metas
          {data?.month && (
            <span className="ml-1.5 font-normal capitalize text-muted-foreground">
              · {formatMonth(data.month)}
            </span>
          )}
        </span>
      }
      icon={<Target className="h-4 w-4" />}
      delay={delay}
      action={action}
    >
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-2.5 w-full" />
          <Skeleton className="h-4 w-52" />
          <Skeleton className="h-2.5 w-full" />
        </div>
      ) : empty ? (
        <p className="text-sm text-muted-foreground">
          Nenhuma meta definida para este mês.
          {isAdmin && " Defina metas para a empresa e para cada usuário."}
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <GoalGroup
            icon={<UserIcon className="h-3.5 w-3.5" />}
            label="Suas metas"
            goals={mine}
          />
          <GoalGroup
            icon={<Building2 className="h-3.5 w-3.5" />}
            label="Meta da empresa"
            goals={company}
          />
        </div>
      )}
    </DashCard>
  );
}
