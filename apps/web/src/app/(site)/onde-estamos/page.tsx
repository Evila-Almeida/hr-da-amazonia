import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { UnitsExplorer } from "@/components/units-explorer";
import { networkUnits } from "@/lib/network";
import { getSettings } from "@/lib/settings";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Onde Estamos", description: "Unidades da HR da Amazônia em Manaus, Belém, Codó, Goiânia e Guarulhos e pontos de apoio em Boa Vista, Fortaleza, Santa Catarina e Porto Velho.", path: "/onde-estamos" });

// endereços e telefones são editados no portal (Contatos e redes)
export const dynamic = "force-dynamic";

export default async function OndeEstamos() {
  const { branches } = await getSettings();
  return (
    <>
      <PageHero title="Estamos aqui!" eyebrow="Onde Estamos" image="/fotos/sede-01.jpg" />
      <section className="wrap py-16 sm:py-20">
        <UnitsExplorer units={networkUnits(branches)} />
      </section>
    </>
  );
}
