"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight, ArrowUpRight, Boxes, Check, PackageCheck, Route, Ship, Truck, Warehouse, type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import type { Detail } from "@/lib/content";
import { useReduced } from "./use-reduced";

const EASE = [0.22, 1, 0.36, 1] as const;

type Spec = { label: string; value: string };
type Tech = { Icon: LucideIcon; code: string; tagline: string; specs: Spec[]; features: string[] };

/* Ficha técnica de cada serviço (pelo slug). Os textos longos continuam em lib/content.ts. */
const TECH: Record<string, Tech> = {
  "armazenagem-de-mercadorias": {
    Icon: Warehouse, code: "ARM", tagline: "Armazenagem de mercadorias com estoque posicionado próximo ao ponto de consumo e integrado à rede de transporte.",
    specs: [
      { label: "Centro de distribuição", value: "≈ 10.000 m² em Manaus" },
      { label: "Capacidade", value: "5.000+ posições-pallet" },
      { label: "Prazo de guarda", value: "Curto, médio e longo prazo" },
      { label: "Segurança", value: "Monitoramento eletrônico" },
    ],
    features: ["Armazenagem verticalizada em porta-pallets", "Docas para carga e descarga", "Integração com as unidades da rede", "Vigilância noturna e segurança eletrônica"],
  },
  cabotagem: {
    Icon: Ship, code: "CAB", tagline: "Navegação costeira de contêineres entre portos nacionais, com coleta e entrega porta a porta.",
    specs: [
      { label: "Modal principal", value: "Aquaviário (cabotagem)" },
      { label: "Unidade de carga", value: "Contêiner" },
      { label: "Pontas", value: "Coleta e entrega rodoviária" },
      { label: "Escopo", value: "Porta a porta" },
    ],
    features: ["Menor custo unitário por tonelada", "Menor índice de avarias e sinistros", "Menor consumo de combustível e emissões", "Redução da exposição a riscos rodoviários"],
  },
  "cargas-fracionadas": {
    Icon: Boxes, code: "LTL", tagline: "Consolidação de cargas de múltiplos embarcadores em um mesmo veículo, com rateio do frete.",
    specs: [
      { label: "Modalidade", value: "LTL (carga fracionada)" },
      { label: "Eixo principal", value: "Sudeste → Norte" },
      { label: "Perfil de carga", value: "Volumes abaixo da lotação" },
      { label: "Frete", value: "Compartilhado" },
    ],
    features: ["Consolidação em centros de distribuição", "Custo proporcional ao volume embarcado", "Abastecimento contínuo da Região Norte", "Redespacho para outras localidades"],
  },
  "cargas-fechadas": {
    Icon: Truck, code: "FTL", tagline: "Veículo ou contêiner dedicado, com lotação completa e exclusiva para um único embarcador.",
    specs: [
      { label: "Modalidade", value: "FTL (lotação)" },
      { label: "Equipamentos", value: "Baú, aberta, sider, rodotrem" },
      { label: "Frota", value: "300+ veículos" },
      { label: "Exclusividade", value: "Um embarcador por viagem" },
    ],
    features: ["Carregamento direto, sem transbordo", "Menor manuseio e risco de avaria", "Transporte em contêiner ou carreta", "Gerenciamento de risco em toda a rota"],
  },
  "transporte-multimodal": {
    Icon: Route, code: "OTM", tagline: "Integração dos modais rodoviário, fluvial e marítimo sob uma única gestão, da origem ao destino.",
    specs: [
      { label: "Modais", value: "Rodoviário · fluvial · marítimo" },
      { label: "Experiência", value: "20+ anos em rodo-fluvial" },
      { label: "Frota fluvial", value: "Balsas próprias" },
      { label: "Gestão", value: "Contrato e responsável únicos" },
    ],
    features: ["Coleta, armazenagem e distribuição", "Transbordo entre modais controlado", "Transporte interestadual e intermunicipal", "Redespacho para todo o Brasil"],
  },
};

const FALLBACK: Tech = { Icon: PackageCheck, code: "HR", tagline: "", specs: [], features: [] };

