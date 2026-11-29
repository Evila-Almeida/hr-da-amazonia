import { Gallery } from "@/components/gallery";
import { Reveal } from "@/components/motion";
import { PageHero } from "@/components/page-hero";
import { getSiteContent } from "@/lib/site";
import { getTexts } from "@/lib/texts";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const { about } = await getTexts();
  return pageMeta({ title: "Quem Somos", description: about[2], path: "/quem-somos" });
}

// o marketing edita partes desta página pelo portal
export const dynamic = "force-dynamic";

export default async function QuemSomos() {
  const [site, { about }] = await Promise.all([getSiteContent(), getTexts()]);
  return (
    <>
      <PageHero title="HR da Amazônia" eyebrow="Quem Somos" image="/fotos/sede-05.jpg" />
      {/* apresentação, números, missão e a rede de unidades ficam na página inicial; aqui, só o que é desta aba */}
      <section className="wrap max-w-3xl py-24 text-center">
        <Reveal>
          <p className="eyebrow justify-center text-brand-deep">Nossa história</p>
          <span aria-hidden className="mx-auto mt-6 block h-1.5 w-16 rounded-full bg-brand" />
        </Reveal>
        {[about[1], about[2]].map((p, i) => (
          <Reveal key={i} delay={0.1 + i * 0.15} lang="pt-BR" className="mt-8 hyphens-auto text-justify font-display text-xl font-semibold leading-relaxed sm:text-2xl sm:leading-relaxed">{p}</Reveal>
        ))}
      </section>
      <Gallery label="Estrutura da HR da Amazônia" images={site.galeria_estrutura} />
    </>
  );
}
