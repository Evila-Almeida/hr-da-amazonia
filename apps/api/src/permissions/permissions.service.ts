import { Injectable } from "@nestjs/common";
import { areaKeys, areas, cleanAreas, defaultRoleAreas, managedRoles, roleLabels, type Area, type PermissionsResponse, type Role, type RoleAreas } from "@hr/shared";
import { AuditService } from "../common/audit.service.js";
import type { AuthContext, ClientInfo } from "../common/decorators.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { PermissionsDto } from "./dto.js";

@Injectable()
export class PermissionsService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  /** Lido do banco a cada pedido: tirar uma permissão vale na hora, sem a pessoa sair e entrar. */
  async areasFor(role: Role): Promise<Area[]> {
    if (role === "admin") return [...areaKeys];
    const row = await this.prisma.rolePermission.findUnique({ where: { role } });
    return row ? cleanAreas(row.areas) : [...defaultRoleAreas[role]];
  }

  async read(): Promise<PermissionsResponse> {
    const rows = await this.prisma.rolePermission.findMany({ orderBy: { updatedAt: "desc" } });
    const result = {} as RoleAreas;
    for (const role of managedRoles) {
      const row = rows.find((r) => r.role === role);
      result[role] = row ? cleanAreas(row.areas) : [...defaultRoleAreas[role]];
    }
    return { roles: result, updatedBy: rows[0]?.updatedBy ?? "", updatedAt: rows[0]?.updatedAt.toISOString() ?? null };
  }

  async save(auth: AuthContext, input: PermissionsDto, client: ClientInfo): Promise<PermissionsResponse> {
    // só os perfis conhecidos são gravados: o administrador não tem linha e não pode ser limitado
    await this.prisma.$transaction(
      managedRoles.map((role) => {
        const values = { areas: cleanAreas(input[role]), updatedBy: auth.user.email, updatedAt: new Date() };
        return this.prisma.rolePermission.upsert({ where: { role }, create: { role, ...values }, update: values });
      }),
    );
    const summary = managedRoles.map((r) => `${roleLabels[r]}: ${cleanAreas(input[r]).map((a) => areas[a].label).join(", ") || "nada"}`).join(" | ");
    await this.audit.log(auth.user.email, "permissoes_editadas", client.ip, summary);
    return this.read();
  }
}
