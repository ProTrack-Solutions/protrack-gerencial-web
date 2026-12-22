import { isAxiosError } from "axios";
import { Goal, GoalMetric } from "@/interfaces/goals.interface";
import { formatCurrency } from "@/utils/currencyFormat";
import { getApiErrorMessage } from "@/utils/apiError";

export const GOAL_METRIC_LABEL: Record<GoalMetric, string> = {
  revenue: "Faturamento",
  sales_count: "Quantidade de vendas",
};

export const GOAL_METRICS: GoalMetric[] = ["revenue", "sales_count"];

const integerFormatter = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 0,
});

/** Valor no formato do tipo: "R$ 1.234,56" ou "35 vendas" */
export const formatGoalValue = (
  metric: GoalMetric,
  value: number,
  { unit = true }: { unit?: boolean } = {},
) => {
  if (metric === "revenue") return `R$ ${formatCurrency(value)}`;
  const n = integerFormatter.format(Math.round(value));
  if (!unit) return n;
  return `${n} ${Math.round(value) === 1 ? "venda" : "vendas"}`;
};

/** Percentual arredondado, sem casas: "87%" */
export const formatPercent = (value: number) =>
  `${integerFormatter.format(Math.round(value))}%`;

// ─── Situação da meta ───────────────────────────────────────────────────────

export type GoalTone = "reached" | "on_track" | "behind" | "missed" | "upcoming";

export const goalTone = (goal: Goal): GoalTone => {
  const p = goal.progress;
  if (p.reached) return "reached";
  if (p.status === "upcoming") return "upcoming";
  if (p.status === "finished") return "missed";
  return p.projected_percent >= 100 ? "on_track" : "behind";
};

export const GOAL_TONE: Record<
  GoalTone,
  { label: string; badge: string; bar: string; text: string }
> = {
  reached: {
    label: "Atingida",
    badge:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
    bar: "bg-emerald-500",
    text: "text-emerald-700 dark:text-emerald-300",
  },
  on_track: {
    label: "No ritmo",
    badge: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
    bar: "bg-blue-500",
    text: "text-blue-700 dark:text-blue-300",
  },
  behind: {
    label: "Abaixo do ritmo",
    badge:
      "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
    bar: "bg-amber-500",
    text: "text-amber-700 dark:text-amber-300",
  },
  missed: {
    label: "Não atingida",
    badge: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
    bar: "bg-red-500",
    text: "text-red-700 dark:text-red-300",
  },
  upcoming: {
    label: "Não iniciada",
    badge: "bg-muted text-muted-foreground",
    bar: "bg-muted-foreground/40",
    text: "text-muted-foreground",
  },
};

// ─── Mês (AAAA-MM) ──────────────────────────────────────────────────────────

const pad = (n: number) => String(n).padStart(2, "0");

/** Mês atual no fuso do navegador */
export const currentMonth = (date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;

export const shiftMonth = (month: string, delta: number) => {
  const [y, m] = month.split("-").map(Number);
  return currentMonth(new Date(y, m - 1 + delta, 1));
};

const monthFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
});

/** "2026-12" → "dezembro de 2026" */
export const formatMonth = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  if (!y || !m) return month;
  return monthFormatter.format(new Date(y, m - 1, 1));
};

export const isValidMonth = (month: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(month);

// ─── Máscara de valor ───────────────────────────────────────────────────────

/** Digitação em centavos: "123456" → "1.234,56" */
export const maskMoneyInput = (raw: string) => {
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "").slice(0, 14);
  if (!digits) return "";
  return formatCurrency(Number(digits) / 100);
};

/** "1.234,56" → 1234.56 */
export const parseMoneyInput = (masked: string) => {
  const digits = masked.replace(/\D/g, "");
  return digits ? Number(digits) / 100 : 0;
};

/** Inteiro com separador de milhar: "1500" → "1.500" */
export const maskIntegerInput = (raw: string) => {
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "").slice(0, 12);
  return digits ? integerFormatter.format(Number(digits)) : "";
};

export const parseIntegerInput = (masked: string) => {
  const digits = masked.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
};

/** Valor numérico → texto do campo, conforme o tipo */
export const goalValueToInput = (metric: GoalMetric, value: number) =>
  metric === "revenue"
    ? formatCurrency(value)
    : integerFormatter.format(Math.round(value));

// ─── Erros ──────────────────────────────────────────────────────────────────

/** Mensagem da API com textos mais claros para os casos conhecidos */
export const getGoalErrorMessage = (error: unknown, fallback: string) => {
  if (isAxiosError(error) && error.response) {
    switch (error.response.status) {
      case 409:
        return "Já existe meta desse tipo para esse período. Edite a meta existente ou escolha outro mês.";
      case 404:
        return "Meta não encontrada. Ela pode ter sido excluída.";
      case 422:
        return "O usuário selecionado não é um usuário ativo da empresa.";
    }
  }
  return getApiErrorMessage(error, fallback);
};
