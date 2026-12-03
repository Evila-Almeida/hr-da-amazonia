/*
 * Ficha técnica de cada serviço (pelo slug de lib/content.ts). Usada no painel de "Nossos Serviços"
 * e na página de cada serviço, para as duas nunca se contradizerem. Só entram dados já publicados
 * pela empresa: frota, oficina, pátio, armazém, gerenciamento de risco e unidades.
 */
import { Boxes, PackageCheck, Route, Ship, Truck, Warehouse, type LucideIcon } from "lucide-react";

export type Spec = { label: string; value: string };
export type Step = { title: string; text: string };

export type ServiceTech = {
  Icon: LucideIcon;
  /** sigla técnica exibida nos cartões */
  code: string;
  tagline: string;
  /** legenda sobre a foto da página do serviço */
  caption: string;
  specs: Spec[];
  /** os 4 destaques do painel de "Nossos Serviços" */
  features: string[];
  capabilities: string[];
  differentials: string[];
  structure: string;
  coverage: string[];
  idealFor: string[];
  steps: Step[];
};

const OFICINA = "Oficina própria com mecânica, elétrica, pintura, funilaria, tornearia e solda";
const PATIO = "Pátio murado com piso em concreto usinado 35 MPa × 16 cm";
const RISCO = "Gerenciamento de risco e política de frete seguro em toda a rota";
const FROTA = "Frota própria com mais de 300 veículos: cavalos mecânicos, carretas baú, abertas, sider, troller e veículos de apoio operacional.";

