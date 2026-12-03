"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUp, Building2, ChevronDown, ExternalLink, Eye, EyeOff, ImagePlus, Plus, Save, Trash2, X } from "lucide-react";
import Link from "next/link";
import { startTransition, useActionState, useId, useState, type FormEvent } from "react";
import { partnerLimits, type MediaItem, type Partner, type SitePartners } from "@hr/shared";
import { savePartners } from "@/lib/auth/content-actions";
import type { FormState } from "@/lib/auth/shared";
import { Notice, TextField } from "../auth/fields";
import { useConfirmAction } from "../confirm";

const empty: FormState = {};
const card = "panel space-y-4 bg-white p-5 sm:p-6";
const src = (id: string) => `/portal/midia/${id}`;
const newId = () => `parceiro-${Math.random().toString(36).slice(2, 8)}`;
const blank = (): Partner => ({ id: newId(), name: "", tagline: "", text: "", website: "", logoId: "", imageIds: [] });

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

/** Grade do acervo para escolher uma imagem. */
function MediaGrid({ media, selected, onPick }: { media: MediaItem[]; selected: string[]; onPick: (id: string) => void }) {
  return (
    <motion.ul className="mt-3 grid max-h-72 grid-cols-3 gap-2 overflow-y-auto rounded-sm bg-paper p-2 sm:grid-cols-5" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
      {media.length === 0 && <li className="col-span-full p-4 text-center text-sm text-ink/55">Nenhuma imagem no acervo. <Link href="/portal/conteudo/imagens" className="font-bold text-brand-deep underline">Envie em Imagens</Link>.</li>}
      {media.map((m) => (
        <li key={m.id}>
          <button type="button" onClick={() => onPick(m.id)} aria-label={`Usar ${m.alt || m.filename}`} className={`block w-full cursor-pointer overflow-hidden rounded-sm bg-white ${selected.includes(m.id) ? "ring-4 ring-brand" : "hover:opacity-80"}`}>
            <img src={src(m.id)} alt="" loading="lazy" className="aspect-video w-full object-contain" /> {/* eslint-disable-line @next/next/no-img-element */}
          </button>
        </li>
      ))}
    </motion.ul>
  );
}

function LogoField({ value, media, onChange, error }: { value: string; media: MediaItem[]; onChange: (id: string) => void; error?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink/55">Logo</p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="grid h-20 w-32 place-items-center overflow-hidden rounded-sm border border-ink/10 bg-white p-2">
          {value ? <img src={src(value)} alt="" className="max-h-full w-auto object-contain" /> /* eslint-disable-line @next/next/no-img-element */ : <Building2 className="size-8 text-ink/30" aria-hidden />}
        </div>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="cursor-pointer rounded-sm border border-ink/20 px-4 py-2 text-sm font-extrabold hover:bg-night hover:text-white">{value ? "Trocar logo" : "Escolher logo"}</button>
        {value && <button type="button" onClick={() => onChange("")} className="cursor-pointer text-sm font-bold text-red-700 underline">Sem logo</button>}
      </div>
      <AnimatePresence>{open && <MediaGrid media={media} selected={value ? [value] : []} onPick={(id) => { onChange(id); setOpen(false); }} />}</AnimatePresence>
      <p className="mt-2 text-xs text-ink/55">Prefira PNG com fundo transparente.</p>
      {error && <p className="pl-2 pt-1.5 text-sm font-bold text-red-600">{error}</p>}
    </div>
  );
}

function PhotosField({ value, media, onChange, error }: { value: string[]; media: MediaItem[]; onChange: (ids: string[]) => void; error?: string }) {
  const [open, setOpen] = useState(false);
  const full = value.length >= partnerLimits.images;
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : full ? value : [...value, id]);
  const move = (i: number, step: number) => {
    const next = [...value];
    [next[i], next[i + step]] = [next[i + step], next[i]];
    onChange(next);
  };
  return (
    <div>
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink/55">Fotos ({value.length}/{partnerLimits.images}) · a primeira aparece maior</p>
      <ul className="flex flex-wrap gap-2">
        {value.map((id, i) => (
          <li key={id} className="group relative h-20 w-28 overflow-hidden rounded-sm bg-paper">
            <img src={src(id)} alt="" className="size-full object-cover" /> {/* eslint-disable-line @next/next/no-img-element */}
            <span className="absolute inset-x-0 bottom-0 flex justify-between bg-night/70 p-1 opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Mover foto ${i + 1} para antes`} className="grid size-6 cursor-pointer place-items-center text-white disabled:opacity-30"><ArrowUp className="size-3.5 -rotate-90" /></button>
              <button type="button" onClick={() => toggle(id)} aria-label={`Tirar foto ${i + 1}`} className="grid size-6 cursor-pointer place-items-center text-red-300"><X className="size-4" /></button>
              <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label={`Mover foto ${i + 1} para depois`} className="grid size-6 cursor-pointer place-items-center text-white disabled:opacity-30"><ArrowDown className="size-3.5 -rotate-90" /></button>
            </span>
          </li>
        ))}
        {!full && (
          <li>
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="grid h-20 w-28 cursor-pointer place-items-center rounded-sm border-2 border-dashed border-ink/20 text-ink/50 hover:border-brand hover:text-brand">
              <span className="flex flex-col items-center gap-1 text-xs font-bold"><ImagePlus className="size-6" aria-hidden /> Adicionar</span>
            </button>
          </li>
        )}
      </ul>
      <AnimatePresence>{open && <MediaGrid media={media} selected={value} onPick={toggle} />}</AnimatePresence>
      {error && <p className="pl-2 pt-1.5 text-sm font-bold text-red-600">{error}</p>}
    </div>
  );
}

