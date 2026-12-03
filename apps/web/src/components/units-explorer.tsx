"use client";

import { telHref } from "@hr/shared";
import { ArrowRight, Clock, Mail, MapPin, Navigation, Phone, Scan } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Unit } from "@/lib/network";
import { UnitsMap } from "./units-map";

const routeUrl = (u: Unit) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(u.query)}`;
const searchUrl = (u: Unit) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(u.query)}`;

function UnitCard({ unit, active, onSelect, cardRef }: { unit: Unit; active: boolean; onSelect: () => void; cardRef: (el: HTMLLIElement | null) => void }) {
  return (
    <li ref={cardRef} className={`scroll-mt-32 rounded-2xl border bg-white transition-[border-color,box-shadow] duration-300 ${active ? "border-brand shadow-xl shadow-brand/10 ring-1 ring-brand" : "border-ink/10 hover:border-brand/40 hover:shadow-lg hover:shadow-night/5"}`}>
      <button type="button" onClick={onSelect} aria-expanded={active} className="w-full cursor-pointer p-5 text-left sm:p-6">
        <span className="flex items-start justify-between gap-4">
          <span className="text-xs font-extrabold uppercase tracking-wider text-brand">{unit.code} · {unit.city}{unit.uf && unit.uf !== unit.code ? ` - ${unit.uf}` : ""}</span>
          <span className="shrink-0 text-right text-xs font-semibold text-ink/55">{unit.badge}</span>
        </span>
        <span className="mt-1.5 block font-display text-xl font-extrabold leading-snug">{unit.title}</span>
        {unit.address && (
          <span className="mt-2 flex items-start gap-2 text-sm text-ink/65">
            <MapPin className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
            <span>{unit.address}{unit.cep && ` · CEP ${unit.cep}`}</span>
          </span>
        )}
      </button>

      <AnimatePresence initial={false}>
        {active && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="mx-5 border-t border-ink/10 pb-6 pt-4 sm:mx-6">
              <ul className="space-y-2 text-sm">
                <li className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <Phone className="size-4 text-brand" aria-hidden />
                  {unit.phones.map((p, i) => (
                    <span key={p}>{i > 0 && <span className="mr-2 text-ink/30">·</span>}<a href={telHref(p)} className="hover:text-brand">{p}</a></span>
                  ))}
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="size-4 text-brand" aria-hidden />
                  <a href={`mailto:${unit.email}`} className="break-all font-semibold text-brand-deep hover:underline">{unit.email}</a>
                </li>
                {unit.hours && (
                  <li className="flex items-center gap-2">
                    <Clock className="size-4 text-brand" aria-hidden />{unit.hours}
                  </li>
                )}
              </ul>
              {unit.note && <p className="mt-3 text-sm leading-relaxed text-ink/70">{unit.note}</p>}
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={unit.address ? routeUrl(unit) : searchUrl(unit)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-extrabold text-white transition hover:bg-brand-deep">
                  <Navigation className="size-4" aria-hidden /> {unit.address ? "Traçar rota no Google Maps" : "Ver no Google Maps"}
                </a>
                <Link href="/cotacao-online" className="group inline-flex items-center gap-2 rounded-xl border-2 border-brand px-4 py-2.5 text-sm font-extrabold text-brand-deep transition hover:bg-brand hover:text-white">
                  Cotar desta unidade <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

/** Lista de unidades à esquerda e mapa com todos os pinos à direita; os dois ficam sincronizados. */
export function UnitsExplorer({ units }: { units: Unit[] }) {
  const [active, setActive] = useState<number | null>(0);
  const cards = useRef<(HTMLLIElement | null)[]>([]);
  const fromMap = useRef(false);
  const own = units.filter((u) => u.kind === "unidade").length;
  const support = units.length - own;

  const select = (i: number, viaMap = false) => {
    fromMap.current = viaMap;
    setActive(i < 0 ? null : i);
  };

  // clicou no pino: rola a lista até o cartão
  useEffect(() => {
    if (active !== null && fromMap.current) cards.current[active]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [active]);

  const list = (kind: Unit["kind"]) => units.map((u, i) => ({ u, i })).filter(({ u }) => u.kind === kind);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="order-2 lg:order-1">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-white px-5 py-3.5 text-sm">
          <span className="font-bold">{own} unidades · {support} pontos de apoio</span>
          <button type="button" onClick={() => select(-1)} className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 font-extrabold text-brand-deep hover:underline">
            <Scan className="size-4" aria-hidden /> Ver todas
          </button>
        </div>

        <ul className="mt-4 space-y-4">
          {list("unidade").map(({ u, i }) => (
            <UnitCard key={`${u.code}-${i}`} unit={u} active={active === i} onSelect={() => select(active === i ? -1 : i)} cardRef={(el) => { cards.current[i] = el; }} />
          ))}
        </ul>

        {support > 0 && (
          <>
            <p className="eyebrow mt-10 text-brand-deep">Pontos de apoio</p>
            <ul className="mt-4 space-y-4">
              {list("apoio").map(({ u, i }) => (
                <UnitCard key={`${u.code}-${i}`} unit={u} active={active === i} onSelect={() => select(active === i ? -1 : i)} cardRef={(el) => { cards.current[i] = el; }} />
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="order-1 lg:order-2">
        <div className="lg:sticky lg:top-28">
          <UnitsMap units={units} active={active} onSelect={(i) => select(i, true)} className="h-[26rem] sm:h-[32rem] lg:h-[calc(100svh-9rem)]" />
          <p className="mt-3 text-center text-xs text-ink/50">Clique em um pino ou em uma unidade da lista. Para aproximar com a roda do mouse, clique no mapa antes.</p>
        </div>
      </div>
    </div>
  );
}