export const serviceTech: Record<string, ServiceTech> = {
  "armazenagem-de-mercadorias": {
    Icon: Warehouse, code: "ARM",
    tagline: "Armazenagem de mercadorias com estoque posicionado próximo ao ponto de consumo e integrado à rede de transporte.",
    caption: "Centro de distribuição em Manaus integrado às unidades do país",
    specs: [
      { label: "Centro de distribuição", value: "≈ 10.000 m² em Manaus" },
      { label: "Capacidade", value: "5.000+ posições-pallet" },
      { label: "Prazo de guarda", value: "Curto, médio e longo prazo" },
      { label: "Segurança", value: "Monitoramento eletrônico" },
    ],
    features: ["Armazenagem verticalizada em porta-pallets", "Docas para carga e descarga", "Integração com as unidades da rede", "Vigilância noturna e segurança eletrônica"],
    capabilities: [
      "Guarda temporária de curto, médio e longo prazo, conforme contrato",
      "Armazenagem verticalizada com milhares de posições-pallet",
      "Recebimento, conferência e expedição em docas de carga e descarga",
      "Estoque posicionado próximo ao ponto de consumo do cliente",
    ],
    differentials: [
      "Área coberta por segurança eletrônica e vigilância noturna",
      "Integração direta com transporte rodoviário, fluvial e cabotagem",
      "Galpões de 7.000 m² dentro de uma estrutura própria de mais de 42.000 m²",
    ],
    structure: "Centro de Distribuição e Armazenamento na matriz em Manaus, com galpões cobertos, docas de carga e descarga e área de armazenagem verticalizada, apoiado pelas unidades de distribuição da rede.",
    coverage: ["Manaus (AM) — Centro de Distribuição", "Belém (PA) e Codó (MA)", "Goiânia (GO) e Guarulhos (SP)"],
    idealFor: ["Indústrias do Polo Industrial de Manaus", "Distribuidores e atacadistas", "Estoques de reposição regional", "Cargas em trânsito entre modais"],
    steps: [
      { title: "Recebimento", text: "Descarga em doca, conferência documental e física da mercadoria." },
      { title: "Endereçamento", text: "Alocação em posições-pallet verticalizadas, conforme o contrato." },
      { title: "Guarda", text: "Armazenagem com segurança eletrônica e vigilância noturna." },
      { title: "Expedição", text: "Separação, carregamento e integração com o transporte até o destino." },
    ],
  },
  cabotagem: {
    Icon: Ship, code: "CAB",
    tagline: "Navegação costeira de contêineres entre portos nacionais, com coleta e entrega porta a porta.",
    caption: "Contêineres pela costa brasileira, com coleta e entrega no destino final",
    specs: [
      { label: "Modal principal", value: "Aquaviário (cabotagem)" },
      { label: "Unidade de carga", value: "Contêiner" },
      { label: "Pontas", value: "Coleta e entrega rodoviária" },
      { label: "Escopo", value: "Porta a porta" },
    ],
    features: ["Menor custo unitário por tonelada", "Menor índice de avarias e sinistros", "Menor consumo de combustível e emissões", "Redução da exposição a riscos rodoviários"],
    capabilities: [
      "Coleta da carga no endereço do embarcador",
      "Transporte de contêineres entre portos nacionais",
      "Entrega rodoviária no destino final, porta a porta",
      "Armazenagem intermediária quando necessária",
    ],
    differentials: [
      "Menor custo unitário do serviço contratado",
      "Menor índice de avarias e de sinistros de seguro",
      "Menor consumo de combustível e menor índice de poluição",
      "Redução do desgaste das rodovias e de acidentes nas estradas",
    ],
    structure: "Contêineres no trecho marítimo e frota rodoviária própria nas pontas de coleta e entrega, com armazém em Manaus para consolidação e estoque.",
    coverage: ["Portos da costa brasileira", "Manaus (AM) — matriz", "Pontas rodoviárias a partir das unidades da rede"],
    idealFor: ["Grandes volumes em longas distâncias", "Cargas sensíveis a avarias", "Operações com prazo planejado", "Redução de custo logístico"],
    steps: [
      { title: "Coleta", text: "Retirada da carga no endereço do embarcador e ova do contêiner." },
      { title: "Porto de origem", text: "Transferência rodoviária até o terminal portuário." },
      { title: "Navegação", text: "Trecho marítimo pela costa até o porto de destino." },
      { title: "Entrega", text: "Transporte rodoviário até o destino final, porta a porta." },
    ],
  },
  "cargas-fracionadas": {
    Icon: Boxes, code: "LTL",
    tagline: "Consolidação de cargas de múltiplos embarcadores em um mesmo veículo, com rateio do frete.",
    caption: "Cargas consolidadas no eixo Sudeste–Norte",
    specs: [
      { label: "Modalidade", value: "LTL (carga fracionada)" },
      { label: "Eixo principal", value: "Sudeste → Norte" },
      { label: "Perfil de carga", value: "Volumes abaixo da lotação" },
      { label: "Frete", value: "Compartilhado" },
    ],
    features: ["Consolidação em centros de distribuição", "Custo proporcional ao volume embarcado", "Abastecimento contínuo da Região Norte", "Redespacho para outras localidades"],
    capabilities: [
      "Transporte compartilhado de produtos de diferentes clientes",
      "Consolidação em unidades de distribuição antes da transferência",
      "Atendimento a volumes que não completam uma lotação",
      "Redespacho para outras localidades brasileiras",
    ],
    differentials: [
      "Frete proporcional ao volume embarcado",
      "Saídas regulares no eixo Sudeste–Norte",
      RISCO,
    ],
    structure: "Unidades de distribuição em Guarulhos e Goiânia para consolidação, frota própria na transferência e centro de distribuição em Manaus para desconsolidação e entrega.",
    coverage: ["Guarulhos (SP) e Goiânia (GO) — origem", "Manaus (AM) — destino e distribuição", "Belém (PA) e Codó (MA)"],
    idealFor: ["Reposição de estoque no varejo", "Pequenos e médios embarcadores", "Envios recorrentes de baixo volume", "Abastecimento da Região Norte"],
    steps: [
      { title: "Coleta", text: "Retirada da carga do embarcador na praça atendida." },
      { title: "Consolidação", text: "Agrupamento com cargas de outros clientes na unidade." },
      { title: "Transferência", text: "Viagem no eixo Sudeste–Norte por rodovia e rio." },
      { title: "Distribuição", text: "Desconsolidação e entrega no destino final." },
    ],
  },
  "cargas-fechadas": {
    Icon: Truck, code: "FTL",
    tagline: "Veículo ou contêiner dedicado, com lotação completa e exclusiva para um único embarcador.",
    caption: "Mais de 300 veículos conectando o Polo Industrial de Manaus a todas as regiões do Brasil",
    specs: [
      { label: "Modalidade", value: "FTL (lotação)" },
      { label: "Equipamentos", value: "Baú, aberta, sider, rodotrem" },
      { label: "Frota", value: "300+ veículos" },
      { label: "Exclusividade", value: "Um embarcador por viagem" },
    ],
    features: ["Carregamento direto, sem transbordo", "Menor manuseio e risco de avaria", "Transporte em contêiner ou carreta", "Gerenciamento de risco em toda a rota"],
    capabilities: [
      "Lotação completa e exclusiva em contêiner, carreta aberta, baú ou rodotrem",
      "Projetos industriais e operações dedicadas sob medida",
      "Manutenção preventiva em oficina coberta própria",
      "Carregamento direto, sem transbordo intermediário",
    ],
    differentials: [OFICINA, PATIO, RISCO],
    structure: FROTA,
    coverage: ["Manaus (AM) — matriz Puraquequara", "Guarulhos (SP) e Goiânia (GO)", "Belém (PA) e Codó (MA)", "Boa Vista (RR), Porto Velho (RO) e Fortaleza (CE)"],
    idealFor: ["Cargas industriais de grande volume", "Operações com prazo crítico", "Produtos que exigem menor manuseio", "Contratos de transporte dedicado"],
    steps: [
      { title: "Planejamento", text: "Definição do equipamento, rota e prazo conforme a carga." },
      { title: "Carregamento", text: "Lotação completa e exclusiva no endereço do embarcador." },
      { title: "Viagem monitorada", text: "Gerenciamento de risco e acompanhamento contínuo." },
      { title: "Entrega", text: "Descarga direta no destino, sem transbordo." },
    ],
  },
  "transporte-multimodal": {
    Icon: Route, code: "OTM",
    tagline: "Integração dos modais rodoviário, fluvial e marítimo sob uma única gestão, da origem ao destino.",
    caption: "Estrada, rio e mar em um só contrato",
    specs: [
      { label: "Modais", value: "Rodoviário · fluvial · marítimo" },
      { label: "Experiência", value: "20+ anos em rodo-fluvial" },
      { label: "Frota fluvial", value: "Balsas próprias" },
      { label: "Gestão", value: "Contrato e responsável únicos" },
    ],
    features: ["Coleta, armazenagem e distribuição", "Transbordo entre modais controlado", "Transporte interestadual e intermunicipal", "Redespacho para todo o Brasil"],
    capabilities: [
      "Combinação de trechos rodoviários, fluviais e de cabotagem",
      "Coleta, armazenagem e distribuição das cargas transportadas",
      "Transporte interestadual e intermunicipal",
      "Redespacho para outras localidades brasileiras",
    ],
    differentials: [
      "Balsas próprias no trecho hidroviário (Tia Mirica e Dona Francisca)",
      "Mais de 20 anos de experiência na solução rodo-fluvial",
      RISCO,
    ],
    structure: `${FROTA} No trecho hidroviário, balsas próprias com armazém coberto.`,
    coverage: ["Manaus (AM) — hub rodo-fluvial", "Belém (PA), Porto Velho (RO) e Boa Vista (RR)", "Goiânia (GO) e Guarulhos (SP)", "Todo o Brasil por redespacho"],
    idealFor: ["Cargas com origem ou destino na Amazônia", "Rotas sem ligação rodoviária direta", "Operações que exigem um só responsável", "Grandes volumes com custo otimizado"],
    steps: [
      { title: "Coleta", text: "Busca da carga no endereço do cliente, em qualquer praça atendida." },
      { title: "Estrada", text: "Rodovia até o porto, em carreta fechada ou fracionada." },
      { title: "Rio e porto", text: "Balsa ou navio até Manaus, ou cabotagem pela costa." },
      { title: "Armazém e entrega", text: "Estoque em Manaus e distribuição até o destino final." },
    ],
  },
};

export const fallbackTech: ServiceTech = {
  Icon: PackageCheck, code: "HR", tagline: "", caption: "", specs: [], features: [], capabilities: [], differentials: [], structure: "", coverage: [], idealFor: [], steps: [],
};

export const techFor = (slug: string) => serviceTech[slug] ?? fallbackTech;
