import type { MetadataRoute } from "next";
import { services, solutions } from "@/lib/content";
import { getPartners } from "@/lib/partners";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "quem-somos", "onde-estamos", "hr-da-amazonia", "nossa-frota", "nossos-servicos", "fale-conosco", "cotacao-online",
    ...services.map((s) => `servico/${s.slug}`), ...solutions.map((s) => `solucao/${s.slug}`)];
  // a página de parceiros só entra quando o marketing a deixa visível
  if ((await getPartners()).visible) pages.push("empresas-parceiras");
  return pages.map((p) => ({ url: `${siteUrl()}/${p}` }));
}
