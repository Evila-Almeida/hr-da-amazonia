import type { Metadata } from "next";

export const SITE_NAME = "HR da Amazônia";
const OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "Complexo logístico da HR da Amazônia em Manaus" };

type Page = { path: string; description: string; title?: string; type?: "website" | "article"; image?: string };

/**
 * Metadados de uma página pública: endereço canônico, Open Graph (WhatsApp, Facebook, LinkedIn) e Twitter.
 * O canonical é definido página por página: no layout geral, todas herdariam o mesmo endereço.
 * Sem "title", vale o título padrão do site (página inicial).
 */
export function pageMeta({ path, description, title, type = "website", image }: Page): Metadata {
  const shareTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Soluções Logísticas`;
  const images = [image ? { url: image, alt: title ?? SITE_NAME } : OG_IMAGE];
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { type, locale: "pt_BR", siteName: SITE_NAME, url: path, title: shareTitle, description, images },
    twitter: { card: "summary_large_image", title: shareTitle, description, images },
  };
}
