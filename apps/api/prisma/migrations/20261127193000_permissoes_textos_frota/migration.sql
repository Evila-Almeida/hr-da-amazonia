-- CreateEnum
CREATE TYPE "VehicleType" AS ENUM ('cavalo', 'truck', 'toco', 'utilitario', 'carreta_bau', 'carreta_aberta', 'carreta_sider', 'porta_conteiner');

-- CreateEnum
CREATE TYPE "VehicleStatus" AS ENUM ('disponivel', 'em_viagem', 'manutencao', 'inativo');

-- AlterTable
ALTER TABLE "shipments" ADD COLUMN     "vehicle_id" INTEGER,
ADD COLUMN     "trailer_id" INTEGER;

-- CreateTable
CREATE TABLE "role_permissions" (
    "role" "Role" NOT NULL,
    "areas" TEXT[],
    "updated_by" TEXT NOT NULL,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("role")
);

-- CreateTable
CREATE TABLE "site_texts" (
    "id" INTEGER NOT NULL,
    "data" JSONB NOT NULL,
    "updated_by" TEXT NOT NULL,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_texts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicles" (
    "id" SERIAL NOT NULL,
    "plate" VARCHAR(7) NOT NULL,
    "type" "VehicleType" NOT NULL,
    "brand" VARCHAR(40) NOT NULL,
    "model" VARCHAR(60) NOT NULL,
    "year" INTEGER,
    "status" "VehicleStatus" NOT NULL DEFAULT 'disponivel',
    "notes" VARCHAR(500) NOT NULL DEFAULT '',
    "updated_by" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vehicles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_plate_key" ON "vehicles"("plate");

-- CreateIndex
CREATE INDEX "shipments_vehicle_id_idx" ON "shipments"("vehicle_id");

-- CreateIndex
CREATE INDEX "shipments_trailer_id_idx" ON "shipments"("trailer_id");

-- AddForeignKey
ALTER TABLE "shipments" ADD CONSTRAINT "shipments_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shipments" ADD CONSTRAINT "shipments_trailer_id_fkey" FOREIGN KEY ("trailer_id") REFERENCES "vehicles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
