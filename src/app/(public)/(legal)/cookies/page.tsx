import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Section } from "@/components/LegalPage";
import { CookiePreferencesButton } from "@/components/CookieConsent/CookiePreferencesButton";
import { COMPANY, LEGAL_VERSIONS } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Política de cookies",
  description: "Quais cookies o ProTrack Gerencial usa, para quê e como mudar suas preferências.",
};

const necessary: [string, string, string][] = [
  ["authjs.session-token, authjs.csrf-token, authjs.callback-url", "Mantêm você logado e protegem o login contra fraudes (CSRF).", "Sessão / até sair"],
  ["access_token, refresh_token", "Autenticam as chamadas ao sistema (httpOnly, não acessíveis por scripts).", "Sessão / até sair"],
  ["__stripe_mid, __stripe_sid", "Definidos pela Stripe para processar o pagamento com segurança e prevenir fraudes.", "1 ano / 30 min"],
  ["pt_cookie_consent (armazenamento local)", "Guarda a sua escolha sobre cookies.", "Até você mudar"],
  ["Identificador do caixa (armazenamento local)", "Lembra qual caixa está aberto neste dispositivo.", "Até você limpar"],
];

const analytics: [string, string, string][] = [
  ["_ga, _ga_*", "Google Analytics: conta visitas e páginas vistas de forma agregada, com IP anonimizado.", "Até 2 anos"],
];

function CookieTable({ caption, rows }: { caption: string; rows: [string, string, string][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-secondary">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">Nome</th>
            <th scope="col" className="px-4 py-3 font-semibold">Para que serve</th>
            <th scope="col" className="px-4 py-3 font-semibold">Duração</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, purpose, duration]) => (
            <tr key={name} className="border-t border-border align-top">
              <td className="px-4 py-3 font-mono text-xs">{name}</td>
              <td className="px-4 py-3">{purpose}</td>
              <td className="px-4 py-3 whitespace-nowrap">{duration}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CookiesPolicyPage() {
  return (
    <LegalPage
      title="Política de cookies"
      version={LEGAL_VERSIONS.cookies}
      intro={
        <p>
          Cookies são pequenos arquivos guardados no seu navegador. O{" "}
          {COMPANY.brand} usa o mínimo necessário para funcionar e só ativa
          cookies de estatística se você permitir.
        </p>
      }
    >
      <Section id="necessarios" title="1. Cookies necessários (sempre ativos)">
        <p>
          Sem eles não é possível entrar no sistema nem pagar a assinatura.
          Base legal: execução de contrato e legítimo interesse (segurança).
        </p>
        <CookieTable caption="Cookies necessários" rows={necessary} />
      </Section>

      <Section id="estatisticas" title="2. Cookies de estatística (opcionais)">
        <p>
          Só são ativados com o seu consentimento e apenas nas páginas
          públicas do site. Nunca rodam dentro da área logada do sistema.
        </p>
        <CookieTable caption="Cookies de estatística" rows={analytics} />
      </Section>

      <Section id="gerenciar" title="3. Como mudar sua escolha">
        <p>
          Você pode aceitar, recusar ou mudar a sua escolha quando quiser. Ao
          retirar o consentimento, apagamos os cookies do Google Analytics
          deste site.
        </p>
        <p>
          <CookiePreferencesButton className="rounded-xl border border-[hsl(var(--foreground))] px-5 py-2.5 text-sm font-semibold hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(211_65%_38%)]" />
        </p>
        <p>
          Também é possível bloquear ou apagar cookies nas configurações do
          seu navegador. Bloquear os necessários impede o login.
        </p>
      </Section>

      <Section id="mais" title="4. Mais informações">
        <p>
          Veja como tratamos dados pessoais na{" "}
          <Link href="/privacidade">Política de privacidade</Link> ou escreva
          para <a href={`mailto:${COMPANY.dpoEmail}`}>{COMPANY.dpoEmail}</a>.
        </p>
      </Section>
    </LegalPage>
  );
}
