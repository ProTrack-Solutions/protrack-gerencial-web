/** "2026-11-28" ou meia-noite UTC exata ("2026-11-28T00:00:00Z"): é assim que a
 * API devolve uma data sem hora, como o sale_at gravado com CURRENT_DATE */
const DATE_ONLY =
  /^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00(?:\.0+)?(?:Z|[+-]00:?00))?$/;

/** A string representa só uma data (sem horário real)? */
export function isDateOnly(value: string): boolean {
  return DATE_ONLY.test(value);
}

/** Converte a data da API em Date sem perder um dia no fuso do Brasil.
 * Meia-noite UTC convertida para UTC-3 vira 21h do dia anterior, então datas
 * puras são montadas no fuso local; horários reais seguem a conversão normal. */
export function parseApiDate(value: string): Date {
  const match = DATE_ONLY.exec(value);
  if (match) {
    const [, year, month, day] = match;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }
  return new Date(value);
}

export function formatDate(date: string | Date): string {
  return String(date).slice(0, 10).split("-").reverse().join("/");
}

export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return "";

  const parsedDate = typeof date === "string" ? new Date(date) : date;

  // Garante que a data é válida antes de tentar formatar
  if (isNaN(parsedDate.getTime())) return "";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    // second: "2-digit", // Descomente se precisar dos segundos
  }).format(parsedDate);
}

export function formatDateRequest(dataInput: Date | string | number): string {
  const data = new Date(dataInput);

  if (isNaN(data.getTime())) return "";

  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}
