"use client";

import { Eye, HeartHandshake, Target, type LucideIcon } from "lucide-react";
import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import type { SiteTexts } from "@hr/shared";
import { useReduced } from "./use-reduced";

type Props = Pick<SiteTexts, "mission" | "vision" | "values">;

const EASE = [0.22, 1, 0.36, 1] as const;

/** Cada cartão sobe ao entrar na tela; o conteúdo chega junto, levemente escalonado (sem esperar o cartão terminar). */
const card: Variants = {
  hidden: { opacity: 0, y: 40 },
  show: (delay = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay, ease: EASE, delayChildren: delay + 0.1, staggerChildren: 0.06 } }),
};
const number: Variants = { hidden: { opacity: 0, x: 40 }, show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE } } };
const icon: Variants = { hidden: { scale: 0, rotate: -90 }, show: { scale: 1, rotate: 0, transition: { type: "spring", stiffness: 300, damping: 16 } } };
const rise: Variants = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } };
const bar: Variants = { hidden: { scaleY: 0 }, show: { scaleY: 1, transition: { duration: 0.5, ease: EASE } } };
const item: Variants = { hidden: { opacity: 0, x: -20, scale: 0.95 }, show: { opacity: 1, x: 0, scale: 1, transition: { type: "spring", stiffness: 260, damping: 22 } } };

function Card({ n, dark, className = "", delay = 0, children }: { n: string; dark: boolean; className?: string; delay?: number; children: ReactNode }) {
  const reduce = useReduced();
  return (
    <motion.article
      variants={card} initial={reduce ? false : "hidden"} whileInView="show" viewport={{ once: true, amount: 0.1, margin: "0px 0px -60px 0px" }}
      custom={delay} whileHover={reduce ? undefined : { y: -8 }}
      className={`group relative overflow-hidden rounded-[2rem] p-8 shadow-xl shadow-night/5 transition-shadow hover:shadow-2xl hover:shadow-night/15 sm:p-12 ${className}`}
    >
      <motion.span variants={number} aria-hidden className={`pointer-events-none absolute -right-2 -top-6 select-none font-display text-[9rem] font-extrabold leading-none tabular-nums transition-transform duration-700 group-hover:-translate-x-3 ${dark ? "text-white/[0.07]" : "text-night/[0.06]"}`}>{n}</motion.span>
      {children}
    </motion.article>
  );
}

function Heading({ Icon, title, hint, tone }: { Icon: LucideIcon; title: string; hint: string; tone: { badge: string; hint: string } }) {
  return (
    <div className="relative flex items-center gap-4">
      <motion.span variants={icon} className={`grid size-14 shrink-0 place-items-center rounded-2xl transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 ${tone.badge}`}>
        <Icon className="size-7" strokeWidth={1.8} aria-hidden />
      </motion.span>
      <motion.div variants={rise}>
        <h3 className="text-2xl font-extrabold sm:text-3xl">{title}</h3>
        <p className={`text-sm font-bold uppercase tracking-wider ${tone.hint}`}>{hint}</p>
      </motion.div>
    </div>
  );
}

function Statement({ text, barColor }: { text: string; barColor: string }) {
  return (
    <div className="relative mt-10 pl-6">
      <motion.span variants={bar} aria-hidden className={`absolute inset-y-0 left-0 w-1 origin-top rounded-full ${barColor}`} />
      <motion.p variants={rise} className="break-words font-display text-xl font-semibold leading-snug sm:text-2xl sm:leading-snug">{text}</motion.p>
    </div>
  );
}

/** Missão e Visão lado a lado; os Valores logo abaixo. Os três numerados, sem fotos. */
export function Principles({ mission, vision, values }: Props) {
  const reduce = useReduced();
  return (
    <section aria-labelledby="principios" className="wrap py-24">
      <motion.div className="max-w-3xl" initial={reduce ? false : { opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }}>
        <p className="eyebrow text-brand-deep">O que nos move</p>
        <h2 id="principios" className="display mt-4 text-4xl sm:text-6xl">O que guia a <span translate="no" className="notranslate">HR da Amazônia</span></h2>
      </motion.div>

      <div className="mt-12 grid gap-5 lg:grid-cols-2">
        <Card n="01" dark={false} className="border border-ink/10 bg-white text-ink">
          <Heading Icon={Target} title="Missão" hint="Por que existimos" tone={{ badge: "bg-brand text-white", hint: "text-brand-deep" }} />
          <Statement text={mission} barColor="bg-brand" />
        </Card>
        <Card n="02" dark delay={0.08} className="bg-night text-white">
          <Heading Icon={Eye} title="Visão" hint="Aonde queremos chegar" tone={{ badge: "bg-leaf text-night", hint: "text-leaf" }} />
          <Statement text={vision} barColor="bg-leaf" />
        </Card>
      </div>

      <Card n="03" dark className="mt-5 grid gap-10 bg-brand-deep text-white lg:grid-cols-[1fr_2fr]">
        <Heading Icon={HeartHandshake} title="Valores" hint="Como trabalhamos" tone={{ badge: "bg-white text-brand-deep", hint: "text-leaf" }} />
        <motion.ol variants={{ show: { transition: { staggerChildren: 0.05 } } }} className="relative grid gap-3 sm:grid-cols-2">
          {values.map((value, i) => (
            <motion.li
              key={`${i}-${value}`} variants={item} whileHover={reduce ? undefined : { x: 6 }}
              className="flex items-center gap-4 rounded-2xl bg-white/10 px-5 py-4 transition-colors hover:bg-white/20"
            >
              <span aria-hidden className="font-display text-xl font-extrabold tabular-nums text-leaf">{String(i + 1).padStart(2, "0")}</span>
              <span className="min-w-0 break-words font-display text-lg font-bold">{value}</span>
            </motion.li>
          ))}
        </motion.ol>
      </Card>
    </section>
  );
}