export function PartnersEditor({ initial, version, media }: { initial: SitePartners; version: string | null; media: MediaItem[] }) {
  const [data, setData] = useState(initial);
  const [open, setOpen] = useState<string | null>(initial.partners[0]?.id ?? null);
  const [state, action, pending] = useActionState(savePartners, empty);
  const [dirty, setDirty] = useState(false);
  const [sent, setSent] = useState(0);
  const [staleErrors, setStaleErrors] = useState(0);
  const confirmAction = useConfirmAction();

  if ((state.stamp ?? 0) !== sent) {
    setSent(state.stamp ?? 0);
    if (state.success) setDirty(false);
  }
  const errors: Record<string, string> = staleErrors && staleErrors === (state.stamp ?? 0) ? {} : state.fields ?? {};

  const change = (patch: Partial<SitePartners>) => {
    setData((d) => ({ ...d, ...patch }));
    setDirty(true);
  };
  const changeList = (partners: Partner[]) => {
    if (partners.length !== data.partners.length || partners.some((p, i) => p.id !== data.partners[i]?.id)) setStaleErrors(state.stamp ?? 0);
    change({ partners });
  };
  const edit = (i: number, patch: Partial<Partner>) => change({ partners: data.partners.map((p, j) => (j === i ? { ...p, ...patch } : p)) });
  const move = (i: number, step: number) => {
    const next = [...data.partners];
    [next[i], next[i + step]] = [next[i + step], next[i]];
    changeList(next);
  };
  const add = () => {
    const p = blank();
    changeList([...data.partners, p]);
    setOpen(p.id);
  };
  const remove = (i: number) => {
    const name = data.partners[i].name || `Empresa ${i + 1}`;
    return confirmAction(
      { title: "Remover empresa?", message: `“${name}” sai da página quando você salvar. As imagens continuam no acervo.`, action: "Remover" },
      () => changeList(data.partners.filter((_, j) => j !== i)),
    );
  };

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
      <section className={`${card} ${data.visible ? "ring-2 ring-brand/40" : ""}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className={`grid size-12 place-items-center rounded-sm ${data.visible ? "bg-brand text-white" : "bg-ink/10 text-ink/60"}`}>
              {data.visible ? <Eye className="size-6" aria-hidden /> : <EyeOff className="size-6" aria-hidden />}
            </span>
            <div>
              <h2 className="display text-2xl">{data.visible ? "Página visível no site" : "Página oculta"}</h2>
              <p className="text-sm text-ink/60">{data.visible ? "Aparece no menu Institucional e pode ser encontrada no Google." : "Fora do menu e do site. Só você vê, pela prévia."}</p>
            </div>
          </div>
          <label className="relative inline-flex cursor-pointer items-center gap-3 font-bold">
            <input type="checkbox" role="switch" checked={data.visible} onChange={(e) => change({ visible: e.target.checked })} className="peer sr-only" />
            <span aria-hidden className="h-8 w-14 rounded-full bg-ink/20 transition peer-checked:bg-brand peer-focus-visible:ring-4 peer-focus-visible:ring-leaf" />
            <span aria-hidden className="absolute left-1 top-1 size-6 rounded-full bg-white shadow transition peer-checked:translate-x-6" />
            {data.visible ? "Visível" : "Oculta"}
          </label>
        </div>
        {errors.partners && <p className="text-sm font-bold text-red-600">{errors.partners}</p>}
        <p className="text-xs text-ink/55">A mudança só vale depois de clicar em <strong>Salvar</strong>.</p>
      </section>

      <section className={card}>
        <h2 className="display text-2xl">Topo da página</h2>
        <TextField label="Título" value={data.title} maxLength={partnerLimits.title} onChange={(e) => change({ title: e.target.value })} error={errors.title} />
        <Area label="Texto de abertura" value={data.intro} max={partnerLimits.intro} onChange={(intro) => change({ intro })} error={errors.intro} />
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="display text-2xl">Empresas ({data.partners.length}/{partnerLimits.partners})</h2>
          {data.partners.length < partnerLimits.partners && (
            <button type="button" onClick={add} className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-brand px-5 py-3 font-extrabold text-white transition hover:bg-night">
              <Plus className="size-5" aria-hidden /> Adicionar empresa
            </button>
          )}
        </div>
        {data.partners.length === 0 && <p className="panel bg-white p-6 text-ink/55">Nenhuma empresa ainda. Clique em “Adicionar empresa”.</p>}
        <ul className="space-y-3">
          {data.partners.map((p, i) => {
            const expanded = open === p.id;
            const e = (key: string) => errors[`partners.${i}.${key}`];
            const hasError = Object.keys(errors).some((k) => k.startsWith(`partners.${i}.`));
            return (
              <motion.li key={p.id} layout className={`panel bg-white ${hasError ? "ring-2 ring-red-400" : ""}`}>
                <div className="flex flex-wrap items-center gap-3 p-4">
                  <div className="grid h-14 w-20 shrink-0 place-items-center overflow-hidden rounded-sm border border-ink/10 bg-white p-1">
                    {p.logoId ? <img src={src(p.logoId)} alt="" className="max-h-full w-auto object-contain" /> /* eslint-disable-line @next/next/no-img-element */ : <Building2 className="size-6 text-ink/30" aria-hidden />}
                  </div>
                  <button type="button" onClick={() => setOpen(expanded ? null : p.id)} aria-expanded={expanded} className="min-w-40 flex-1 cursor-pointer text-left">
                    <span className="block font-bold">{p.name || `Empresa ${i + 1}`}</span>
                    <span className="block text-sm text-ink/55">{p.tagline || "Sem frase"} · {p.imageIds.length} foto{p.imageIds.length === 1 ? "" : "s"}</span>
                  </button>
                  <div className="flex gap-2">
                    <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Subir ${p.name || `empresa ${i + 1}`}`} className="grid size-10 cursor-pointer place-items-center rounded-sm border border-ink/15 hover:bg-night hover:text-white disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-current"><ArrowUp className="size-4" /></button>
                    <button type="button" disabled={i === data.partners.length - 1} onClick={() => move(i, 1)} aria-label={`Descer ${p.name || `empresa ${i + 1}`}`} className="grid size-10 cursor-pointer place-items-center rounded-sm border border-ink/15 hover:bg-night hover:text-white disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-current"><ArrowDown className="size-4" /></button>
                    <button type="button" onClick={() => setOpen(expanded ? null : p.id)} aria-label={expanded ? "Fechar" : "Editar"} className="grid size-10 cursor-pointer place-items-center rounded-sm border border-ink/15 hover:bg-night hover:text-white"><ChevronDown className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`} /></button>
                    <button type="button" onClick={remove(i)} aria-label={`Remover ${p.name || `empresa ${i + 1}`}`} className="grid size-10 cursor-pointer place-items-center rounded-sm border border-ink/15 text-red-700 hover:bg-red-600 hover:text-white"><Trash2 className="size-4" /></button>
                  </div>
                </div>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                      <div className="space-y-4 border-t border-ink/10 p-4 sm:p-5">
                        <LogoField value={p.logoId} media={media} onChange={(logoId) => edit(i, { logoId })} error={e("logoId")} />
                        <div className="grid gap-4 sm:grid-cols-2">
                          <TextField label="Nome da empresa" value={p.name} maxLength={partnerLimits.name} onChange={(ev) => edit(i, { name: ev.target.value })} error={e("name")} />
                          <TextField label="Frase curta (opcional)" value={p.tagline} maxLength={partnerLimits.tagline} onChange={(ev) => edit(i, { tagline: ev.target.value })} error={e("tagline")} />
                        </div>
                        <Area label="Texto sobre a empresa (deixe uma linha em branco para separar parágrafos)" rows={5} value={p.text} max={partnerLimits.text} onChange={(text) => edit(i, { text })} error={e("text")} />
                        <TextField label="Site da empresa (opcional, https://...)" type="url" value={p.website} maxLength={partnerLimits.website} onChange={(ev) => edit(i, { website: ev.target.value })} error={e("website")} />
                        <PhotosField value={p.imageIds} media={media} onChange={(imageIds) => edit(i, { imageIds })} error={e("imageIds")} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ul>
        <p className="text-xs text-ink/55">Logos e fotos vêm do acervo. Para usar uma imagem nova, <Link href="/portal/conteudo/imagens" className="font-bold text-brand-deep underline">envie em Imagens</Link> antes.</p>
      </section>

      <div className="sticky bottom-3 z-30 space-y-3 border border-ink/10 bg-white p-4 shadow-xl">
        <Notice error={state.error} success={state.success} stamp={state.stamp} />
        <div className="flex flex-wrap items-center gap-4">
          <button disabled={pending || !dirty} className="inline-flex cursor-pointer items-center gap-2 bg-brand px-6 py-3 font-extrabold text-white transition hover:bg-night disabled:cursor-default disabled:opacity-50">
            <Save className="size-4" aria-hidden /> {pending ? "Salvando..." : "Salvar"}
          </button>
          <a href="/empresas-parceiras?previa=1" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-ink/20 px-5 py-3 font-extrabold hover:bg-paper">
            <ExternalLink className="size-4" aria-hidden /> Ver prévia
          </a>
          <span className="text-sm font-semibold text-ink/60">{dirty ? "Há alterações não salvas (a prévia mostra o que já foi salvo)." : "Tudo salvo."}</span>
        </div>
      </div>
    </form>
  );
}
