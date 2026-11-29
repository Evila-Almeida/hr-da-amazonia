"use client";

import { Building2, MapPin, Search } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

/** Lista de municípios do IBGE ("Cidade - UF"), baixada só quando alguém abre um campo de cidade. */
let municipios: Promise<string[]> | null = null;
const loadMunicipios = () =>
  (municipios ??= fetch("/municipios.json").then((r) => (r.ok ? r.json() : [])).catch(() => {
    municipios = null;
    return [];
  }));

/** Sem acento, minúsculo e sem pontuação: "Codó – MA" e "codo ma" ficam iguais. */
const normalize = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const MAX = 8;

type Props = {
  label: string;
  name: string;
  defaultValue?: string;
  error?: string;
  required?: boolean;
  maxLength?: number;
  /** Cidades onde a empresa tem unidade: aparecem primeiro. */
  units?: string[];
};

/**
 * Campo de cidade com pesquisa: digite parte do nome (com ou sem acento) e escolha na lista.
 * Continua aceitando texto livre, para informar um terminal ou porto ("Porto Chibatão, Manaus - AM").
 */
export function CityField({ label, name, defaultValue = "", error, required, maxLength = 120, units = [] }: Props) {
  const id = useId();
  const listId = `${id}-list`;
  const wrap = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [all, setAll] = useState<string[]>([]);

  useEffect(() => {
    const close = (event: PointerEvent) => !wrap.current?.contains(event.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const options = useMemo(() => {
    const unitKeys = new Set(units.map(normalize));
    const query = normalize(value);
    const unitOptions = units.map((city) => ({ city, unit: true }));
    if (!query) return unitOptions;
    const words = query.split(" ");
    const matches = (city: string) => {
      const key = normalize(city);
      return words.every((w) => key.includes(w)) ? (key.startsWith(query) ? 0 : key.split(" ").some((part) => part.startsWith(words[0])) ? 1 : 2) : -1;
    };
    const ranked = [...unitOptions, ...all.filter((c) => !unitKeys.has(normalize(c))).map((city) => ({ city, unit: false }))]
      .map((o) => ({ ...o, rank: matches(o.city) }))
      .filter((o) => o.rank >= 0)
      .sort((a, b) => a.rank - b.rank || Number(b.unit) - Number(a.unit));
    return ranked.slice(0, MAX);
  }, [value, all, units]);

  const show = open && options.length > 0;

  const openList = () => {
    setOpen(true);
    if (all.length === 0) void loadMunicipios().then(setAll);
  };

  const choose = (city: string) => {
    setValue(city);
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!show) return openList();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + options.length) % options.length);
    } else if (event.key === "Enter" && show && active >= 0) {
      event.preventDefault();
      choose(options[active].city);
    } else if (event.key === "Escape" && show) {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div ref={wrap} className="relative">
      <div className="relative">
        <input
          id={id} name={name} value={value} required={required} maxLength={maxLength} autoComplete="off"
          role="combobox" aria-expanded={show} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={show && active >= 0 ? `${id}-${active}` : undefined}
          aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => { setValue(e.target.value); setActive(-1); openList(); }}
          onFocus={openList}
          onKeyDown={onKeyDown}
          className={`field peer !pr-11 ${error ? "!border-red-500" : ""}`}
        />
        <label htmlFor={id} className="field-label">{label}</label>
        <Search aria-hidden className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink/40" />
      </div>
      {show && (
        <ul id={listId} role="listbox" aria-label={label} className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-72 overflow-y-auto rounded-2xl border border-ink/10 bg-white p-1.5 shadow-xl shadow-night/10">
          {!normalize(value) && <li role="presentation" className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-ink/50">Nossas unidades</li>}
          {options.map((o, i) => (
            <li
              key={o.city} id={`${id}-${i}`} role="option" aria-selected={i === active}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(o.city)}
              onPointerEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] ${i === active ? "bg-leaf/25" : ""}`}
            >
              {o.unit ? <Building2 className="size-4 shrink-0 text-brand" aria-hidden /> : <MapPin className="size-4 shrink-0 text-ink/40" aria-hidden />}
              <span className="min-w-0 flex-1 truncate">{o.city}</span>
              {o.unit && <span className="text-xs font-bold text-brand-deep">Unidade HR</span>}
            </li>
          ))}
        </ul>
      )}
      {error && <p id={`${id}-error`} className="pl-2 pt-1.5 text-sm font-bold text-red-600">{error}</p>}
    </div>
  );
}
