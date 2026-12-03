-- O perfil "Operação" saiu do portal junto com as telas de cargas e frota.
-- Quem ainda tiver esse perfil passa a ser Colaborador (sem perder a conta).
UPDATE "users" SET "role" = 'colaborador' WHERE "role" = 'operacao';
DELETE FROM "role_permissions" WHERE "role" = 'operacao';

-- AlterEnum
BEGIN;
CREATE TYPE "Role_new" AS ENUM ('admin', 'marketing', 'colaborador');
ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "users" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TABLE "role_permissions" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TYPE "Role" RENAME TO "Role_old";
ALTER TYPE "Role_new" RENAME TO "Role";
DROP TYPE "public"."Role_old";
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'colaborador';
COMMIT;