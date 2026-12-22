// Contratos de /goals (protrack-gerencial-api, internal/goals/domain).

export type GoalMetric = "revenue" | "sales_count";
export type GoalScope = "company" | "user";
export type GoalPeriodStatus = "upcoming" | "in_progress" | "finished";

/** Realizado de um vendedor (ou da empresa) no mês */
export interface GoalSalesTotals {
  sales_count: number;
  gross_revenue: number;
  returned_amount: number;
  net_revenue: number;
}

/** Andamento calculado pela API */
export interface GoalProgress {
  achieved: number;
  percent: number; // pode passar de 100
  remaining: number;
  reached: boolean;
  projected: number;
  projected_percent: number;
  daily_needed: number;
  days_total: number;
  days_elapsed: number;
  days_remaining: number;
  status: GoalPeriodStatus;
}

export interface Goal {
  id: string;
  metric: GoalMetric;
  scope: GoalScope;
  user_id: string | null;
  user_name?: string;
  month: string; // AAAA-MM
  period_start: string; // AAAA-MM-DD
  period_end: string;
  target_value: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  totals: GoalSalesTotals;
  progress: GoalProgress;
}

export interface MyGoalsResponse {
  month: string;
  company: Goal[] | null;
  mine: Goal[] | null;
}

export interface GoalUserProgress {
  user_id: string;
  name: string;
  role?: string;
  totals: GoalSalesTotals;
  goals: Goal[] | null;
}

export interface GoalsUsersProgressResponse {
  month: string;
  company_totals: GoalSalesTotals;
  company_goals: Goal[] | null;
  users: GoalUserProgress[] | null;
}

export interface ListGoalsParams {
  month?: string;
  scope?: GoalScope;
  user_id?: string;
}

export interface CreateGoalParams {
  metric: GoalMetric;
  scope: GoalScope;
  user_id?: string | null;
  month: string;
  target_value: number;
  notes?: string | null;
}

export interface UpdateGoalParams {
  target_value: number;
  notes?: string | null;
}
