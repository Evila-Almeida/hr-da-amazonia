import { ArrowRight, ArrowUpRight, CheckCircle2, MapPin, MessageCircle, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Detail } from "@/lib/content";
import { techFor } from "@/lib/service-details";
import { Reveal, SplitText } from "./motion";
import { PageHero } from "./page-hero";

function CheckList({ title, items, delay = 0 }: { title: string; items: string[]; delay?: number }) {
  if (!items.length) return null;
  return (
    <Reveal delay={delay}>
      <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-deep">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((t) => (
          <li key={t} className="flex items-start gap-3 text-ink/80">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

/** Página de um serviço: foto com legenda, ficha técnica, capacidades, diferenciais, cobertura e etapas. */
export function ServicePage({ item, siblings }: { item: Detail; siblings: Detail[] }) {
  const tech = techFor(item.slug);
  const index = siblings.findIndex((s) => s.slug === item.slug);
  const next = siblings[(index + 1) % siblings.length];
  const others = siblings.filter((s) => s.slug !== item.slug);

  return (
    <>
      <PageHero title={item.title} eyebrow="Serviços" image={item.image} intro={item.short} />

      <section className="wrap py-20 sm:py-24">
        <div className="grid rounded-[2rem] bg-white shadow-xl shadow-night/5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* foto com legenda: altura fixa, acompanha a rolagem enquanto a ficha é lida */}
          <div className="lg:p-4 lg:pr-0">
            <div className="relative h-80 overflow-hidden rounded-t-[2rem] sm:h-96 lg:sticky lg:top-28 lg:h-[min(36rem,calc(100svh-9rem))] lg:rounded-[1.5rem]">
              <Image src={item.image} alt={item.title} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" priority />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-leaf text-night"><tech.Icon className="size-7" aria-hidden /></span>
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-leaf">{tech.code} · {item.title}</p>
                {tech.caption && <p className="mt-2 font-display text-xl font-extrabold leading-snug sm:text-2xl">{tech.caption}</p>}
              </div>
            </div>
          </div>

          {/* ficha técnica */}
          <div className="p-6 sm:p-10">
            <h2 className="display text-3xl sm:text-4xl">{item.title}</h2>
            {tech.tagline && <p className="mt-3 font-display text-xl font-semibold leading-snug text-brand-deep">{tech.tagline}</p>}
            <div className="mt-5 space-y-4 leading-relaxed text-ink/75">
              {item.paragraphs.map((p) => <p key={p}>{p}</p>)}
            </div>

            {tech.specs.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10">
                {tech.specs.map((s) => (
                  <div key={s.label} className="bg-paper/60 px-4 py-4 sm:px-5">
                    <dt className="text-[11px] font-extrabold uppercase tracking-widest text-ink/50">{s.label}</dt>
                    <dd className="mt-1 font-display text-base font-extrabold sm:text-lg">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-8 grid gap-8 border-t border-ink/10 pt-8 sm:grid-cols-2">
              <CheckList title="Capacidades operacionais" items={tech.capabilities} />
              <CheckList title="Diferenciais competitivos" items={tech.differentials} delay={0.1} />
            </div>

            <div className="mt-8 grid gap-8 border-t border-ink/10 pt-8 sm:grid-cols-2">
              {tech.structure && (
                <Reveal>
                  <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-ink">Frota e estrutura utilizada</h3>
                  <p className="mt-4 leading-relaxed text-ink/75">{tech.structure}</p>
                </Reveal>
              )}
              {tech.coverage.length > 0 && (
                <Reveal delay={0.1}>
                  <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-ink">Áreas de cobertura</h3>
                  <ul className="mt-4 space-y-2.5">
                    {tech.coverage.map((c) => (
                      <li key={c} className="flex items-start gap-2.5 text-ink/75"><MapPin className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />{c}</li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>

            <div className="mt-8 flex flex-wrap gap-3 border-t border-ink/10 pt-8">
              <Link href="/cotacao-online" className="group inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 font-extrabold text-white transition hover:bg-brand-deep">
                Solicitar cotação deste serviço <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
              <Link href="/fale-conosco" className="inline-flex items-center gap-2 rounded-xl border-2 border-ink/15 px-6 py-3 font-extrabold transition hover:border-brand hover:text-brand-deep">
                <MessageCircle className="size-4" aria-hidden /> Falar com um especialista
              </Link>
            </div>
          </div>
        </div>
      </section>

      {tech.steps.length > 0 && (
        <section aria-labelledby="etapas" className="grid-lines bg-night py-20 text-white sm:py-24">
          <div className="wrap">
            <p className="eyebrow text-leaf">Como funciona</p>
            <h2 id="etapas" className="display mt-3 text-4xl sm:text-6xl">Etapas da operação</h2>
            <ol className="relative mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <span aria-hidden className="absolute left-7 right-7 top-7 hidden h-px bg-gradient-to-r from-leaf via-leaf/40 to-leaf/10 lg:block" />
              {tech.steps.map((s, i) => (
                <li key={s.title} className="group relative">
                  <Reveal delay={i * 0.12}>
                    <span className="relative grid size-14 place-items-center rounded-2xl bg-leaf font-display text-xl font-extrabold text-night ring-8 ring-night transition duration-500 group-hover:-translate-y-1 group-hover:rotate-6">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="mt-5 text-xl font-extrabold">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{s.text}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="wrap py-20 sm:py-24">
        {tech.idealFor.length > 0 && (
          <div>
            <p className="eyebrow text-brand-deep">Indicado para</p>
            <SplitText text="Para quem é este serviço" className="display mt-3 text-3xl sm:text-5xl" />
            <ul className="mt-8 flex flex-wrap gap-3">
              {tech.idealFor.map((t, i) => (
                <li key={t}>
                  <Reveal from="zoom" delay={i * 0.06}>
                    <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-5 py-3 font-bold shadow-sm transition hover:-translate-y-0.5 hover:border-brand/40">
                      <Sparkles className="size-4 text-brand" aria-hidden /> {t}
                    </span>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section aria-labelledby="outros" className="wrap pb-20">
        <h2 id="outros" className="eyebrow text-brand-deep">Outros serviços</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((s) => {
            const t = techFor(s.slug);
            return (
              <li key={s.slug}>
                <Link href={`/servico/${s.slug}`} className="group flex h-full flex-col rounded-3xl border border-ink/10 bg-white p-6 transition duration-300 hover:-translate-y-1.5 hover:border-brand/40 hover:shadow-xl hover:shadow-night/10">
                  <span className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-paper text-brand-deep transition duration-500 group-hover:bg-night group-hover:text-leaf"><t.Icon className="size-6" aria-hidden /></span>
                    <ArrowUpRight className="size-5 text-ink/30 transition group-hover:rotate-45 group-hover:text-brand" aria-hidden />
                  </span>
                  <span className="mt-5 text-[11px] font-extrabold uppercase tracking-widest text-ink/45">{t.code}</span>
                  <span className="font-display text-lg font-extrabold leading-tight">{s.title}</span>
                  <span className="mt-2 text-sm text-ink/60">{s.short}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <Link href={`/servico/${next.slug}`} className="group relative block overflow-hidden border-t border-ink/10 py-16">
        <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-brand transition-transform duration-500 ease-out group-hover:scale-y-100" />
        <span className="wrap relative flex items-center justify-between gap-6 group-hover:text-white">
          <span><span className="eyebrow">Próximo serviço</span><span className="display mt-3 block text-3xl sm:text-6xl">{next.title}</span></span>
          <ArrowRight className="size-12 shrink-0 transition duration-500 group-hover:translate-x-4 group-hover:scale-125" aria-hidden />
        </span>
      </Link>
    </>
  );
}
