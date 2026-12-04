"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, CloudRain, MapPinned, Ship, Warehouse, Waves, X, type LucideIcon } from "lucide-react";
import { useState, type PointerEvent } from "react";
import { useReduced } from "./use-reduced";

const EASE = [0.22, 1, 0.36, 1] as const;

type Scene = "river" | "route" | "rain";
type Challenge = { Icon: LucideIcon; Answer: LucideIcon; scene: Scene; problem: string; detail: string; answer: string; tag: string };

/* O que torna a logística da região diferente, e como a HR responde. */
const challenges: Challenge[] = [
  {
    Icon: Waves, Answer: Ship, scene: "river", tag: "Rodo-fluvial",
    problem: "Os rios são as estradas",
    detail: "Boa parte das cargas que entram e saem de Manaus percorre trechos fluviais, com prazos que dependem do rio.",
    answer: "Balsas próprias e mais de 20 anos operando o rodo-fluvial sob uma única gestão.",
  },
  {
    Icon: MapPinned, Answer: Warehouse, scene: "route", tag: "Rede nacional",
    problem: "Longe dos grandes centros",
    detail: "Milhares de quilômetros separam o Polo Industrial de Manaus dos fornecedores e consumidores do Sul e do Sudeste.",
    answer: "Unidades em Guarulhos, Goiânia, Belém e Codó que funcionam como entrepostos no caminho da carga.",
  },
  {
    Icon: CloudRain, Answer: Warehouse, scene: "rain", tag: "Proteção da carga",
    problem: "Chuva, calor e umidade",
    detail: "O clima equatorial exige cuidado redobrado com embalagens, armazenagem e tempo de exposição das cargas.",
    answer: "Galpões cobertos, balsa com armazém coberto e manuseio planejado em cada transbordo.",
  },
];

/* ───────── ilustrações animadas (SVG) ───────── */

