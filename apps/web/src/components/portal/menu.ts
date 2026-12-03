/* Menu e atalhos do portal. O menu lateral, a página inicial e a tela de permissões usam a mesma lista,
   então a prévia do administrador não tem como ficar diferente do que a pessoa vê. */
import { Activity, Building2, Calculator, FileText, House, Images, LayoutPanelTop, MapPin, Newspaper, PackageSearch, Phone, ShieldCheck, Truck, UserPlus, UserRound, Users } from "lucide-react";
import type { Area, Role } from "@hr/shared";
import { trackingPortalUrl } from "@/lib/content";

export type Item = { href: string; label: string; icon: typeof House };
export type Action = Item & { hint: string };

const areaItems: Record<Area, Item> = {
  // cargas e frota foram retiradas do portal: as telas não existem mais
  cargas: { href: "/portal", label: "Cargas", icon: PackageSearch },
  frota: { href: "/portal", label: "Frota", icon: Truck },
  // fora do menu: o HR NEWS foi retirado do site
  noticias: { href: "/portal/conteudo/noticias", label: "Notícias", icon: Newspaper },
  imagens: { href: "/portal/conteudo/imagens", label: "Imagens", icon: Images },
  partes: { href: "/portal/conteudo/site", label: "Partes do site", icon: LayoutPanelTop },
  textos: { href: "/portal/conteudo/textos", label: "Textos e números", icon: FileText },
  contatos: { href: "/portal/conteudo/contatos", label: "Contatos e redes", icon: Phone },
};

/** O menu mostra só o que o perfil pode usar. Quem barra o acesso de verdade é o servidor. */
export function menuFor(role: Role, areas: Area[]): { title: string; items: Item[] }[] {
  const pick = (...keys: Area[]) => keys.filter((k) => areas.includes(k)).map((k) => areaItems[k]);
  return [
    { title: "Geral", items: [{ href: "/portal", label: "Início", icon: House }] },
    {
      title: "Conteúdo do site",
      items: [
        ...pick("imagens", "partes", "textos", "contatos"),
        // a página de parceiros usa a mesma permissão das partes do site
        ...(areas.includes("partes") ? [{ href: "/portal/conteudo/parceiros", label: "Empresas parceiras", icon: Building2 }] : []),
      ],
    },
    {
      title: "Administração",
      items: role === "admin"
        ? [
            { href: "/portal/usuarios", label: "Usuários", icon: Users },
            { href: "/portal/permissoes", label: "Permissões", icon: ShieldCheck },
            { href: "/portal/auditoria", label: "Atividades", icon: Activity },
          ]
        : [],
    },
    { title: "Minha conta", items: [{ href: "/portal/perfil", label: "Meu perfil", icon: UserRound }] },
  ].filter((group) => group.items.length > 0);
}

/** As tarefas mais comuns de cada perfil, a um clique. */
export function actionsFor(role: Role, areas: Area[]): Action[] {
  const all: (Action & { area?: Area })[] = [
    { area: "textos", label: "Textos e números", hint: "Missão, valores, números e frase", href: "/portal/conteudo/textos", icon: FileText },
    { area: "partes", label: "Partes do site", hint: "Topo, depoimentos e galerias", href: "/portal/conteudo/site", icon: LayoutPanelTop },
    { area: "partes", label: "Empresas parceiras", hint: "Logos, textos, fotos e visibilidade", href: "/portal/conteudo/parceiros", icon: Building2 },
    { area: "imagens", label: "Imagens", hint: "Enviar e organizar fotos", href: "/portal/conteudo/imagens", icon: Images },
    { area: "contatos", label: "Contatos e redes", hint: "Telefones, WhatsApp e links", href: "/portal/conteudo/contatos", icon: Phone },
  ];
  const actions: Action[] = all.filter((a) => areas.includes(a.area!));
  if (role === "admin") {
    actions.push(
      { label: "Usuários", hint: "Criar e gerenciar acessos", href: "/portal/usuarios", icon: UserPlus },
      { label: "Permissões", hint: "Definir o que cada perfil faz", href: "/portal/permissoes", icon: ShieldCheck },
    );
  } else if (!actions.length) {
    actions.push(
      { label: "Consultar carga", hint: "Com o código e o CNPJ ou CPF", href: trackingPortalUrl, icon: PackageSearch },
      { label: "Cotação Online", hint: "Abrir o formulário do site", href: "/cotacao-online", icon: Calculator },
      { label: "Unidades e contatos", hint: "Endereços e telefones", href: "/onde-estamos", icon: MapPin },
    );
  }
  actions.push({ label: "Meu perfil", hint: "Senha e aparelhos conectados", href: "/portal/perfil", icon: UserRound });
  return actions;
}
