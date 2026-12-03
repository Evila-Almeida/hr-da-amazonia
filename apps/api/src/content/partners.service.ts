import { Injectable } from "@nestjs/common";
import { defaultPartners, partnerMediaIds, validatePartners, type PartnersResponse, type SitePartners } from "@hr/shared";
import { AuditService } from "../common/audit.service.js";
import type { AuthContext, ClientInfo } from "../common/decorators.js";
import { fail } from "../common/errors.js";
import { PrismaService } from "../prisma/prisma.service.js";

const CONFLICT = "Outra pessoa salvou as empresas parceiras enquanto você editava. Recarregue a página e refaça sua alteração.";

@Injectable()
export class PartnersService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  /** Enquanto ninguém salvar, vale o modelo inicial (página oculta). */
  async get(): Promise<PartnersResponse> {
    const row = await this.prisma.sitePartners.findUnique({ where: { id: 1 } });
    if (!row) return { data: defaultPartners, version: null, updatedBy: "" };
    return { data: validatePartners(row.data).data, version: row.updatedAt.toISOString(), updatedBy: row.updatedBy };
  }

  /** O que o site mostra: com a página oculta, nada sai daqui. */
  async publicData(): Promise<SitePartners> {
    const { data } = await this.get();
    return data.visible ? data : { ...data, partners: [] };
  }

  async save(auth: AuthContext, input: unknown, version: string | null, client: ClientInfo): Promise<PartnersResponse> {
    const { data, errors } = validatePartners(input);
    const ids = partnerMediaIds(data);
    if (ids.length) {
      const found = new Set((await this.prisma.media.findMany({ where: { id: { in: ids } }, select: { id: true } })).map((m) => m.id));
      data.partners.forEach((p, i) => {
        if (p.logoId && !found.has(p.logoId)) errors[`partners.${i}.logoId`] = "Imagem não encontrada no acervo.";
        if (p.imageIds.some((m) => !found.has(m))) errors[`partners.${i}.imageIds`] = "Alguma foto não está mais no acervo.";
      });
    }
    if (Object.keys(errors).length) throw fail(422, "Revise os campos destacados.", { fields: errors });

    const row = await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(7426)`;
      const current = await tx.sitePartners.findUnique({ where: { id: 1 }, select: { updatedAt: true } });
      if ((current?.updatedAt.toISOString() ?? null) !== version) throw fail(409, CONFLICT);
      const values = { data, updatedBy: auth.user.email, updatedAt: new Date() };
      return tx.sitePartners.upsert({ where: { id: 1 }, create: { id: 1, ...values }, update: values });
    });
    await this.audit.log(auth.user.email, "parceiros_editados", client.ip, data.visible ? "Página visível" : "Página oculta");
    return { data, version: row.updatedAt.toISOString(), updatedBy: row.updatedBy };
  }

  /** Imagem usada na página (para não ser apagada do acervo e para liberar o acesso público). */
  async usesMedia(id: string, onlyVisible: boolean) {
    const { data } = await this.get();
    if (onlyVisible && !data.visible) return false;
    return partnerMediaIds(data).includes(id);
  }
}
