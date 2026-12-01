"use client";

import { useState } from "react";
import styles from "./BiaSnail.module.css";

const OUTLINE = "#0b1a2e";
const BODY = "#3fdca0";
const BODY_SHADE = "#2bb985";

interface SnailProps {
  walking?: boolean;
  className?: string;
}

/** A Bia: caracolzinho verde desenhado em SVG (arte própria do ProTrack) */
export function Snail({ walking, className }: SnailProps) {
  return (
    <svg
      viewBox="0 0 120 100"
      aria-hidden="true"
      className={`${styles.snail} ${walking ? styles.walking : ""} ${className ?? ""}`}
    >
      {/* Antenas: ficam atrás do corpo */}
      <g className={styles.stalkLeft}>
        <path d="M72 44 Q66 28 64 16" stroke={OUTLINE} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M72 44 Q66 28 64 16" stroke={BODY} strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <circle cx="63" cy="13" r="10" fill="white" stroke={OUTLINE} strokeWidth="3" />
        <path d="M58 14 Q63 8.5 68 14" stroke={OUTLINE} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </g>
      <g className={styles.stalkRight}>
        <path d="M88 44 Q92 28 96 16" stroke={OUTLINE} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M88 44 Q92 28 96 16" stroke={BODY} strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <circle cx="97" cy="13" r="10" fill="white" stroke={OUTLINE} strokeWidth="3" />
        <path d="M92 14 Q97 8.5 102 14" stroke={OUTLINE} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </g>

      <g className={styles.body}>
        {/* Corpo: cauda baixa à esquerda, cabeça alta à direita */}
        <path
          d="M8 86 Q6 72 34 68 Q54 65 62 56 Q64 38 80 37 Q102 36 104 60 L104 82 Q104 90 92 90 L16 90 Q8 90 8 86 Z"
          fill={BODY}
          stroke={OUTLINE}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Sombra da barriga */}
        <path d="M14 86 Q40 82 70 84 Q90 85 100 82" stroke={BODY_SHADE} strokeWidth="4" strokeLinecap="round" fill="none" />
        {/* Bochechas e sorriso */}
        <ellipse cx="73" cy="62" rx="4.5" ry="3" fill="#ff8fb1" opacity="0.8" />
        <ellipse cx="97" cy="62" rx="4.5" ry="3" fill="#ff8fb1" opacity="0.8" />
        <path d="M79 60 Q85 66 91 60" stroke={OUTLINE} strokeWidth="3" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
}

const AVATAR_SIZES = {
  md: { box: "h-8 w-8 rounded-xl", snail: "w-7", sparkles: false },
  lg: { box: "h-11 w-11 rounded-xl", snail: "w-9", sparkles: false },
  xl: { box: "h-24 w-24 rounded-3xl", snail: "w-20", sparkles: true },
};

/**
 * Avatar da Bia: o caracol num quadrado azul-noite com brilhos.
 * interactive=true: antenas agitam no hover e ela dá um pulinho no clique.
 */
export function BiaAvatar({
  size = "md",
  interactive = false,
}: {
  size?: keyof typeof AVATAR_SIZES;
  interactive?: boolean;
}) {
  const s = AVATAR_SIZES[size];
  const [hop, setHop] = useState(0);

  return (
    <span
      aria-hidden
      onClick={interactive ? () => setHop((n) => n + 1) : undefined}
      className={`relative grid shrink-0 place-items-center overflow-hidden bg-[hsl(214_60%_16%)] shadow-[var(--shadow-soft)] ${s.box} ${
        interactive ? styles.interactive : ""
      }`}
    >
      {s.sparkles && (
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <Sparkle className={styles.sparkle} x={16} y={22} r={7} color="#43e3b0" />
          <Sparkle className={styles.sparkle} x={84} y={18} r={6} color="#f5d27a" />
          <Sparkle className={styles.sparkle} x={86} y={70} r={4.5} color="#f5d27a" />
        </svg>
      )}
      {/* key muda a cada clique para reiniciar a animação do pulinho */}
      <span key={hop} className={`relative ${hop ? styles.hop : ""} ${s.snail}`}>
        <Snail className="h-auto w-full" />
      </span>
    </span>
  );
}

function Sparkle({ x, y, r, color, className }: { x: number; y: number; r: number; color: string; className?: string }) {
  // Estrela de 4 pontas
  const d = `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`;
  return <path d={d} fill={color} className={className} />;
}

/** Loading: a Bia atravessa a pista deixando o rastro (mais rápido no hover) */
export function BiaWalking() {
  return (
    <div className={styles.track} aria-hidden="true">
      <div className={styles.trail} />
      <div className={styles.walker}>
        <Snail walking className="h-auto w-full" />
      </div>
    </div>
  );
}
