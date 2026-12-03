"use client";

import { motion } from "motion/react";
import { useState } from "react";
import type { Unit } from "@/lib/network";
import { UnitsMap } from "./units-map";

/** Versão compacta para a página inicial: mapa com todos os pinos e atalhos por cidade. */
export function NetworkMap({ units }: { units: Unit[] }) {
  const [active, setActive] = useState<number | null>(null);
  const unit = active === null ? null : units[active];

  return (
    <div>
      <UnitsMap units={units} active={active} onSelect={(i) => setActive(i < 0 ? null : i)} className="aspect-[4/3] border-white/15 shadow-black/30" />

      <div className="mt-5 flex flex-wrap justify-center gap-2" role="group" aria-label="Escolha a unidade no mapa">
        {units.map((u, i) => (
          <button
            key={`${u.code}-${i}`} type="button" onClick={() => setActive(active === i ? null : i)} aria-pressed={active === i}
            className={`relative cursor-pointer rounded-full border px-4 py-2 text-sm font-bold text-white ${u.kind === "apoio" ? "border-dashed border-white/25" : "border-white/15"}`}
          >
            {active === i && <motion.span layoutId="map-pill" className="absolute inset-0 rounded-full bg-brand" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
            <span className="relative">{u.city}</span>
          </button>
        ))}
      </div>

      <p className="mt-4 min-h-10 text-center text-sm text-white/75" aria-live="polite">
        {unit ? (
          <><strong className="text-leaf">{unit.title}</strong>{unit.address && <><br />{unit.address}{unit.cep && ` · CEP ${unit.cep}`}</>}</>
        ) : (
          <>Unidades próprias em verde · pontos de apoio em preto</>
        )}
      </p>
    </div>
  );
}
