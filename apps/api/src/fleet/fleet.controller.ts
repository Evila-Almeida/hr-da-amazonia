import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post } from "@nestjs/common";
import { Areas, Auth, Client, type AuthContext, type ClientInfo } from "../common/decorators.js";
import { VehicleDto } from "./dto.js";
import { FleetService } from "./fleet.service.js";

@Areas("frota")
@Controller("fleet")
export class FleetController {
  constructor(private readonly service: FleetService) {}

  /** Quem lança cargas também precisa da lista, para escolher a placa. */
  @Areas("frota", "cargas")
  @Get()
  list() {
    return this.service.list();
  }

  @Post()
  create(@Auth() auth: AuthContext, @Body() body: VehicleDto, @Client() client: ClientInfo) {
    return this.service.create(auth, body, client);
  }

  @Patch(":id") @HttpCode(204)
  update(@Auth() auth: AuthContext, @Param("id", ParseIntPipe) id: number, @Body() body: VehicleDto, @Client() client: ClientInfo) {
    return this.service.update(auth, id, body, client);
  }

  @Delete(":id") @HttpCode(204)
  remove(@Auth() auth: AuthContext, @Param("id", ParseIntPipe) id: number, @Client() client: ClientInfo) {
    return this.service.remove(auth, id, client);
  }
}
