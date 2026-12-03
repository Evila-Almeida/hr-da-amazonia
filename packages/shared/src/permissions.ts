/* O que cada perfil pode fazer no portal. O administrador define; a API confere em cada rota. */
import { roles, type Role } from "./auth.js";

export const areas = {
  cargas: { label: "Cargas", hint: "Cadastrar cargas e registrar o andamento que o cliente vê", group: "Operação" },
  frota: { label: "Frota", hint: "Cadastrar caminhões e carretas: placa, modelo e situação", group: "Operação" },
  noticias: { label: "Notícias", hint: "Escrever e publicar no HR NEWS", group: "Conteúdo do site" },
  imagens: { label: "Imagens", hint: "Enviar, descrever e apagar fotos do acervo", group: "Conteúdo do site" },
  partes: { label: "Partes do site", hint: "Fotos do topo, depoimentos, clientes e galerias", group: "Conteúdo do site" },
  textos: { label: "Textos e números", hint: "Apresentação, missão, visão, valores, números, cidades e frase", group: "Conteúdo do site" },
  contatos: { label: "Contatos e redes", hint: "Telefones, WhatsApp, redes e unidades", group: "Conteúdo do site" },
} as const;

export type Area = keyof typeof areas;
export const areaKeys = Object.keys(areas) as Area[];
/** Áreas cujas telas saíram do portal: não aparecem mais na tela de permissões. */
export const retiredAreas: readonly Area[] = ["cargas", "frota", "noticias"];
export const activeAreaKeys = areaKeys.filter((a) => !retiredAreas.includes(a));
export const isArea = (value: unknown): value is Area => typeof value === "string" && Object.hasOwn(areas, value);

/** O administrador pode tudo, sempre. Usuários, atividades e permissões são só dele e não podem ser repassados. */
export type ManagedRole = Exclude<Role, "admin">;
export const managedRoles = roles.filter((r): r is ManagedRole => r !== "admin");

export type RoleAreas = Record<ManagedRole, Area[]>;

/** Valem até o administrador salvar outra escolha. */
export const defaultRoleAreas: RoleAreas = {
  marketing: ["noticias", "imagens", "partes", "textos", "contatos"],
  colaborador: [],
};

/** Descarta o que não for área conhecida, remove repetições e mantém sempre a mesma ordem. */
export const cleanAreas = (value: unknown): Area[] => (Array.isArray(value) ? areaKeys.filter((a) => value.includes(a)) : []);

export type PermissionsResponse = { roles: RoleAreas; updatedBy: string; updatedAt: string | null };
