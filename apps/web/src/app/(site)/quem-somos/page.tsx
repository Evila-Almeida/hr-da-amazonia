import { ArrowRight } from "lucide-react";
import { ChallengeCards } from "@/components/challenge-cards";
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
          <ChallengeCards />
        </div>
      </section>

      {/* tour pela matriz */}
      <section aria-labelledby="matriz" className="wrap py-24 sm:py-28">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-brand-deep">Por dentro da matriz</p>
            <h2 id="matriz" className="display mt-3 text-4xl sm:text-6xl">Mais de 42.000 m² em Manaus</h2>
          </div>
          <p className="max-w-sm text-ink/65">Toque ou clique nos pontos da foto para conhecer cada área da nossa estrutura própria, cercada pela floresta.</p>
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
