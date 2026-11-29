/* Textos e números do site que o marketing edita pelo portal. */
export type SiteStat = { value: number; prefix: string; suffix: string; label: string; plain: boolean };

export type SiteTexts = {
  /** parágrafos de apresentação: [início, quem somos, estrutura, unidades] */
  about: string[];
  mission: string;
  vision: string;
  values: string[];
  stats: SiteStat[];
  cities: string[];
  quote: { text: string; author: string };
};

export const aboutLabels = ["Apresentação (página inicial)", "Quem Somos: compromisso", "Quem Somos: estrutura", "Unidades (página inicial)"];
export const textLimits = { values: 8, stats: 4, cities: 12 };

export const defaultTexts: SiteTexts = {
  about: [
    "A melhor operadora de logística da Amazônia Ocidental, que trabalha com foco no transporte rodo-fluvial e cabotagem para todo o Brasil. Fundada em 1997, nossa empresa visa a excelência na prestação dos serviços e a melhoria contínua dos nossos processos.",
    "Fundada em 1997, a H&R da Amazônia conecta a Região Norte ao restante do Brasil por meio de operações rodoviárias, rodo-fluviais e de cabotagem. Atuamos com base em uma logística ecoeficiente, que alia segurança no manuseio das cargas, valorização dos nossos colaboradores e respeito ao meio ambiente amazônico.",
    "Nossa matriz está localizada em Manaus. Contamos com uma estrutura própria de mais de 42.000 m², entre armazéns e pátios de operações, a partir da qual atendemos indústrias e empresas comerciais em todas as regiões do Brasil.",
    "Temos Unidades de Distribuição em Belém (PA), Boa Vista (RR), Codó (MA), Goiânia (GO) e Guarulhos (SP), que atuam como entrepostos para todas as regiões do Brasil e países da América Latina, como Guiana Inglesa, Guiana Francesa e Venezuela.",
  ],
  mission: "Fazer do ato de Transportar uma experiência agradável, que gere bons resultados aos clientes, sócios e colaboradores, aliando conhecimento, confiança, agilidade e tecnologia.",
  vision: "Ser referência nacional na multimodalidade logística, aliando tecnologia e pessoas.",
  values: ["Clareza", "DNA Próprio", "Parceria", "Família", "Fé", "Engajamento"],
  stats: [
    { value: 1997, prefix: "", suffix: "", label: "ano de fundação", plain: true },
    { value: 42000, prefix: "+", suffix: " m²", label: "de área construída e pátio", plain: false },
    { value: 300, prefix: "+", suffix: "", label: "veículos na frota", plain: false },
    { value: 5000, prefix: "+", suffix: "", label: "posições pallet verticalizadas", plain: false },
  ],
  cities: ["Manaus", "Belém", "Boa Vista", "Codó", "Goiânia", "Guarulhos", "Porto Velho", "Fortaleza"],
  quote: { text: "As metas indicam aquilo que uma unidade de negócios deseja alcançar; estratégia é um plano de como chegar lá.", author: "Philip Kotler" },
};

const record = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});

/** Devolve só os campos conhecidos, já aparados. Os erros vêm por caminho, ex.: "stats.0.label". */
export function validateTexts(input: unknown): { data: SiteTexts; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const source = record(input);

  const text = (value: unknown, path: string, max: number, required = true) => {
    const clean = typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : "";
    if (!clean && required) errors[path] = "Preencha este campo.";
    else if (clean.length > max) errors[path] = `Use no máximo ${max} caracteres.`;
    return clean;
  };
  const list = (value: unknown, path: string, min: number, max: number): unknown[] => {
    if (!Array.isArray(value)) {
      errors[path] = "Lista inválida.";
      return [];
    }
    if (value.length < min || value.length > max) errors[path] = min === max ? `São ${max} itens.` : `Use de ${min} a ${max} itens.`;
    return value.slice(0, max);
  };

  const quote = record(source.quote);
  const data: SiteTexts = {
    about: list(source.about, "about", 4, 4).map((v, i) => text(v, `about.${i}`, 700)),
    mission: text(source.mission, "mission", 400),
    vision: text(source.vision, "vision", 400),
    values: list(source.values, "values", 1, textLimits.values).map((v, i) => text(v, `values.${i}`, 40)),
    stats: list(source.stats, "stats", 1, textLimits.stats).map((item, i) => {
      const stat = record(item);
      const value = typeof stat.value === "number" ? stat.value : Number.NaN;
      if (!Number.isInteger(value) || value < 0 || value > 999_999_999) errors[`stats.${i}.value`] = "Use um número inteiro, sem pontos.";
      return {
        value: Number.isFinite(value) ? value : 0,
        // prefixo e sufixo não são aparados: " m²" começa com espaço
        prefix: typeof stat.prefix === "string" ? stat.prefix.slice(0, 4) : "",
        suffix: typeof stat.suffix === "string" ? stat.suffix.slice(0, 8) : "",
        label: text(stat.label, `stats.${i}.label`, 60),
        plain: stat.plain === true,
      };
    }),
    cities: list(source.cities, "cities", 1, textLimits.cities).map((v, i) => text(v, `cities.${i}`, 40)),
    quote: { text: text(quote.text, "quote.text", 300), author: text(quote.author, "quote.author", 80) },
  };

  return { data, errors };
}

export type TextsResponse = { data: SiteTexts; version: string | null; updatedBy: string };
