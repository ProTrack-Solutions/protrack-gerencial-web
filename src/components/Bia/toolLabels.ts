import { AssistantToolUsage } from "@/interfaces/assistant.interface";
import { ReportType } from "@/interfaces/reports.interface";
import { REPORTS } from "@/app/(private)/(dashboard)/reports/components/catalog";

// Nome amigável de cada consulta que a IA pode fazer (ferramentas da API)
const TOOL_LABELS: Record<string, string> = {
  produtos_estoque_baixo: "Estoque baixo",
  projecao_vendas: "Projeção de vendas",
  consultar_relatorio: "Relatório",
  resumo_negocio: "Resumo do negócio",
  comparar_periodos: "Comparação de períodos",
  inadimplencia_clientes: "Inadimplência por cliente",
  sugestao_compra: "Sugestão de compra",
  agenda_financeira: "Agenda financeira",
};

export function toolLabel(tool: AssistantToolUsage): string {
  if (tool.name === "consultar_relatorio") {
    const type = tool.arguments?.tipo as ReportType | undefined;
    const report = REPORTS.find((r) => r.type === type);
    if (report) return report.title;
  }
  return TOOL_LABELS[tool.name] ?? tool.name;
}

/** Período consultado, quando a IA informou ("01/11 a 30/11") */
export function toolPeriod(tool: AssistantToolUsage): string | undefined {
  const start =
    tool.arguments?.data_inicio ?? tool.arguments?.periodo_atual_inicio;
  const end = tool.arguments?.data_fim ?? tool.arguments?.periodo_atual_fim;
  const fmt = (v: unknown) =>
    typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)
      ? `${v.slice(8, 10)}/${v.slice(5, 7)}`
      : undefined;
  const s = fmt(start);
  const e = fmt(end);
  if (s && e) return `${s} a ${e}`;
  return s ?? e;
}
