"use client";

import { AnimatePresence, motion } from "motion/react";
import { Building2, ParkingSquare, Warehouse, Wrench, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useReduced } from "./use-reduced";

type Spot = { id: string; Icon: LucideIcon; title: string; figure: string; text: string; x: number; y: number };

/*
 * Pontos sobre a foto aérea da matriz (public/fotos/sede-05.jpg), em % da largura e da altura.
 * Os números vêm da página "HR Armazéns Gerais".
 */
const SPOTS: Spot[] = [
  { id: "armazem", Icon: Warehouse, title: "Galpões de armazenagem", figure: "7.000 m²", text: "6 docas para carga e descarga e mais de 5.000 posições-pallet verticalizadas, com segurança eletrônica e vigilância noturna.", x: 27, y: 50 },
  { id: "cd", Icon: Building2, title: "Centro de distribuição", figure: "700 m²", text: "Área administrativa com salas de reunião, auditório, escritório, refeitório e vestiário.", x: 56, y: 47 },
  { id: "patio", Icon: ParkingSquare, title: "Pátio de operações", figure: "35 MPa", text: "Área toda murada, com piso em concreto usinado de 35 MPa × 16 cm para estacionamento de carretas e manobras.", x: 47, y: 69 },
  { id: "oficina", Icon: Wrench, title: "Oficina coberta", figure: "6 especialidades", text: "Mecânica, elétrica, pintura, funilaria, tornearia e solda para a manutenção de toda a frota.", x: 84, y: 72 },
];

/** Foto aérea com pontos clicáveis. Passeia sozinha pelos pontos até a pessoa interagir. */
export function SedeTour() {
  const reduce = useReduced();
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const spot = SPOTS[active];

  useEffect(() => {
    if (touched || reduce) return;
    const timer = setInterval(() => setActive((a) => (a + 1) % SPOTS.length), 4500);
    return () => clearInterval(timer);
  }, [touched, reduce]);

  const pick = (i: number) => {
    setTouched(true);
    setActive(i);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[2rem] bg-night">
        <Image src="/fotos/sede-05.jpg" alt="Vista aérea da matriz da HR da Amazônia em Manaus" fill sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-night/25" />
        {/* foco no ponto escolhido */}
        <motion.div
          aria-hidden className="pointer-events-none absolute inset-0"
          animate={{ background: `radial-gradient(circle at ${spot.x}% ${spot.y}%, transparent 0, transparent 9%, rgba(6,23,12,0.55) 26%)` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
        {SPOTS.map((s, i) => (
          <button
            key={s.id} type="button" onClick={() => pick(i)} aria-pressed={i === active} aria-label={s.title}
            className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer" style={{ left: `${s.x}%`, top: `${s.y}%` }}
          >
            {!reduce && <span aria-hidden className={`absolute inset-0 rounded-full ${i === active ? "animate-ping bg-leaf/70" : "bg-white/40 group-hover:animate-ping"}`} />}
            <span className={`relative grid size-10 place-items-center rounded-full border-2 border-white shadow-xl transition duration-300 sm:size-12 ${i === active ? "scale-110 bg-leaf text-night" : "bg-night/80 text-white group-hover:bg-brand"}`}>
              <s.Icon className="size-5" aria-hidden />
            </span>
          </button>
        ))}
        <AnimatePresence mode="wait">
          <motion.div
            key={spot.id} aria-live="polite"
            className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/95 p-4 shadow-2xl backdrop-blur sm:right-auto sm:max-w-sm sm:p-5 lg:hidden"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.3 }}
          >
            <p className="font-display text-2xl font-extrabold text-brand-deep">{spot.figure}</p>
            <p className="font-bold">{spot.title}</p>
            <p className="mt-1 text-sm text-ink/70">{spot.text}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <ol className="hidden flex-col gap-3 lg:flex">
        {SPOTS.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.id}>
              <button type="button" onClick={() => pick(i)} aria-pressed={on} className={`relative w-full cursor-pointer overflow-hidden rounded-2xl border p-5 text-left transition-colors duration-300 ${on ? "border-night bg-night text-white" : "border-ink/10 bg-white hover:border-brand/40"}`}>
                <span className="flex items-center gap-3">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${on ? "bg-leaf text-night" : "bg-paper text-brand-deep"}`}><s.Icon className="size-5" aria-hidden /></span>
                  <span className="min-w-0">
                    <span className={`block font-display text-xl font-extrabold leading-none ${on ? "text-leaf" : "text-brand-deep"}`}>{s.figure}</span>
                    <span className="mt-1 block font-bold leading-tight">{s.title}</span>
                  </span>
                </span>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.span className="block overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                      <span className="block pt-3 text-sm leading-relaxed text-white/75">{s.text}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
                {/* barra do passeio automático */}
                {on && !touched && !reduce && (
                  <motion.span key={`bar-${active}`} aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-leaf" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 4.5, ease: "linear" }} />
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