export function ServicesExplorer({ services }: { services: Detail[] }) {
  const reduce = useReduced();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const item = services[active];
  const tech = TECH[item.slug] ?? FALLBACK;

  // setas do teclado navegam entre os serviços (padrão de abas)
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (active + step + services.length) % services.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
      <div role="tablist" aria-label="Serviços" aria-orientation="vertical" onKeyDown={onKey} className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
        {services.map((s, i) => {
          const t = TECH[s.slug] ?? FALLBACK;
          const on = i === active;
          return (
            <button
              key={s.slug} ref={(el) => { tabs.current[i] = el; }} role="tab" id={`tab-${s.slug}`} aria-selected={on} aria-controls="servico-painel" tabIndex={on ? 0 : -1}
              onClick={() => setActive(i)}
              className={`group relative flex min-w-64 shrink-0 cursor-pointer items-center gap-4 overflow-hidden rounded-2xl border p-4 text-left transition-colors duration-300 lg:min-w-0 ${on ? "border-night bg-night text-white" : "border-ink/10 bg-white hover:border-brand/40"}`}
            >
              <span className={`grid size-12 shrink-0 place-items-center rounded-xl transition duration-500 ${on ? "bg-leaf text-night" : "bg-paper text-brand-deep group-hover:-rotate-6 group-hover:scale-110"}`}>
                <t.Icon className="size-6" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block text-[11px] font-extrabold uppercase tracking-widest ${on ? "text-leaf" : "text-ink/45"}`}>{String(i + 1).padStart(2, "0")} · {t.code}</span>
                <span className="block font-display text-lg font-extrabold leading-tight">{s.title}</span>
              </span>
              <ArrowRight className={`size-5 shrink-0 transition duration-300 ${on ? "translate-x-0 text-leaf opacity-100" : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"}`} aria-hidden />
              {on && !reduce && (
                <motion.span key={`bar-${active}`} aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-leaf" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, ease: EASE }} />
              )}
            </button>
          );
        })}
      </div>

      <div id="servico-painel" role="tabpanel" aria-labelledby={`tab-${item.slug}`} className="relative min-h-[36rem] overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-night/5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={item.slug} initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -16 }} transition={{ duration: 0.45, ease: EASE }}>
            <div className="group relative h-56 overflow-hidden sm:h-64">
              <Image src={item.image} alt="" fill sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover transition duration-[1.4s] group-hover:scale-105" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white sm:p-8">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-leaf">{tech.code}</p>
                  <h2 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">{item.title}</h2>
                </div>
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-leaf text-night"><tech.Icon className="size-7" aria-hidden /></span>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              {tech.tagline && <p className="font-display text-xl font-semibold leading-snug">{tech.tagline}</p>}

              {tech.specs.length > 0 && (
                <dl className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10 sm:grid-cols-2">
                  {tech.specs.map((s, i) => (
                    <motion.div key={s.label} className="bg-paper/60 px-5 py-4" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06, duration: 0.4, ease: EASE }}>
                      <dt className="text-[11px] font-extrabold uppercase tracking-widest text-ink/50">{s.label}</dt>
                      <dd className="mt-1 font-display text-lg font-extrabold">{s.value}</dd>
                    </motion.div>
                  ))}
                </dl>
              )}

              {tech.features.length > 0 && (
                <ul className="mt-6 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                  {tech.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm font-semibold text-ink/80">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand text-white"><Check className="size-3" strokeWidth={3} aria-hidden /></span>
                      {f}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-8 flex flex-wrap gap-3 border-t border-ink/10 pt-6">
                <Link href={`/servico/${item.slug}`} className="group inline-flex items-center gap-2 rounded-full bg-night px-5 py-3 text-sm font-extrabold text-white transition hover:bg-brand">
                  Ver detalhes do serviço <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" aria-hidden />
                </Link>
                <Link href="/cotacao-online" className="inline-flex items-center gap-2 rounded-full border-2 border-brand px-5 py-2.5 text-sm font-extrabold text-brand-deep transition hover:bg-brand hover:text-white">
                  Solicitar cotação
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
