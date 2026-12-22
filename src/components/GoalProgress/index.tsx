import { ReactNode } from "react";
import { Goal } from "@/interfaces/goals.interface";
import {
  GOAL_METRIC_LABEL,
  GOAL_TONE,
  formatGoalValue,
  formatPercent,
  goalTone,
} from "@/utils/goalFormat";

export function GoalStatusBadge({ goal }: { goal: Goal }) {
  const tone = GOAL_TONE[goalTone(goal)];
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${tone.badge}`}
    >
      {tone.label}
    </span>
  );
}

/** Barra de progresso colorida pela situação, com marcador do mês decorrido */
export function GoalProgressBar({
  goal,
  className = "h-2.5",
}: {
  goal: Goal;
  className?: string;
}) {
  const p = goal.progress;
  const tone = GOAL_TONE[goalTone(goal)];
  const monthElapsed =
    p.status === "in_progress" && p.days_total > 0
      ? (p.days_elapsed / p.days_total) * 100
      : null;

  return (
    <div
      className={`relative overflow-hidden rounded-full bg-muted ${className}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(Math.min(100, p.percent))}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-700 ease-out ${tone.bar}`}
        style={{ width: `${Math.min(100, Math.max(0, p.percent))}%` }}
      />
      {monthElapsed !== null && (
        <span
          aria-hidden="true"
          title="Quanto do mês já passou"
          className="absolute top-0 h-full w-0.5 bg-foreground/40"
          style={{ left: `${monthElapsed}%` }}
        />
      )}
    </div>
  );
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-medium text-muted-foreground">{label}</dt>
      <dd className="truncate text-sm font-semibold tabular-nums text-foreground">
        {children}
      </dd>
    </div>
  );
}

/** Texto curto do ritmo: projeção ou quanto falta por dia */
function paceText(goal: Goal) {
  const p = goal.progress;
  if (p.reached) return "Meta batida!";
  if (p.status === "finished") {
    return `Faltaram ${formatGoalValue(goal.metric, p.remaining)}`;
  }
  return `Faltam ${formatGoalValue(goal.metric, p.remaining)} · ${formatGoalValue(
    goal.metric,
    p.daily_needed,
  )}/dia`;
}

interface GoalProgressProps {
  goal: Goal;
  /** Título no lugar do nome do tipo (ex.: "Empresa · Faturamento") */
  title?: ReactNode;
  /** Mostra projeção, falta por dia e dias restantes em grade */
  detailed?: boolean;
  actions?: ReactNode;
}

/** Andamento de uma meta: realizado/meta, %, barra, projeção e ritmo */
export function GoalProgress({
  goal,
  title,
  detailed = false,
  actions,
}: GoalProgressProps) {
  const p = goal.progress;
  const tone = GOAL_TONE[goalTone(goal)];

  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {title ?? GOAL_METRIC_LABEL[goal.metric]}
          </p>
          <p className="text-xs text-muted-foreground tabular-nums">
            <span className="font-semibold text-foreground">
              {formatGoalValue(goal.metric, p.achieved)}
            </span>{" "}
            de {formatGoalValue(goal.metric, goal.target_value)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className={`text-lg font-bold tabular-nums ${tone.text}`}>
            {formatPercent(p.percent)}
          </span>
          <GoalStatusBadge goal={goal} />
          {actions}
        </div>
      </div>

      <GoalProgressBar goal={goal} />

      {detailed ? (
        <dl className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4">
          <Stat label="Projeção do mês">
            {p.status === "upcoming"
              ? "—"
              : `${formatGoalValue(goal.metric, p.projected)} (${formatPercent(
                  p.projected_percent,
                )})`}
          </Stat>
          <Stat label="Falta">
            {formatGoalValue(goal.metric, p.remaining)}
          </Stat>
          <Stat label="Necessário por dia">
            {p.reached || p.status === "finished"
              ? "—"
              : formatGoalValue(goal.metric, p.daily_needed)}
          </Stat>
          <Stat label="Dias restantes">
            {p.status === "finished"
              ? "Encerrada"
              : `${p.days_remaining} de ${p.days_total}`}
          </Stat>
        </dl>
      ) : (
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground tabular-nums">
          <span>{paceText(goal)}</span>
          {p.status === "in_progress" && !p.reached && (
            <span>
              Projeção: {formatGoalValue(goal.metric, p.projected)} (
              {formatPercent(p.projected_percent)})
            </span>
          )}
        </div>
      )}

      {detailed && goal.notes && (
        <p className="text-xs italic text-muted-foreground">{goal.notes}</p>
      )}
    </div>
  );
}
