import "server-only";
import { cache } from "react";
import { defaultPartners, type PartnersResponse, type SitePartners } from "@hr/shared";
import { api } from "./api";

/** O que o site público mostra. Se a API cair, a página fica oculta. */
export const getPartners = cache(async (): Promise<SitePartners> => {
  const result = await api<SitePartners>("/public/partners");
  return result.ok ? result.data : { ...defaultPartners, visible: false, partners: [] };
});

/** Rascunho completo para a prévia do portal (só para quem pode editar; senão, null). */
export async function getPartnersDraft(): Promise<SitePartners | null> {
  const result = await api<PartnersResponse>("/content/partners");
  return result.ok ? result.data.data : null;
}
