/* Menu e atalhos do portal. O menu lateral, a página inicial e a tela de permissões usam a mesma lista,
   então a prévia do administrador não tem como ficar diferente do que a pessoa vê. */
import { Activity, Calculator, Container, FileText, House, Images, LayoutPanelTop, MapPin, Newspaper, PackagePlus, PackageSearch, Phone, ShieldCheck, Truck, UserPlus, UserRound, Users } from "lucide-react";
import type { Area, Role } from "@hr/shared";

export type Item = { href: string; label: string; icon: typeof House };
export type Action = Item & { hint: string };

const areaItems: Record<Area, Item> = {
  cargas: { href: "/portal/cargas", label: "Cargas", icon: PackageSearch },
  frota: { href: "/portal/frota", label: "Frota", icon: Truck },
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
    { title: "Operação", items: pick("cargas", "frota") },
    { title: "Conteúdo do site", items: pick("noticias", "imagens", "partes", "textos", "contatos") },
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
    { area: "cargas", label: "Nova carga", hint: "Cadastrar e gerar o código", href: "/portal/cargas/nova", icon: PackagePlus },
    { area: "cargas", label: "Cargas", hint: "Buscar e registrar andamento", href: "/portal/cargas", icon: PackageSearch },
    { area: "frota", label: "Frota", hint: "Placas, modelos e situação", href: "/portal/frota", icon: Container },
    { area: "noticias", label: "Nova notícia", hint: "Escrever para o HR NEWS", href: "/portal/conteudo/noticias/nova", icon: Newspaper },
    { area: "textos", label: "Textos e números", hint: "Missão, valores, números e frase", href: "/portal/conteudo/textos", icon: FileText },
    { area: "partes", label: "Partes do site", hint: "Topo, depoimentos e galerias", href: "/portal/conteudo/site", icon: LayoutPanelTop },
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
      { label: "Consultar carga", hint: "Com o código e o CNPJ ou CPF", href: "/rastreamento", icon: PackageSearch },
      { label: "Cotação Online", hint: "Abrir o formulário do site", href: "/cotacao-online", icon: Calculator },
      { label: "Unidades e contatos", hint: "Endereços e telefones", href: "/onde-estamos", icon: MapPin },
    );
  }
  actions.push({ label: "Meu perfil", hint: "Senha e aparelhos conectados", href: "/portal/perfil", icon: UserRound });
  return actions;
}