function RiverScene({ still }: { still: boolean }) {
  const wave = (y: number, delay: number, opacity: number) => (
    <motion.path
      key={y}
      d={`M-60 ${y} q15 -8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0`}
      fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity={opacity}
      animate={still ? undefined : { x: [0, 60] }} transition={{ duration: 3, repeat: Infinity, ease: "linear", delay }}
    />
  );
  return (
    <svg viewBox="0 0 160 90" className="size-full text-leaf" aria-hidden>
      <motion.g animate={still ? undefined : { y: [0, -3, 0], rotate: [0, -2, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }} style={{ originX: "80px", originY: "40px" }}>
        <rect x="52" y="30" width="56" height="12" rx="2" fill="currentColor" opacity="0.9" />
        <rect x="58" y="20" width="40" height="10" rx="1.5" fill="currentColor" opacity="0.55" />
      </motion.g>
      {wave(50, 0, 0.9)}
      {wave(62, 0.4, 0.55)}
      {wave(74, 0.8, 0.3)}
    </svg>
  );
}

function RouteScene({ still }: { still: boolean }) {
  const path = "M18 70 C 50 70, 50 20, 85 30 S 125 70, 142 22";
  return (
    <svg viewBox="0 0 160 90" className="size-full text-leaf" aria-hidden>
      <path d={path} fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" strokeDasharray="3 5" />
      <motion.path
        d={path} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
        initial={{ pathLength: still ? 1 : 0 }} animate={still ? undefined : { pathLength: [0, 1, 1] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", times: [0, 0.7, 1] }}
      />
      <circle cx="18" cy="70" r="5" fill="currentColor" />
      <motion.g animate={still ? undefined : { y: [0, -4, 0] }} transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}>
        <path d="M142 8 a8 8 0 0 1 8 8 c0 6 -8 14 -8 14 s-8 -8 -8 -14 a8 8 0 0 1 8 -8z" fill="currentColor" />
        <circle cx="142" cy="16" r="3" fill="#06170c" />
      </motion.g>
      {!still && (
        <circle r="4" fill="#fff">
          <animateMotion dur="3.2s" repeatCount="indefinite" path={path} keyPoints="0;1;1" keyTimes="0;0.7;1" calcMode="linear" />
        </circle>
      )}
    </svg>
  );
}

function RainScene({ still }: { still: boolean }) {
  const drops = [20, 38, 56, 74, 92, 110, 128, 146];
  return (
    <svg viewBox="0 0 160 90" className="size-full text-leaf" aria-hidden>
      <path d="M45 34 a16 16 0 0 1 31 -6 a13 13 0 0 1 25 4 a12 12 0 0 1 2 24 h-56 a12 12 0 0 1 -2 -22z" fill="currentColor" opacity="0.85" transform="translate(5 -14)" />
      {drops.map((x, i) => (
        <motion.line
          key={x} x1={x} x2={x - 4} y1={48} y2={58} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity={0.7}
          animate={still ? undefined : { y: [0, 30], opacity: [0, 0.8, 0] }}
          transition={{ duration: 1, repeat: Infinity, ease: "easeIn", delay: (i % 4) * 0.22 + (i > 3 ? 0.1 : 0) }}
        />
      ))}
      <rect x="10" y="84" width="140" height="4" rx="2" fill="currentColor" opacity="0.35" />
    </svg>
  );
}

const SCENES: Record<Scene, (p: { still: boolean }) => React.ReactElement> = { river: RiverScene, route: RouteScene, rain: RainScene };

/* ───────── card ───────── */

function Card({ c, index }: { c: Challenge; index: number }) {
  const reduce = useReduced();
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const revealed = open || hover;
  const Scene = SCENES[c.scene];

  // inclinação 3D e luz seguindo o cursor
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [6, -6]), { stiffness: 150, damping: 18 });
  const rotateY = useSpring(useTransform(px, [0, 1], [-6, 6]), { stiffness: 150, damping: 18 });
  const light = useTransform([px, py], ([x, y]) => `radial-gradient(320px circle at ${(x as number) * 100}% ${(y as number) * 100}%, rgba(140,198,63,0.16), transparent 65%)`);

  const move = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const leave = () => {
    setHover(false);
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.li
      className="h-full [perspective:1200px]"
      initial={reduce ? false : { opacity: 0, y: 60, rotateX: -18 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, delay: index * 0.15, ease: EASE }}
    >
      <motion.article
        onPointerMove={move}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={leave}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative flex h-full min-h-[29rem] flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03] transition-colors duration-500 hover:border-leaf/40"
      >
        <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: light }} />

        {/* desafio */}
        <div className="relative p-7 pb-24">
          <div className="flex items-start justify-between gap-4">
            <motion.span
              className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-white"
              animate={revealed && !reduce ? { rotate: [0, -12, 10, 0], scale: [1, 1.12, 1] } : { rotate: 0, scale: 1 }}
              transition={{ duration: 0.6 }}
            >
              <c.Icon className="size-6" aria-hidden />
            </motion.span>
            <div className="h-20 w-36 shrink-0 sm:w-40"><Scene still={reduce} /></div>
          </div>
          <p className="mt-6 flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.2em] text-white/45">
            <span className="tabular-nums text-leaf">0{index + 1}</span> O desafio
          </p>
          <h3 className="mt-2 text-2xl font-extrabold text-white">{c.problem}</h3>
          <p className="mt-3 text-sm leading-relaxed text-white/65">{c.detail}</p>
        </div>

        {/* resposta: barra recolhida que sobe e cobre o card */}
        <motion.div
          className="absolute inset-x-0 bottom-0 flex flex-col overflow-hidden bg-leaf text-night"
          initial={false}
          animate={{ height: revealed ? "100%" : "4.25rem", borderTopLeftRadius: revealed ? "2rem" : "0rem", borderTopRightRadius: revealed ? "2rem" : "0rem" }}
          transition={{ duration: reduce ? 0 : 0.55, ease: EASE }}
        >
          <button
            type="button" onClick={() => setOpen((o) => !o)} aria-expanded={revealed}
            className="flex h-[4.25rem] w-full shrink-0 cursor-pointer items-center justify-between gap-3 px-7 text-left"
          >
            <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em]">
              <c.Answer className="size-4" aria-hidden /> A resposta da HR
            </span>
            <span className="grid size-9 place-items-center rounded-full bg-night text-leaf">
              {open ? <X className="size-4" aria-hidden /> : <ArrowUpRight className={`size-4 transition-transform duration-500 ${revealed ? "rotate-45" : ""}`} aria-hidden />}
            </span>
          </button>
          {/* sempre na página (só some quando recolhido), para o Google Tradutor traduzir junto com o resto */}
          <motion.div
            className="flex flex-1 flex-col justify-between px-7 pb-7"
            initial={false}
            animate={revealed ? { opacity: 1, y: 0, transition: { delay: reduce ? 0 : 0.2, duration: 0.4 } } : { opacity: 0, y: 24, transition: { duration: 0.15 } }}
          >
            <p className="font-display text-2xl font-extrabold leading-snug sm:text-[1.7rem]">{c.answer}</p>
            <div className="mt-6 flex items-center justify-between gap-4">
              <span className="rounded-full border-2 border-night/20 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest">{c.tag}</span>
              <c.Answer className="size-16 text-night/15" aria-hidden />
            </div>
          </motion.div>
        </motion.div>
      </motion.article>
    </motion.li>
  );
}

export function ChallengeCards() {
  return (
    <ol className="mt-14 grid gap-5 lg:grid-cols-3">
      {challenges.map((c, i) => <Card key={c.problem} c={c} index={i} />)}
    </ol>
  );
}
