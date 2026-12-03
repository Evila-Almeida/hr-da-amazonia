import { ArrowRight, CloudRain, MapPinned, Ship, Warehouse, Waves, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Gallery } from "@/components/gallery";
import { Reveal, SplitText } from "@/components/motion";
import { PageHero } from "@/components/page-hero";
import { SedeTour } from "@/components/sede-tour";
import { getSettings } from "@/lib/settings";
import { getSiteContent } from "@/lib/site";
import { getTexts } from "@/lib/texts";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const { about } = await getTexts();
  return pageMeta({ title: "Quem Somos", description: about[2], path: "/quem-somos" });
}

// o marketing edita os textos e a galeria desta página pelo portal
export const dynamic = "force-dynamic";

const FOUNDED = 1997;

/* O que torna a logística da região diferente, e como a HR responde. Conteúdo exclusivo desta página. */
const challenges: { Icon: LucideIcon; Answer: LucideIcon; problem: string; detail: string; answer: string }[] = [
  {
    Icon: Waves, Answer: Ship,
    problem: "Os rios são as estradas",
    detail: "Boa parte das cargas que entram e saem de Manaus percorre trechos fluviais, com prazos que dependem do rio.",
    answer: "Balsas próprias e mais de 20 anos operando o rodo-fluvial sob uma única gestão.",
  },
  {
    Icon: MapPinned, Answer: Warehouse,
    problem: "Longe dos grandes centros",
    detail: "Milhares de quilômetros separam o Polo Industrial de Manaus dos fornecedores e consumidores do Sul e do Sudeste.",
    answer: "Unidades em Guarulhos, Goiânia, Belém e Codó que funcionam como entrepostos no caminho da carga.",
  },
  {
    Icon: CloudRain, Answer: Warehouse,
    problem: "Chuva, calor e umidade",
    detail: "O clima equatorial exige cuidado redobrado com embalagens, armazenagem e tempo de exposição das cargas.",
    answer: "Galpões cobertos, balsa com armazém coberto e manuseio planejado em cada transbordo.",
  },
];

export default async function QuemSomos() {
  const [site, { about }, settings] = await Promise.all([getSiteContent(), getTexts(), getSettings()]);
  const years = new Date().getFullYear() - FOUNDED;

  return (
    <>
      <PageHero title="HR da Amazônia" eyebrow="Quem Somos" image="/fotos/sede-01.jpg" />

      {/* abertura tipográfica: o ano de fundação ao fundo, a história em primeiro plano */}
      <section className="relative overflow-hidden py-24 sm:py-32">
        <span aria-hidden className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 select-none font-display text-[clamp(10rem,32vw,28rem)] font-extrabold leading-none tracking-tighter text-transparent [-webkit-text-stroke:2px_rgb(13_150_51/0.14)]">
          {FOUNDED}
        </span>
        <div className="wrap relative grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <p className="eyebrow text-brand-deep">Nossa história</p>
            <SplitText text={`${years} anos movendo a Amazônia.`} highlight={["Amazônia."]} className="display mt-4 text-4xl sm:text-6xl [&_.text-leaf]:text-brand" />
          </div>
          <div className="lg:pt-14">
            <Reveal>
              <p className="border-l-4 border-leaf pl-6 font-display text-2xl font-semibold leading-snug sm:text-3xl">{about[1]}</p>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="mt-8 text-lg leading-relaxed text-ink/70">{about[2]}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* a logística da região */}
      <section aria-labelledby="regiao" className="grid-lines bg-night py-24 text-white sm:py-28">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-leaf">O contexto</p>
              <h2 id="regiao" className="display mt-3 max-w-2xl text-4xl sm:text-6xl">Por que a logística na Amazônia é diferente</h2>
            </div>
            <p className="max-w-sm text-white/65">Operar a partir de Manaus pede soluções que não existem em outras regiões do país. Foi para isso que a HR nasceu.</p>
          </div>
          <ol className="mt-14 grid gap-5 lg:grid-cols-3">
            {challenges.map((c, i) => (
              <li key={c.problem}>
                <Reveal delay={i * 0.12} className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03]">
                  <div className="p-7">
                    <div className="flex items-center justify-between">
                      <span className="grid size-12 place-items-center rounded-2xl bg-white/10 text-white"><c.Icon className="size-6" aria-hidden /></span>
                      <span className="font-display text-5xl font-extrabold text-white/10">0{i + 1}</span>
                    </div>
                    <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.2em] text-white/45">O desafio</p>
                    <h3 className="mt-2 text-2xl font-extrabold">{c.problem}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/65">{c.detail}</p>
                  </div>
                  <div className="mt-auto border-t border-white/10 bg-leaf p-7 text-night transition-colors duration-500 group-hover:bg-white">
                    <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em]"><c.Answer className="size-4" aria-hidden /> A resposta da HR</p>
                    <p className="mt-2 font-semibold leading-snug">{c.answer}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* tour pela matriz */}
      <section aria-labelledby="matriz" className="wrap py-24 sm:py-28">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-brand-deep">Por dentro da matriz</p>
            <h2 id="matriz" className="display mt-3 text-4xl sm:text-6xl">Mais de 42.000 m² em Manaus</h2>
          </div>
          <p className="max-w-sm text-ink/65">Clique nos pontos da foto para conhecer cada área da nossa estrutura própria, cercada pela floresta.</p>
        </div>
        <SedeTour />
      </section>

      <Gallery label="Estrutura da HR da Amazônia" images={site.galeria_estrutura} />

      {/* visita */}
      <section className="wrap py-20">
        <div className="grid items-center gap-8 rounded-[2rem] border border-ink/10 bg-white p-8 sm:p-12 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="eyebrow text-brand-deep">Venha nos conhecer</p>
            <p className="mt-3 font-display text-2xl font-extrabold sm:text-4xl">Agende uma visita à nossa matriz</p>
            <p className="mt-3 whitespace-pre-line text-ink/65">{settings.address}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/fale-conosco" className="group inline-flex items-center gap-2 rounded-full bg-night px-6 py-3.5 font-extrabold text-white transition hover:bg-brand">
              Fale conosco <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
            <Link href="/onde-estamos" className="inline-flex items-center gap-2 rounded-full border-2 border-ink/15 px-6 py-3 font-extrabold transition hover:border-brand hover:text-brand-deep">
              Ver no mapa
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
