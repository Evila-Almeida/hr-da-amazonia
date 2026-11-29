import "server-only";
import { cache } from "react";
import { defaultTexts, type SiteTexts } from "@hr/shared";
import { api } from "./api";

/** Textos e números definidos no portal. Se a API cair, usa os originais. */
export const getTexts = cache(async (): Promise<SiteTexts> => {
  const result = await api<SiteTexts>("/public/texts");
  return result.ok ? result.data : defaultTexts;
});
