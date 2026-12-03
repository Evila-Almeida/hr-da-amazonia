import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { PartnersContent } from "@/components/partners-page";
import { getPartners, getPartnersDraft } from "@/lib/partners";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Empresas parceiras", description: "Empresas parceiras da HR da Amazônia.", path: "/empresas-parceiras" });

// o marketing liga, desliga e edita a página pelo portal
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function EmpresasParceiras({ searchParams }: Props) {
  const { previa } = await searchParams;
  // ?previa=1 mostra o rascunho para quem edita no portal, mesmo com a página oculta
  const draft = previa === "1" ? await getPartnersDraft() : null;
  const data = draft ?? (await getPartners());
  if (!draft && !data.visible) notFound();
  return (
    <>
      <PageHero title={data.title} eyebrow="Institucional" image="/fotos/frota-03.jpg" intro={data.intro || undefined} />
      <PartnersContent data={data} preview={Boolean(draft)} />
    </>
  );
}
