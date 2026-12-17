import Link from "next/link";
import { LEGAL_LINKS, LEGAL_UPDATED_AT } from "@/lib/legal";

/** Estrutura comum das páginas legais: título, data, sumário e texto. */
export function LegalPage({
  title,
  version,
  intro,
  children,
}: {
  title: string;
  version: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <article>
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[hsl(211_65%_38%)]">
        Documento legal
      </p>
      <h1 className="font-display mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
        {title}
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Última atualização: {LEGAL_UPDATED_AT} · Versão {version}
      </p>
      <div className="mt-8 text-base leading-relaxed">{intro}</div>
      <div className="mt-10 space-y-10">{children}</div>

      <nav aria-label="Outros documentos legais" className="mt-16 border-t border-border pt-8">
        <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Outros documentos
        </h2>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {LEGAL_LINKS.map(([label, href]) => (
            <li key={href}>
              <Link href={href} className="font-semibold text-[hsl(211_65%_38%)] underline underline-offset-2">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}

export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      <h2 id={`${id}-title`} className="font-display text-2xl font-bold tracking-tight">
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-[hsl(222_25%_22%)] [&_a]:font-semibold [&_a]:text-[hsl(211_65%_38%)] [&_a]:underline [&_a]:underline-offset-2 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-2 [&_strong]:text-foreground">
        {children}
      </div>
    </section>
  );
}
