import { supportCities, type SiteSettings } from "@hr/shared";

export type Unit = {
  /** sigla exibida no pino, ex.: "MAO" */
  code: string;
  city: string;
  uf: string;
  kind: "unidade" | "apoio";
  title: string;
  /** etiqueta à direita do cartão, ex.: "Base Regional PA" */
  badge: string;
  address: string;
  cep: string;
  phones: string[];
  email: string;
  note: string;
  /** linha acima do título no balão do mapa, ex.: "Matriz Operacional · Polo Industrial de Manaus" */
  subtitle: string;
  hours: string;
  /** destaque de estrutura, ex.: "42.000 m² (7.000 m² galpões) · 6 docas" */
  area: string;
  /** diferenciais separados por " · " */
  highlights: string;
  /** busca/rota no Google Maps */
  query: string;
  /** sem coordenadas, a unidade aparece na lista mas não no mapa */
  lat: number | null;
  lng: number | null;
  /** aproximação ao selecionar: endereço ~15, cidade ~11, estado ~6 */
  zoom: number;
};

type Meta = {
  code: string; uf: string; lat: number; lng: number;
  title?: string; badge?: string; note?: string; zoom?: number; subtitle?: string; hours?: string; area?: string; highlights?: string;
};

/*
 * Dados de mapa por cidade (coordenadas do OpenStreetMap). Uma unidade nova cadastrada no portal
 * sem entrada aqui aparece na lista, mas sem pino: para ter pino, acrescente a cidade abaixo.
 */
const META: Record<string, Meta> = {
  Manaus: {
    code: "MAO", uf: "AM", lat: -3.052, lng: -59.89, title: "Matriz Manaus — HR Armazéns Gerais", badge: "42.000 m² (7.000 m² galpões)",
    subtitle: "Matriz Operacional · Polo Industrial de Manaus",
    hours: "Seg a Sex: 08h00 – 18h00 | Sáb: 08h00 – 12h00",
    area: "42.000 m² (7.000 m² galpões) · 6 docas",
    note: "Estrutura própria superior a 42.000 m², 700 m² administrativos, 7.000 m² de galpões, 6 docas e oficina completa.",
    highlights: "5.000+ posições-pallet verticalizadas · Rodo-fluvial e cabotagem · Oficina própria e pátio 35 MPa · Vigilância eletrônica 24h",
  },
  Belém: { code: "BEL", uf: "PA", lat: -1.3373, lng: -48.4724, title: "Unidade Belém — Tapanã", badge: "Base Regional PA" },
  Codó: { code: "COD", uf: "MA", lat: -4.4662, lng: -43.8892, title: "Unidade Codó — Maranhão", badge: "Base Regional MA" },
  Goiânia: { code: "GYN", uf: "GO", lat: -16.6278, lng: -49.2366, title: "Unidade Goiânia — Santa Genoveva", badge: "Base Centro-Oeste" },
  Guarulhos: { code: "GRU", uf: "SP", lat: -23.4178, lng: -46.395, title: "Unidade Guarulhos — Bonsucesso", badge: "Base Sudeste" },
  "Boa Vista": { code: "BVB", uf: "RR", lat: 2.8208, lng: -60.672, zoom: 11 },
  Fortaleza: { code: "FOR", uf: "CE", lat: -3.7319, lng: -38.5267, zoom: 11 },
  "Porto Velho": { code: "PVH", uf: "RO", lat: -8.7612, lng: -63.9004, zoom: 11 },
  "Santa Catarina": { code: "SC", uf: "SC", lat: -27.0628, lng: -51.115, zoom: 6 },
};

/** "Manaus – AM" → ["Manaus", "AM"]; "Fortaleza/CE" → ["Fortaleza", "CE"]. */
const splitCity = (value: string): [string, string] => {
  const [name, uf = ""] = value.split(/\s+[–-]\s+|\//).map((s) => s.trim());
  return [name, uf];
};

/** Monta a rede (unidades e pontos de apoio) a partir do que está cadastrado no portal em Contatos e redes. */
export function networkUnits(branches: SiteSettings["branches"]): Unit[] {
  const units: Unit[] = [];
  branches.forEach((b, i) => {
    if (b.address) {
      const [city, ufRaw] = splitCity(b.city);
      const m = META[city];
      units.push({
        code: m?.code ?? city.slice(0, 3).toUpperCase(),
        city, uf: m?.uf ?? ufRaw, kind: "unidade",
        title: m?.title ?? `${i === 0 ? "Matriz" : "Unidade"} ${city}`,
        badge: m?.badge ?? (i === 0 ? "Matriz" : "Unidade"),
        address: b.address, cep: b.cep,
        phones: [b.phone, b.corporate].filter((p, j, all) => p && all.indexOf(p) === j),
        email: b.email, note: m?.note ?? "",
        subtitle: m?.subtitle ?? (i === 0 ? "Matriz" : `Unidade de distribuição · ${m?.badge ?? city}`),
        hours: m?.hours ?? "", area: m?.area ?? "", highlights: m?.highlights ?? "",
        query: [b.address, b.cep, b.city, "Brasil"].filter(Boolean).join(", "),
        lat: m?.lat ?? null, lng: m?.lng ?? null, zoom: m?.zoom ?? 15,
      });
    }
    for (const support of supportCities(b.support)) {
      const [city, ufRaw] = splitCity(support);
      const m = META[city];
      units.push({
        code: m?.code ?? city.slice(0, 3).toUpperCase(),
        city, uf: m?.uf ?? ufRaw, kind: "apoio",
        title: `Ponto de apoio — ${city}`,
        badge: `Apoio ${m?.uf ?? ufRaw}`.trim(),
        address: "", cep: "",
        phones: [b.phone, b.corporate].filter((p, j, all) => p && all.indexOf(p) === j),
        email: b.email, note: "Atendimento operacional na região. Para cotações e agendamentos, fale com a equipe comercial.",
        subtitle: `Ponto de apoio · ${city}${(m?.uf ?? ufRaw) && city !== (m?.uf ?? ufRaw) ? ` - ${m?.uf ?? ufRaw}` : ""}`,
        hours: m?.hours ?? "", area: "", highlights: "",
        query: `${support.replace("/", ", ")}, Brasil`,
        lat: m?.lat ?? null, lng: m?.lng ?? null, zoom: m?.zoom ?? 11,
      });
    }
  });
  return units;
}
