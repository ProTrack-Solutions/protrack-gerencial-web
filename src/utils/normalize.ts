/**
 * Padrão de dados entre front e API.
 *
 * A API grava (e devolve):
 *   - CPF/CNPJ/CEP: só dígitos            → "12345678909", "01310100"
 *   - telefone: só dígitos com DDI 55      → "5511987654321"
 *   - e-mail: minúsculo, sem espaços
 *   - texto: sem espaços sobrando
 *
 * No front:
 *   - `mask*`  → aplica a máscara enquanto o usuário digita e ao exibir
 *   - `toApi*` → converte o valor do formulário para o formato da API
 */

export const onlyDigits = (v: string | null | undefined): string =>
  (v ?? "").replace(/\D/g, "");

// ─── Para enviar à API ───────────────────────────────────────────────────────

export const toApiText = (v: string | null | undefined): string =>
  (v ?? "").replace(/\s+/g, " ").trim();

export const toApiEmail = (v: string | null | undefined): string =>
  (v ?? "").replace(/\s+/g, "").toLowerCase();

export const toApiDigits = onlyDigits;

/** Telefone só com dígitos e DDI 55 (números com DDD ganham o 55) */
export const toApiPhone = (v: string | null | undefined): string => {
  const d = onlyDigits(v).replace(/^0+/, "");
  return d.length === 10 || d.length === 11 ? `55${d}` : d;
};

export const toApiUF = (v: string | null | undefined): string => {
  const t = toApiText(v);
  return t.length === 2 ? t.toUpperCase() : t;
};

// ─── Máscaras (digitação e exibição) ─────────────────────────────────────────

/** Remove o DDI 55 de um telefone nacional para exibir/editar */
const nationalPhoneDigits = (v: string | null | undefined): string => {
  const d = onlyDigits(v);
  return (d.length === 12 || d.length === 13) && d.startsWith("55")
    ? d.slice(2)
    : d;
};

/** "5511987654321" | "11987654321" → "(11) 98765-4321" (parcial enquanto digita) */
export const maskPhone = (v: string | null | undefined): string => {
  const d = nationalPhoneDigits(v).slice(0, 11);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10)
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

/** "12345678909" → "123.456.789-09" (parcial enquanto digita) */
export const maskCpf = (v: string | null | undefined): string => {
  const d = onlyDigits(v).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
};

/** "12345678000195" → "12.345.678/0001-95" (parcial enquanto digita) */
export const maskCnpj = (v: string | null | undefined): string => {
  const d = onlyDigits(v).slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
};

/** CPF até 11 dígitos, CNPJ acima disso */
export const maskDocument = (v: string | null | undefined): string =>
  onlyDigits(v).length > 11 ? maskCnpj(v) : maskCpf(v);

/** "01310100" → "01310-100" */
export const maskCep = (v: string | null | undefined): string => {
  const d = onlyDigits(v).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};

// ─── Payload ─────────────────────────────────────────────────────────────────

/** Regra de cada campo enviado à API (mesmos nomes do JSON do back) */
const FIELD_RULES: Record<string, (v: string) => string> = {
  cpf: toApiDigits,
  document: toApiDigits,
  tax_id: toApiDigits,
  buyer_document: toApiDigits,
  address_zipcode: toApiDigits,
  postal_code: toApiDigits,
  whatsapp: toApiPhone,
  mobile_phone: toApiPhone,
  home_phone: toApiPhone,
  phone: toApiPhone,
  email: toApiEmail,
  address_state: toApiUF,
  state: toApiUF,
  name: toApiText,
  full_name: toApiText,
  trade_name: toApiText,
  rg: toApiText,
  address_street: toApiText,
  address_number: toApiText,
  address_complement: toApiText,
  address_neighborhood: toApiText,
  address_city: toApiText,
  address_country: toApiText,
  address_line_1: toApiText,
  address_line_2: toApiText,
  number: toApiText,
  neighborhood: toApiText,
  city: toApiText,
  country: toApiText,
};

/**
 * Devolve uma cópia do payload com cada campo conhecido no formato da API.
 * Objetos aninhados (ex: cadastro com `user` e `company`) também são tratados.
 */
export function toApiPayload<T>(payload: T): T {
  if (Array.isArray(payload)) return payload.map(toApiPayload) as T;
  if (!payload || typeof payload !== "object") return payload;

  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    const rule = FIELD_RULES[key];
    if (typeof value === "string" && rule) out[key] = rule(value);
    else if (value && typeof value === "object" && !(value instanceof Date))
      out[key] = toApiPayload(value);
    else out[key] = value;
  }
  return out as T;
}

// ─── Formulários ─────────────────────────────────────────────────────────────

/** Máscara de cada campo nos formulários (mesmos nomes do JSON do back) */
const FIELD_MASKS: Record<string, (v: string) => string> = {
  cpf: maskCpf,
  document: maskDocument,
  tax_id: maskDocument,
  buyer_document: maskDocument,
  address_zipcode: maskCep,
  postal_code: maskCep,
  whatsapp: maskPhone,
  mobile_phone: maskPhone,
  home_phone: maskPhone,
  phone: maskPhone,
};

/** Aplica a máscara do campo enquanto o usuário digita; outros campos passam direto */
export function maskField<V>(field: string, value: V): V {
  const mask = FIELD_MASKS[field];
  return typeof value === "string" && mask ? (mask(value) as V) : value;
}

/** Aplica as máscaras num objeto vindo da API, para preencher um formulário */
export function maskFields<T extends object>(data: T): T {
  const out = { ...data } as Record<string, unknown>;
  for (const key of Object.keys(out)) out[key] = maskField(key, out[key]);
  return out as T;
}
