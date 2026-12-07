/**
 * Identificação do fornecedor e versões dos documentos legais.
 *
 * Nome, documento e endereço vêm das variáveis de ambiente (veja
 * .env.example), para não ficarem no repositório. São NEXT_PUBLIC_ porque
 * aparecem no site: o Decreto 7.962/2013 exige essa identificação visível.
 * O valor entra no build, então mudar a variável pede um novo deploy.
 *
 * Ao abrir o CNPJ: NEXT_PUBLIC_LEGAL_DOCUMENT_LABEL=CNPJ e troque os demais.
 */
const MISSING = "[configure NEXT_PUBLIC_LEGAL_*]";

// Acesso literal a process.env.NEXT_PUBLIC_*: é o que o Next substitui no build.
const legalName = process.env.NEXT_PUBLIC_LEGAL_NAME || MISSING;

export const COMPANY = {
  brand: "ProTrack Gerencial",
  legalName,
  documentLabel: process.env.NEXT_PUBLIC_LEGAL_DOCUMENT_LABEL || "CPF",
  document: process.env.NEXT_PUBLIC_LEGAL_DOCUMENT || MISSING,
  address: process.env.NEXT_PUBLIC_LEGAL_ADDRESS || MISSING,
  supportEmail: "suporte.protrack@ptsolutionss.com",
  contactEmail: "contato.protrack@ptsolutionss.com",
  // Encarregado pelo tratamento de dados pessoais (LGPD art. 41)
  dpoName: process.env.NEXT_PUBLIC_LEGAL_DPO_NAME || legalName,
  dpoEmail:
    process.env.NEXT_PUBLIC_LEGAL_DPO_EMAIL ||
    "contato.protrack@ptsolutionss.com",
  site: "https://www.ptsolutionss.com",
};

/**
 * Versão de cada documento. Ao mudar o texto de forma relevante, troque a
 * versão: a API guarda qual versão cada cliente aceitou no cadastro.
 */
export const LEGAL_VERSIONS = {
  terms: "2026-12-07",
  privacy: "2026-12-07",
  cookies: "2026-12-07",
  refund: "2026-12-07",
} as const;

export const LEGAL_UPDATED_AT = "7 de dezembro de 2026";

export const LEGAL_LINKS: [string, string][] = [
  ["Termos de uso", "/termos"],
  ["Política de privacidade", "/privacidade"],
  ["Política de cookies", "/cookies"],
  ["Cancelamento e reembolso", "/reembolso"],
];
