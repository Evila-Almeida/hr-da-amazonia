import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import type { TextsResponse } from "@hr/shared";
import { TextsEditor } from "@/components/portal/texts-editor";
import { PageTitle } from "@/components/portal/ui";
import { apiData, requireArea } from "@/lib/auth/session";
import { formatDate } from "@/lib/auth/shared";

export const metadata: Metadata = { title: "Textos e números" };

export default async function TextsPage() {
  await requireArea("textos");
  const texts = await apiData<TextsResponse>("/content/texts");
  return (
    <>
      <PageTitle eyebrow="Conteúdo do site" title="Textos e números" />
      <p className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-ink/60">
        {texts.version ? `Última alteração em ${formatDate(texts.version)} por ${texts.updatedBy}.` : "Ainda com os textos originais do site."}
        <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-brand-deep hover:text-night"><ExternalLink className="size-4" aria-hidden /> Ver no site</a>
      </p>
      <TextsEditor initial={texts.data} version={texts.version} />
    </>
  );
}
