import { Injectable } from "@nestjs/common";
import { formatPlate, isTrailer, isValidPlate, normalizePlate, type Vehicle } from "@hr/shared";
import { AuditService } from "../common/audit.service.js";
import type { AuthContext, ClientInfo } from "../common/decorators.js";
import { fail } from "../common/errors.js";
import { Prisma, type Vehicle as VehicleRow } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { VehicleDto } from "./dto.js";

const toVehicle = (v: VehicleRow): Vehicle => ({
  id: v.id, plate: v.plate, type: v.type, brand: v.brand, model: v.model, year: v.year ?? 0, status: v.status, notes: v.notes,
  updatedAt: v.updatedAt.toISOString(), updatedBy: v.updatedBy,
});

const duplicated = () => fail(409, "Já existe um veículo com essa placa.", { fields: { plate: "Placa já cadastrada." } });

@Injectable()
export class FleetService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async list(): Promise<Vehicle[]> {
    return (await this.prisma.vehicle.findMany({ orderBy: { plate: "asc" } })).map(toVehicle);
  }

  private validate(input: VehicleDto) {
    const fields: Record<string, string> = {};
    const data = {
      plate: normalizePlate(input.plate),
      type: input.type,
      brand: input.brand.trim(),
      model: input.model.trim(),
      year: input.year || null,
      status: input.status,
      notes: input.notes.trim(),
    };
    if (!isValidPlate(data.plate)) fields.plate = "Placa inválida. Use ABC-1234 ou ABC1D23.";
    if (data.brand.length < 2 || data.brand.length > 40) fields.brand = "Informe a marca.";
    if (data.model.length < 1 || data.model.length > 60) fields.model = "Informe o modelo.";
    if (data.year !== null && (data.year < 1970 || data.year > new Date().getFullYear() + 1)) fields.year = "Ano inválido.";
    if (data.notes.length > 500) fields.notes = "Use no máximo 500 caracteres.";
    if (Object.keys(fields).length) throw fail(422, "Revise os campos.", { fields });
    return data;
  }

  async create(auth: AuthContext, input: VehicleDto, client: ClientInfo) {
    const data = this.validate(input);
    try {
      const vehicle = await this.prisma.vehicle.create({ data: { ...data, updatedBy: auth.user.email } });
      await this.audit.log(auth.user.email, "veiculo_criado", client.ip, formatPlate(vehicle.plate));
      return toVehicle(vehicle);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw duplicated();
      throw error;
    }
  }

  async update(auth: AuthContext, id: number, input: VehicleDto, client: ClientInfo) {
    const data = this.validate(input);
    const current = await this.prisma.vehicle.findUnique({ where: { id }, include: { _count: { select: { asVehicle: true, asTrailer: true } } } });
    if (!current) throw fail(404, "Veículo não encontrado.");
    // um caminhão que já está em cargas não pode virar carreta (nem o contrário)
    if (isTrailer(current.type) !== isTrailer(data.type) && current._count.asVehicle + current._count.asTrailer > 0) {
      throw fail(409, "Este veículo está em cargas; não é possível trocar entre caminhão e carreta.", { fields: { type: "Mantenha a mesma categoria." } });
    }
    try {
      await this.prisma.vehicle.update({ where: { id }, data: { ...data, updatedBy: auth.user.email } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw duplicated();
      throw error;
    }
    await this.audit.log(auth.user.email, "veiculo_editado", client.ip, formatPlate(data.plate));
  }

  async remove(auth: AuthContext, id: number, client: ClientInfo) {
    const current = await this.prisma.vehicle.findUnique({ where: { id }, select: { plate: true } });
    if (!current) throw fail(404, "Veículo não encontrado.");
    try {
      await this.prisma.vehicle.delete({ where: { id } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
        throw fail(409, "Este veículo está em uma ou mais cargas. Marque como “Inativo” em vez de excluir.");
      }
      throw error;
    }
    await this.audit.log(auth.user.email, "veiculo_removido", client.ip, formatPlate(current.plate));
  }
}
