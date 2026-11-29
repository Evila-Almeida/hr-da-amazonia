"use client";

import { motion } from "motion/react";

/** Cabeçalho enxuto: nas telas de trabalho, o conteúdo aparece logo, sem foto ocupando a tela. */
export function PageTitle({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8 border-b-2 border-ink/10 pb-5 pt-7">
      <p className="text-xs font-bold uppercase tracking-widest text-brand-deep first-letter:uppercase">{eyebrow}</p>
      <h1 className="display mt-1.5 break-words text-3xl sm:text-4xl">{title}</h1>
      {children && <div className="mt-5">{children}</div>}
    </header>
  );
}

/** Painel chapado, com a faixa verde no topo. */
export function Card({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={`panel bg-white p-6 ${className}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  );
}
