import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { AuditController } from "./audit/audit.controller.js";
import { AuthController } from "./auth/auth.controller.js";
import { CargoController, TrackingController } from "./cargo/cargo.controller.js";
import { CargoService } from "./cargo/cargo.service.js";
import { AuthService } from "./auth/auth.service.js";
import { SessionGuard } from "./auth/session.guard.js";
import { SessionService } from "./auth/session.service.js";
import { CoreModule } from "./common/core.module.js";
import { ContentController, PartnersController, PublicContentController, SettingsController, SiteContentController, TextsController } from "./content/content.controller.js";
import { PartnersService } from "./content/partners.service.js";
import { ContentService } from "./content/content.service.js";
import { SettingsService } from "./content/settings.service.js";
import { SiteService } from "./content/site.service.js";
import { InternalKeyGuard } from "./common/internal-key.guard.js";
import { CaptchaService } from "./forms/captcha.service.js";
import { FormsController } from "./forms/forms.controller.js";
import { FormsService } from "./forms/forms.service.js";
import { FleetController } from "./fleet/fleet.controller.js";
import { FleetService } from "./fleet/fleet.service.js";
import { PermissionsController } from "./permissions/permissions.controller.js";
import { PermissionsService } from "./permissions/permissions.service.js";
import { TextsService } from "./content/texts.service.js";
import { HealthController } from "./health/health.controller.js";
import { UsersController } from "./users/users.controller.js";
import { UsersService } from "./users/users.service.js";

@Module({
  imports: [CoreModule],
  controllers: [HealthController, AuthController, UsersController, AuditController, FormsController, ContentController, SiteContentController, SettingsController, PublicContentController, CargoController, TrackingController, TextsController, FleetController, PermissionsController, PartnersController],
  providers: [
    AuthService, SessionService, UsersService, CaptchaService, FormsService, ContentService, SiteService, SettingsService, CargoService, TextsService, FleetService, PermissionsService, PartnersService,
    // a ordem importa: primeiro a chave interna, depois a sessão
    { provide: APP_GUARD, useClass: InternalKeyGuard },
    { provide: APP_GUARD, useClass: SessionGuard },
  ],
})
export class AppModule {}
