"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { startTransition, useActionState, useId, useState, type FormEvent } from "react";
import { aboutLabels, textLimits, type SiteStat, type SiteTexts } from "@hr/shared";
import { saveTexts } from "@/lib/auth/content-actions";
import type { FormState } from "@/lib/auth/shared";
import { Notice, TextField } from "../auth/fields";

const empty: FormState = {};
const card = "panel space-y-4 bg-white p-5 sm:p-6";

function Area({ label, value, onChange, error, max, rows = 3 }: { label: string; value: string; onChange: (v: string) => void; error?: string; max: number; rows?: number }) {
  const id = useId();
  return (
    <div>
      <div className="relative">
        <textarea id={id} value={value} rows={rows} maxLength={max} onChange={(e) => onChange(e.target.value)} className={`field peer resize-y ${error ? "!border-red-500" : ""}`} aria-invalid={error ? true : undefined} />
        <label htmlFor={id} className="field-label">{label}</label>
      </div>
      <p className="flex justify-between gap-3 px-2 pt-1 text-xs">
        <span className="font-bold text-red-600">{error}</span>
        <span className="tabular-nums text-ink/45">{value.length}/{max}</span>
      </p>
    </div>
  );
}

/** Lista de palavras curtas (valores e cidades): incluir, trocar e tirar. */
function WordList({ items, onChange, label, max, errors, path }: { items: string[]; onChange: (v: string[]) => void; label: string; max: number; errors: Record<string, string>; path: string }) {
  return (
    <div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2">
            <TextField label={`${label} ${i + 1}`} value={item} maxLength={40} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} error={errors[`${path}.${i}`]} className="flex-1" />
            <button type="button" disabled={items.length <= 1} onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label={`Remover ${label.toLowerCase()} ${i + 1}`} className="mt-3 grid size-9 shrink-0 cursor-pointer place-items-center border border-red-300 text-red-700 hover:bg-red-600 hover:text-white disabled:cursor-default disabled:opacity-30"><Trash2 className="size-4" /></button>
          </li>
        ))}
      </ul>
      {errors[path] && <p className="pt-2 text-sm font-bold text-red-600">{errors[path]}</p>}
      {items.length < max && <button type="button" onClick={() => onChange([...items, ""])} className="mt-3 inline-flex cursor-pointer items-center gap-2 border border-ink/20 px-4 py-2.5 text-sm font-extrabold hover:bg-paper"><Plus className="size-4" aria-hidden /> Adicionar</button>}
    </div>
  );
}

export function TextsEditor({ initial, version }: { initial: SiteTexts; version: string | null }) {
  const [data, setData] = useState(initial);
  const [state, action, pending] = useActionState(saveTexts, empty);
  const [dirty, setDirty] = useState(false);
  const [sent, setSent] = useState(0);
  // depois de mexer no tamanho de uma lista, os erros antigos apontariam para a linha errada
  const [staleErrors, setStaleErrors] = useState(0);

  if ((state.stamp ?? 0) !== sent) {
    setSent(state.stamp ?? 0);
    if (state.success) setDirty(false);
  }
  const errors: Record<string, string> = staleErrors && staleErrors === (state.stamp ?? 0) ? {} : state.fields ?? {};

  const change = (patch: Partial<SiteTexts>) => {
    setData((d) => ({ ...d, ...patch }));
    setDirty(true);
  };
  const changeList = (patch: Partial<SiteTexts>, previous: number, next: number) => {
    change(patch);
    if (previous !== next) setStaleErrors(state.stamp ?? 0);
  };
  const stat = (index: number, patch: Partial<SiteStat>) => change({ stats: data.stats.map((s, i) => (i === index ? { ...s, ...patch } : s)) });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData();
    form.set("data", JSON.stringify(data));
    form.set("version", version ?? "");
    setStaleErrors(0);
    startTransition(() => action(form));
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className={card}>
        <h2 className="display text-2xl">Missão, Visão e Valores</h2>
        <Area label="Missão" value={data.mission} max={400} onChange={(mission) => change({ mission })} error={errors.mission} />
        <Area label="Visão" value={data.vision} max={400} onChange={(vision) => change({ vision })} error={errors.vision} />
        <p className="text-sm font-bold">Valores (até {textLimits.values})</p>
        <WordList label="Valor" path="values" items={data.values} max={textLimits.values} errors={errors} onChange={(values) => changeList({ values }, data.values.length, values.length)} />
      </section>

      <section className={card}>
        <h2 className="display text-2xl">Textos de apresentação</h2>
        {data.about.map((paragraph, i) => (
          <Area key={i} label={aboutLabels[i]} value={paragraph} max={700} rows={4} onChange={(v) => change({ about: data.about.map((p, j) => (j === i ? v : p)) })} error={errors[`about.${i}`]} />
        ))}
      </section>

      <section className={card}>
        <h2 className="display text-2xl">Números da empresa</h2>
        <ul className="divide-y divide-ink/10">
          {data.stats.map((s, i) => (
            <li key={i} className="grid items-start gap-3 py-3 sm:grid-cols-[5rem_9rem_6rem_minmax(0,1fr)]">
              <TextField label="Antes" value={s.prefix} maxLength={4} onChange={(e) => stat(i, { prefix: e.target.value })} />
              <TextField label="Número" inputMode="numeric" value={String(s.value)} onChange={(e) => stat(i, { value: Number(e.target.value.replace(/\D/g, "").slice(0, 9)) })} error={errors[`stats.${i}.value`]} />
              <TextField label="Depois" value={s.suffix} maxLength={8} onChange={(e) => stat(i, { suffix: e.target.value })} />
              <TextField label="O que o número significa" value={s.label} maxLength={60} onChange={(e) => stat(i, { label: e.target.value })} error={errors[`stats.${i}.label`]} />
              <label className="flex cursor-pointer items-center gap-2 text-sm sm:col-span-4">
                <input type="checkbox" checked={s.plain} onChange={(e) => stat(i, { plain: e.target.checked })} className="size-4 accent-brand" />
                É um ano: mostrar sem ponto e sem contagem
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className={card}>
        <h2 className="display text-2xl">Cidades da faixa em movimento</h2>
        <WordList label="Cidade" path="cities" items={data.cities} max={textLimits.cities} errors={errors} onChange={(cities) => changeList({ cities }, data.cities.length, cities.length)} />
      </section>

      <section className={card}>
        <h2 className="display text-2xl">Frase em destaque</h2>
        <Area label="Frase" value={data.quote.text} max={300} onChange={(text) => change({ quote: { ...data.quote, text } })} error={errors["quote.text"]} />
        <TextField label="Autor" value={data.quote.author} maxLength={80} onChange={(e) => change({ quote: { ...data.quote, author: e.target.value } })} error={errors["quote.author"]} />
      </section>

      <div className="sticky bottom-3 z-30 space-y-3 border border-ink/10 bg-white p-4 shadow-xl">
        <Notice error={state.error} success={state.success} stamp={state.stamp} />
        <div className="flex flex-wrap items-center gap-4">
          <button disabled={pending || !dirty} className="inline-flex cursor-pointer items-center gap-2 bg-brand px-6 py-3 font-extrabold text-white transition hover:bg-night disabled:cursor-default disabled:opacity-50">
            <Save className="size-4" aria-hidden /> {pending ? "Salvando..." : "Publicar no site"}
          </button>
          <span className="text-sm font-semibold text-ink/60">{dirty ? "Há alterações não salvas." : "Nada para salvar."}</span>
        </div>
      </div>
    </form>
  );
}
