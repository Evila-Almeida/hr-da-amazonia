import type { Metadata } from "next";
import type { MediaItem, PartnersResponse } from "@hr/shared";
import { PartnersEditor } from "@/components/portal/partners-editor";
import { PageTitle } from "@/components/portal/ui";
import { apiData, requireArea } from "@/lib/auth/session";
import { formatDate } from "@/lib/auth/shared";

export const metadata: Metadata = { title: "Empresas parceiras" };

export default async function PartnersAdminPage() {
  await requireArea("partes");
  const [partners, media] = await Promise.all([apiData<PartnersResponse>("/content/partners"), apiData<MediaItem[]>("/content/media")]);
  return (
    <>
      <PageTitle eyebrow="Conteúdo do site" title="Empresas parceiras" />
      <p className="mb-6 text-sm font-semibold text-ink/60">
        {partners.version ? `Última alteração em ${formatDate(partners.version)} por ${partners.updatedBy}.` : "Ainda não foi salva. Começa oculta, com a Ambiental Distribuidora como exemplo."}
        {" "}Até 5 empresas, cada uma com logo, textos e até 6 fotos.
      </p>
      <PartnersEditor key={partners.version ?? "novo"} initial={partners.data} version={partners.version} media={media} />
    </>
  );
}
