"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Maximize2, MessageSquarePlus, X } from "lucide-react";
import { useBiaChat } from "./BiaChatProvider";
import { BiaConversation } from "./BiaConversation";
import { Snail } from "./BiaSnail";

const RING = 2 * Math.PI * 22;

/**
 * Botão flutuante da Bia (canto inferior direito, mesmo visual do botão da
 * landing) que abre a janelinha de conversa. O anel gira enquanto ela pensa e
 * uma bolinha avisa quando chega resposta com a janela fechada.
 */
export function BiaLauncher() {
  const { entries, pending, unread, markRead, newConversation } = useBiaChat();
  const [open, setOpen] = useState(false);
  const gradientId = `bia-ring-${useId().replace(/:/g, "")}`;

  const toggle = () => {
    markRead();
    setOpen((o) => !o);
  };

  // Esc fecha a janela
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        markRead();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, markRead]);

  const showDot = unread && !open;

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label="Conversa com a Bia"
          className="dash-in absolute right-6 bottom-24 z-50 flex h-[min(640px,calc(100%-7.5rem))] w-[min(420px,calc(100%-3rem))] flex-col overflow-hidden rounded-2xl border border-border/70 bg-background shadow-[0_24px_60px_-12px_rgb(0_0_0/0.35)]"
        >
          <header className="flex items-center gap-3 bg-[hsl(226_58%_8%)] px-4 py-3 text-white">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10">
              <Snail walking={pending} className="h-auto w-7" />
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="font-semibold">Bia</p>
              <p className="text-xs text-white/60">
                {pending ? "Pensando…" : "Assistente de IA do ProTrack"}
              </p>
            </div>
            {entries.length > 0 && (
              <HeaderButton label="Nova conversa" onClick={newConversation}>
                <MessageSquarePlus className="h-4 w-4" />
              </HeaderButton>
            )}
            <Link
              href="/assistant"
              onClick={() => setOpen(false)}
              aria-label="Abrir em tela cheia"
              title="Abrir em tela cheia"
              className="grid h-8 w-8 place-items-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Maximize2 className="h-4 w-4" />
            </Link>
            <HeaderButton label="Fechar" onClick={toggle}>
              <X className="h-4 w-4" />
            </HeaderButton>
          </header>
          <BiaConversation compact />
        </section>
      )}

      <button
        type="button"
        onClick={toggle}
        aria-label={open ? "Fechar conversa com a Bia" : "Conversar com a Bia"}
        aria-expanded={open}
        title={open ? "Fechar" : "Conversar com a Bia"}
        className="group absolute right-6 bottom-6 z-50 grid h-14 w-14 cursor-pointer place-items-center rounded-full bg-[hsl(226_58%_8%)] text-white shadow-[0_12px_30px_-8px_rgb(0_0_0/0.5)] transition-transform duration-300 hover:-translate-y-1"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 50 50"
          className={`absolute inset-0 h-full w-full -rotate-90 ${pending ? "animate-spin [animation-duration:1.4s]" : ""}`}
        >
          <defs>
            {/* Mesmo gradiente do botão da landing */}
            <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="hsl(211 90% 65%)" />
              <stop offset="60%" stopColor="hsl(155 65% 55%)" />
              <stop offset="100%" stopColor="hsl(21 95% 68%)" />
            </linearGradient>
          </defs>
          <circle cx="25" cy="25" r="22" fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="3" />
          <circle
            cx="25"
            cy="25"
            r="22"
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={RING}
            // Parada: anel quase completo; pensando: arco curto girando
            strokeDashoffset={pending ? RING * 0.7 : RING * 0.25}
            className="transition-[stroke-dashoffset] duration-500"
          />
        </svg>
        {open ? (
          <X className="relative h-5 w-5" />
        ) : (
          <Snail walking={pending} className="relative h-auto w-8 transition-transform duration-300 group-hover:scale-110" />
        )}
        {showDot && (
          <span className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-background bg-orange-400" />
        )}
      </button>
    </>
  );
}

function HeaderButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
    >
      {children}
    </button>
  );
}
