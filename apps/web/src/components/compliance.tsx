"use client";

import { motion, type Variants } from "motion/react";
import { Award, Check, FlaskConical, Hourglass, Leaf, Medal, RadioTower, Shield, ShieldCheck, ShieldHalf, Trees, type LucideIcon } from "lucide-react";
import type { PointerEvent } from "react";
import { SplitText } from "./motion";
import { useReduced } from "./use-reduced";

const EASE = [0.22, 1, 0.36, 1] as const;

const licenses: { short: string; name: string; tag: string; Icon: LucideIcon }[] = [
  { short: "Anvisa", name: "Agência Nacional de Vigilância Sanitária", tag: "AFE", Icon: FlaskConical },
  { short: "Ibama", name: "Instituto Brasileiro do Meio Ambiente", tag: "Federal", Icon: Leaf },
  { short: "Polícia Federal", name: "Produtos químicos controlados", tag: "Federal", Icon: Shield },
  { short: "Polícia Civil", name: "Produtos controlados no estado", tag: "Estadual", Icon: ShieldHalf },
  { short: "Exército", name: "Produtos controlados pelo Exército", tag: "PCE", Icon: Medal },
  { short: "Ipaam", name: "Instituto de Proteção Ambiental do Amazonas", tag: "Estadual", Icon: Trees },
];

const isoSteps = [
  { label: "Processos estruturados", done: true },
  { label: "Implantação", done: true },
  { label: "Certificação", done: false },
];

const grid: Variants = { show: { transition: { staggerChildren: 0.07 } } };
const tile: Variants = {
  hidden: { opacity: 0, y: 40, rotateX: -30 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.7, ease: EASE } },
};

/** Luz que segue o cursor dentro do cartão. */
function spotlight(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
}
const spotlightBase = "before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100";
const spotlightLight = `${spotlightBase} before:bg-[radial-gradient(240px_circle_at_var(--x,50%)_var(--y,50%),rgba(13,150,51,0.10),transparent_70%)]`;
const spotlightDark = `${spotlightBase} before:bg-[radial-gradient(260px_circle_at_var(--x,50%)_var(--y,50%),rgba(140,198,63,0.18),transparent_70%)]`;

function Seal() {
  const reduce = useReduced();
  return (
    <div className="relative mx-auto size-56 sm:size-64 lg:mx-0">
      <motion.svg
        viewBox="0 0 200 200" aria-hidden className="absolute inset-0 size-full text-ink/70"
        animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      >
        <defs><path id="seal-path" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" /></defs>
        <text className="fill-current font-display text-[13px] font-extrabold uppercase" letterSpacing="4.2">
          <textPath href="#seal-path">Licenciada • Segura • Em conformidade • </textPath>
        </text>
      </motion.svg>
      <div aria-hidden className="absolute inset-[22%] rounded-full border border-dashed border-ink/20" />
      <motion.div
        className="absolute inset-[28%] grid place-items-center rounded-full bg-night text-white shadow-2xl shadow-night/30"
        initial={reduce ? false : { scale: 0, rotate: -120 }} whileInView={{ scale: 1, rotate: 0 }} viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.2 }}
      >
        <span className="flex flex-col items-center leading-none">
          <ShieldCheck className="size-9 text-leaf" strokeWidth={2} aria-hidden />
          <span className="mt-1 font-display text-3xl font-extrabold">6+</span>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-white/70">licenças</span>
        </span>
      </motion.div>
    </div>
  );
}

function IsoCard() {
  const reduce = useReduced();
  return (
    <motion.div variants={tile} onPointerMove={spotlight} className={`relative overflow-hidden rounded-[2rem] border border-ink/10 bg-white p-8 text-ink shadow-xl shadow-night/5 sm:p-10 ${spotlightLight}`}>
      <div className="relative flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow text-brand-deep">Qualidade</p>
          <h3 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">ISO 9001</h3>
          <p className="mt-2 text-ink/70">Sistema de gestão da qualidade em processo de certificação.</p>
        </div>
        <motion.span
          className="grid size-14 shrink-0 place-items-center rounded-2xl bg-night text-leaf"
          initial={reduce ? false : { scale: 0, rotate: -60 }} whileInView={{ scale: 1, rotate: 0 }} viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 220, damping: 12, delay: 1.2 }}
        >
          <Award className="size-7" aria-hidden />
        </motion.span>
      </div>

      <ol className="relative mt-10 grid grid-cols-3">
        <span aria-hidden className="absolute left-[16.66%] right-[16.66%] top-4 h-1 rounded-full bg-ink/10" />
        <motion.span
          aria-hidden className="absolute left-[16.66%] top-4 h-1 rounded-full bg-brand"
          initial={reduce ? false : { width: 0 }} whileInView={{ width: "33.33%" }} viewport={{ once: true }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.3 }}
        />
        {isoSteps.map(({ label, done }, i) => (
          <li key={label} className="relative flex flex-col items-center text-center">
            <motion.span
              className={`grid size-9 place-items-center rounded-full border-4 border-white ${done ? "bg-brand text-white" : "bg-paper text-brand-deep ring-2 ring-brand/40"}`}
              initial={reduce ? false : { scale: 0.4, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.3 + i * 0.4 }}
            >
              {done ? <Check className="size-4" strokeWidth={3} aria-hidden /> : <Hourglass className="size-4" strokeWidth={2.5} aria-hidden />}
            </motion.span>
            <span className="mt-3 text-xs font-bold sm:text-sm">{label}</span>
            <span className="sr-only">{done ? "concluída" : "em trâmite"}</span>
          </li>
        ))}
      </ol>
      <p className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-brand/10 px-4 py-2 text-sm font-extrabold text-brand-deep">
        <Hourglass className="size-4" aria-hidden /> Certificação em trâmite
      </p>
    </motion.div>
  );
}

