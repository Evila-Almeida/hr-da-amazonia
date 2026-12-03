/* Página "Empresas parceiras": o marketing edita pelo portal e decide se ela aparece no site. */
import { isWebLink } from "./settings.js";

export type Partner = {
  /** identificador estável do parceiro na lista (letras, números e hífen) */
  id: string;
  name: string;
  /** frase curta abaixo do nome, ex.: "Distribuição de produtos ambientais" */
  tagline: string;
  text: string;
  /** site da empresa (opcional), começando com https:// */
  website: string;
  /** imagens do acervo (ids) */
  logoId: string;
  imageIds: string[];
};

export type SitePartners = {
  /** false = página oculta: fora do menu e do site (só a prévia do portal mostra) */
  visible: boolean;
  title: string;
  intro: string;
  partners: Partner[];
};

export type PartnersResponse = { data: SitePartners; version: string | null; updatedBy: string };

export const partnerLimits = { partners: 5, images: 6, name: 80, tagline: 120, text: 1500, title: 80, intro: 500, website: 300 };

export const defaultPartners: SitePartners = {
  visible: false,
  title: "Empresas parceiras",
  intro: "Empresas que atuam ao lado da HR da Amazônia e ampliam o alcance das nossas soluções logísticas.",
  partners: [
    {
      id: "ambiental",
      name: "Ambiental Distribuidora",
      tagline: "Empresa parceira",
      text: "A Ambiental Distribuidora é parceira da HR da Amazônia.",
      website: "",
      logoId: "",
      imageIds: [],
    },
  ],
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const record = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});

/** Todas as imagens usadas pela página (logos e fotos). */
export const partnerMediaIds = (data: SitePartners) => data.partners.flatMap((p) => [p.logoId, ...p.imageIds]).filter(Boolean);

/** Devolve só os campos conhecidos, já aparados. Os erros vêm por caminho, ex.: "partners.0.name". */
export function validatePartners(input: unknown): { data: SitePartners; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const source = record(input);
  const text = (value: unknown, path: string, max: number, required = false) => {
    const clean = typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : "";
    if (!clean && required) errors[path] = "Preencha este campo.";
    else if (clean.length > max) errors[path] = `Use no máximo ${max} caracteres.`;
    return clean;
  };
  const media = (value: unknown, path: string) => {
    const id = typeof value === "string" ? value.trim() : "";
    if (id && !UUID.test(id)) errors[path] = "Imagem inválida.";
    return UUID.test(id) ? id.toLowerCase() : "";
  };

  const list = Array.isArray(source.partners) ? source.partners : [];
  if (!Array.isArray(source.partners)) errors.partners = "Lista inválida.";
  if (list.length > partnerLimits.partners) errors.partners = `Use no máximo ${partnerLimits.partners} empresas.`;

  const seen = new Set<string>();
  const partners = list.slice(0, partnerLimits.partners).map((item, i): Partner => {
    const p = record(item);
    let id = typeof p.id === "string" && /^[a-z0-9-]{1,40}$/.test(p.id) ? p.id : `parceiro-${i + 1}`;
    if (seen.has(id)) id = `${id}-${i + 1}`;
    seen.add(id);
    const website = text(p.website, `partners.${i}.website`, partnerLimits.website);
    if (website && !isWebLink(website)) errors[`partners.${i}.website`] = "Cole o link completo, começando com https://";
    const images = Array.isArray(p.imageIds) ? p.imageIds : [];
    if (images.length > partnerLimits.images) errors[`partners.${i}.imageIds`] = `Use no máximo ${partnerLimits.images} fotos.`;
    return {
      id,
      name: text(p.name, `partners.${i}.name`, partnerLimits.name, true),
      tagline: text(p.tagline, `partners.${i}.tagline`, partnerLimits.tagline),
      text: text(p.text, `partners.${i}.text`, partnerLimits.text),
      website,
      logoId: media(p.logoId, `partners.${i}.logoId`),
      imageIds: [...new Set(images.slice(0, partnerLimits.images).map((m, j) => media(m, `partners.${i}.imageIds.${j}`)).filter(Boolean))],
    };
  });

  const data: SitePartners = {
    visible: source.visible === true,
    title: text(source.title, "title", partnerLimits.title, true),
    intro: text(source.intro, "intro", partnerLimits.intro),
    partners,
  };
  if (data.visible && !partners.length) errors.partners = "Cadastre pelo menos uma empresa antes de mostrar a página.";
  return { data, errors };
}
