import { Body, Controller, Get, Put } from "@nestjs/common";
import { AdminOnly, Auth, Client, type AuthContext, type ClientInfo } from "../common/decorators.js";
import { PermissionsDto } from "./dto.js";
import { PermissionsService } from "./permissions.service.js";

/** Só o administrador vê e muda o que cada perfil pode fazer. */
@AdminOnly()
@Controller("permissions")
export class PermissionsController {
  constructor(private readonly service: PermissionsService) {}

  @Get()
  read() {
    return this.service.read();
  }

  @Put()
  save(@Auth() auth: AuthContext, @Body() body: PermissionsDto, @Client() client: ClientInfo) {
    return this.service.save(auth, body, client);
  }
}
