import { Injectable } from "@nestjs/common";
import { defaultTexts, validateTexts, type TextsResponse } from "@hr/shared";
import { AuditService } from "../common/audit.service.js";
import type { AuthContext, ClientInfo } from "../common/decorators.js";
import { fail } from "../common/errors.js";
import { PrismaService } from "../prisma/prisma.service.js";

const CONFLICT = "Outra pessoa salvou os textos enquanto você editava. Recarregue a página e refaça sua alteração.";

@Injectable()
export class TextsService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  /** Enquanto ninguém salvar, valem os textos que o site já exibia. */
  async get(): Promise<TextsResponse> {
    const row = await this.prisma.siteTexts.findUnique({ where: { id: 1 } });
    if (!row) return { data: defaultTexts, version: null, updatedBy: "" };
    return { data: validateTexts(row.data).data, version: row.updatedAt.toISOString(), updatedBy: row.updatedBy };
  }

  /** `version` é a que a pessoa abriu: impede que uma edição apague a outra sem ninguém perceber. */
  async save(auth: AuthContext, input: unknown, version: string | null, client: ClientInfo): Promise<TextsResponse> {
    const { data, errors } = validateTexts(input);
    if (Object.keys(errors).length) throw fail(422, "Revise os campos destacados.", { fields: errors });

    const row = await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(7425)`;
      const current = await tx.siteTexts.findUnique({ where: { id: 1 }, select: { updatedAt: true } });
      if ((current?.updatedAt.toISOString() ?? null) !== version) throw fail(409, CONFLICT);
      const values = { data, updatedBy: auth.user.email, updatedAt: new Date() };
      return tx.siteTexts.upsert({ where: { id: 1 }, create: { id: 1, ...values }, update: values });
    });
    await this.audit.log(auth.user.email, "textos_editados", client.ip, "Textos e números do site");
    return { data, version: row.updatedAt.toISOString(), updatedBy: row.updatedBy };
  }
}
