/** Consentimento de cookies guardado no navegador do visitante. */
export const CONSENT_STORAGE_KEY = "pt_cookie_consent";
export const CONSENT_VERSION = 1;
export const OPEN_PREFERENCES_EVENT = "pt:open-cookie-preferences";
const CONSENT_CHANGED_EVENT = "pt:cookie-consent-changed";
export const GA_MEASUREMENT_ID = "G-XGQK1HZGML";

export type CookieConsent = {
  version: number;
  analytics: boolean;
  decidedAt: string;
};

/** Texto bruto salvo (estável entre leituras, serve de snapshot do React). */
export function readRawConsent(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function parseConsent(raw: string | null): CookieConsent | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CookieConsent;
    // Versão nova do aviso: pede o consentimento de novo.
    return parsed.version === CONSENT_VERSION ? parsed : null;
  } catch {
    return null;
  }
}

export function readConsent(): CookieConsent | null {
  if (typeof window === "undefined") return null;
  return parseConsent(readRawConsent());
}

/** Avisa quem usa o consentimento (outras abas incluídas, via "storage"). */
export function subscribeConsent(onChange: () => void) {
  window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function saveConsent(analytics: boolean): CookieConsent {
  const consent: CookieConsent = {
    version: CONSENT_VERSION,
    analytics,
    decidedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(consent));
  } catch {
    // modo privado sem storage: o aviso volta na próxima visita
  }
  window.dispatchEvent(new Event(CONSENT_CHANGED_EVENT));
  return consent;
}

/** Apaga os cookies do Google Analytics quando o consentimento é retirado. */
export function clearAnalyticsCookies() {
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.replace(/^www\./, "")}`];
  document.cookie.split(";").forEach((c) => {
    const name = c.split("=")[0].trim();
    if (name === "_ga" || name.startsWith("_ga_") || name === "_gid") {
      domains.forEach((d) => {
        document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
      });
    }
  });
}

/** Abre o painel de preferências de qualquer lugar (ex.: link no rodapé). */
export function openCookiePreferences() {
  window.dispatchEvent(new Event(OPEN_PREFERENCES_EVENT));
}

/**
 * Páginas onde o Analytics pode rodar (com consentimento). A área logada
 * fica de fora: lá circulam dados dos clientes das empresas.
 */
const PUBLIC_PATHS = [
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/termos",
  "/privacidade",
  "/cookies",
  "/reembolso",
];

export function isPublicPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return PUBLIC_PATHS.includes(pathname.replace(/\/$/, "") || "/");
}
