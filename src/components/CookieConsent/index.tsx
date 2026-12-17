"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import {
  GA_MEASUREMENT_ID,
  OPEN_PREFERENCES_EVENT,
  clearAnalyticsCookies,
  isPublicPath,
  parseConsent,
  readConsent,
  readRawConsent,
  saveConsent,
  subscribeConsent,
} from "@/lib/cookie-consent";

declare global {
  interface Window {
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

/**
 * Aviso de cookies + carregamento do Google Analytics.
 * O GA só é baixado depois do "Aceitar" e só nas páginas públicas; na área
 * logada ele fica desligado mesmo que o script já tenha sido carregado.
 */
export default function CookieConsent() {
  const pathname = usePathname();
  // undefined = ainda no servidor / antes de hidratar: não mostra nada.
  const raw = useSyncExternalStore<string | null | undefined>(
    subscribeConsent,
    readRawConsent,
    () => undefined,
  );
  const loaded = raw !== undefined;
  const consent = useMemo(() => parseConsent(raw ?? null), [raw]);
  const [open, setOpen] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [analyticsChoice, setAnalyticsChoice] = useState(false);

  useEffect(() => {
    const onOpen = () => {
      setAnalyticsChoice(readConsent()?.analytics ?? false);
      setCustomizing(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_PREFERENCES_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_PREFERENCES_EVENT, onOpen);
  }, []);

  const publicPage = isPublicPath(pathname);
  const analyticsAllowed = !!consent?.analytics && publicPage;

  // Liga/desliga o GA já carregado conforme a página (navegação sem reload).
  useEffect(() => {
    window[`ga-disable-${GA_MEASUREMENT_ID}`] = !analyticsAllowed;
  }, [analyticsAllowed]);

  const decide = useCallback((analytics: boolean) => {
    const previous = readConsent();
    saveConsent(analytics);
    setOpen(false);
    setCustomizing(false);
    if (!analytics) {
      window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
      clearAnalyticsCookies();
      // O script do GA já carregado só sai da página com um reload.
      if (previous?.analytics) window.location.reload();
    }
  }, []);

  const showBanner = loaded && publicPage && (open || !consent);

  return (
    <>
      {analyticsAllowed && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}', { anonymize_ip: true });
            `}
          </Script>
        </>
      )}

      {showBanner && (
        <section
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-consent-title"
          aria-describedby="cookie-consent-text"
          className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 text-slate-800 shadow-[0_20px_60px_-20px_rgba(15,23,42,0.45)] sm:inset-x-6 sm:bottom-6 sm:p-6"
        >
          <h2
            id="cookie-consent-title"
            className="text-base font-bold text-slate-900"
          >
            Sua privacidade
          </h2>
          <p id="cookie-consent-text" className="mt-2 text-sm leading-relaxed">
            Usamos cookies necessários para o site funcionar (login e
            pagamento). Com a sua permissão, também usamos o Google Analytics
            para entender como o site é usado. Você pode mudar isso a qualquer
            momento em &quot;Preferências de cookies&quot;, no rodapé. Saiba
            mais na{" "}
            <Link
              href="/cookies"
              className="font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-800"
            >
              Política de cookies
            </Link>
            .
          </p>

          {customizing && (
            <fieldset className="mt-4 space-y-3 rounded-xl border border-slate-200 p-4">
              <legend className="px-1 text-sm font-semibold text-slate-900">
                Preferências
              </legend>
              <div className="flex items-start gap-3">
                <input
                  id="cookie-necessary"
                  type="checkbox"
                  checked
                  disabled
                  className="mt-1 h-4 w-4"
                />
                <label htmlFor="cookie-necessary" className="text-sm">
                  <span className="font-semibold">Necessários</span> (sempre
                  ativos): sessão de login, segurança e pagamento com cartão.
                </label>
              </div>
              <div className="flex items-start gap-3">
                <input
                  id="cookie-analytics"
                  type="checkbox"
                  checked={analyticsChoice}
                  onChange={(e) => setAnalyticsChoice(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-blue-700"
                />
                <label htmlFor="cookie-analytics" className="text-sm">
                  <span className="font-semibold">Estatísticas</span> (Google
                  Analytics): páginas visitadas e origem do acesso, de forma
                  agregada.
                </label>
              </div>
            </fieldset>
          )}

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
            {customizing ? (
              <button
                type="button"
                onClick={() => decide(analyticsChoice)}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Salvar preferências
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCustomizing(true)}
                className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-700 underline underline-offset-2 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Personalizar
              </button>
            )}
            <button
              type="button"
              onClick={() => decide(false)}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Recusar opcionais
            </button>
            <button
              type="button"
              onClick={() => decide(true)}
              className="rounded-xl border border-slate-900 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Aceitar todos
            </button>
          </div>
        </section>
      )}
    </>
  );
}
