import { ArrowUpRight, Building2, EyeOff } from "lucide-react";
import type { SitePartners } from "@hr/shared";
import { Reveal, SplitText } from "./motion";

type Props = { data: SitePartners; preview: boolean };

/* As imagens vêm do acervo do portal: no site, pela rota pública; na prévia (página oculta), pela rota do portal. */
const imageSrc = (id: string, preview: boolean) => (preview ? `/portal/midia/${id}` : `/midia/${id}`);
const paragraphs = (text: string) => text.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean);

export function PartnersContent({ data, preview }: Props) {
  return (
    <>
      {preview && (
        <div className="sticky top-24 z-30 mx-auto mt-6 flex w-fit items-center gap-2 rounded-full bg-night px-5 py-2.5 text-sm font-bold text-white shadow-xl">
          <EyeOff className="size-4 text-leaf" aria-hidden />
          Pré-visualização do portal {data.visible ? "— a página está visível no site" : "— esta página está oculta no site"}
        </div>
      )}

      {data.partners.length > 1 && (
        <nav aria-label="Empresas parceiras" className="wrap pt-16">
          <ul className="flex flex-wrap justify-center gap-4">
            {data.partners.map((p) => (
              <li key={p.id}>
                <a href={`#${p.id}`} className="group flex h-24 w-48 items-center justify-center rounded-3xl bg-white p-4 shadow-lg shadow-night/5 transition hover:-translate-y-1.5 hover:shadow-xl">
                  {p.logoId
                    ? <img src={imageSrc(p.logoId, preview)} alt={p.name} className="max-h-16 w-auto object-contain grayscale transition duration-500 group-hover:grayscale-0" /> // eslint-disable-line @next/next/no-img-element
                    : <span className="text-center font-display text-lg font-extrabold leading-tight text-brand-deep">{p.name}</span>}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="wrap space-y-24 py-20 sm:py-24">
        {data.partners.length === 0 && (
          <p className="text-center text-ink/60">Nenhuma empresa cadastrada ainda. Adicione as empresas no portal, em Empresas parceiras.</p>
        )}
        {data.partners.map((p, i) => (
          <section key={p.id} id={p.id} aria-label={p.name} className="scroll-mt-32">
            <div className={`grid items-start gap-10 lg:grid-cols-2 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
              <Reveal from={i % 2 ? "right" : "left"}>
                <div className="flex items-center gap-5">
                  <span className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-3xl bg-white p-3 shadow-lg shadow-night/5">
                    {p.logoId
                      ? <img src={imageSrc(p.logoId, preview)} alt={`Logo ${p.name}`} className="max-h-full w-auto object-contain" /> // eslint-disable-line @next/next/no-img-element
                      : <Building2 className="size-10 text-brand" aria-hidden />}
                  </span>
                  <div className="min-w-0">
                    <p className="eyebrow text-brand-deep">Parceira {String(i + 1).padStart(2, "0")}</p>
                    {p.tagline && <p className="mt-2 font-semibold text-ink/60">{p.tagline}</p>}
                  </div>
                </div>
                <SplitText text={p.name} as="h2" className="display mt-8 text-4xl sm:text-5xl" />
                <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink/75">
                  {paragraphs(p.text).map((t, j) => <p key={j}>{t}</p>)}
                </div>
                {p.website && (
                  <a href={p.website} target="_blank" rel="noopener noreferrer" className="group mt-8 inline-flex items-center gap-2 rounded-full bg-night px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-brand">
                    Visitar o site <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" aria-hidden />
                  </a>
                )}
              </Reveal>

              {p.imageIds.length > 0 && (
                <Reveal from="zoom" delay={0.15}>
                  <ul className="grid grid-cols-2 gap-3">
                    {p.imageIds.map((id, j) => (
                      <li key={id} className={`group overflow-hidden rounded-3xl bg-white ${j === 0 ? "col-span-2 aspect-[16/9]" : "aspect-[4/3]"}`}>
                        <img src={imageSrc(id, preview)} alt={`${p.name} — foto ${j + 1}`} loading="lazy" className="size-full object-cover transition duration-700 group-hover:scale-105" /> {/* eslint-disable-line @next/next/no-img-element */}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