function TowerCard() {
  const reduce = useReduced();
  return (
    <motion.div variants={tile} onPointerMove={spotlight} className={`group relative overflow-hidden rounded-[2rem] bg-night p-8 text-white sm:p-10 ${spotlightDark}`}>
      {/* radar */}
      <div aria-hidden className="absolute -bottom-24 -right-24 size-72">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i} className="absolute inset-0 rounded-full border-2 border-white/25"
            animate={reduce ? undefined : { scale: [0.3, 1.1], opacity: [0.9, 0] }}
            transition={{ duration: 3, repeat: Infinity, delay: i, ease: "easeOut" }}
          />
        ))}
        <span className="absolute inset-[42%] rounded-full bg-leaf" />
      </div>
      <div className="relative">
        <p className="eyebrow text-leaf">Atendimento</p>
        <h3 className="mt-3 flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Torre de Controle <RadioTower className="size-8 text-leaf transition-transform duration-500 group-hover:rotate-12" aria-hidden />
        </h3>
        <p className="mt-3 max-w-xs text-lg text-white/75">Monitoramento contínuo das operações e rastreamento de cada carga, do embarque à entrega, com atendimento dedicado.</p>
      </div>
    </motion.div>
  );
}

export function Licenses() {
  const reduce = useReduced();
  return (
    <section aria-label="Licenças e qualidade" className="relative overflow-hidden py-24 sm:py-32">
      <div className="wrap relative grid gap-14 lg:grid-cols-[5fr_7fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="eyebrow text-brand-deep">Conformidade</p>
          <SplitText text="Licenciada para levar o que exige cuidado." highlight={["cuidado."]} className="display mt-4 text-4xl sm:text-6xl [&_.text-leaf]:text-brand" />
          <motion.p
            className="mt-6 max-w-md text-lg text-ink/70"
            initial={reduce ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
          >
            Operação licenciada pelos principais órgãos de fiscalização e controle — entre outros — para o transporte e a
            armazenagem de cargas controladas e sensíveis, com plena conformidade regulatória.
          </motion.p>
          <div className="mt-12"><Seal /></div>
        </div>

        <motion.div variants={grid} initial={reduce ? false : "hidden"} whileInView="show" viewport={{ once: true, amount: 0.1 }} style={{ perspective: 1200 }}>
          <ul className="grid gap-4 sm:grid-cols-2">
            {licenses.map(({ short, name, tag, Icon }, i) => (
              <motion.li
                key={short} variants={tile} onPointerMove={spotlight} whileHover={reduce ? undefined : { y: -6 }}
                className={`group relative overflow-hidden rounded-3xl border border-ink/10 bg-white p-6 shadow-lg shadow-night/5 transition-[border-color,box-shadow] hover:border-brand/40 hover:shadow-xl hover:shadow-night/10 ${spotlightLight}`}
              >
                <span aria-hidden className="absolute -right-1 -top-4 font-display text-7xl font-extrabold tabular-nums text-night/[0.05]">{String(i + 1).padStart(2, "0")}</span>
                <div className="relative flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-paper text-night transition duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 group-hover:bg-night group-hover:text-leaf">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <span className="rounded-full border border-ink/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-ink/60">{tag}</span>
                </div>
                <p className="relative mt-6 font-display text-2xl font-extrabold">{short}</p>
                <p className="relative mt-1 text-sm text-ink/60">{name}</p>
                <span aria-hidden className="relative mt-5 block h-0.5 w-10 rounded-full bg-brand transition-all duration-500 group-hover:w-full" />
              </motion.li>
            ))}
          </ul>
          <motion.p variants={tile} className="mt-4 text-right text-sm text-ink/50">… entre outras licenças.</motion.p>
          <div className="mt-8 grid gap-4 xl:grid-cols-2">
            <IsoCard />
            <TowerCard />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
