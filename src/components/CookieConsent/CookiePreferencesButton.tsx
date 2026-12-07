"use client";

import { openCookiePreferences } from "@/lib/cookie-consent";

/** Reabre o aviso de cookies para o visitante mudar a escolha. */
export function CookiePreferencesButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openCookiePreferences} className={className}>
      Preferências de cookies
    </button>
  );
}
