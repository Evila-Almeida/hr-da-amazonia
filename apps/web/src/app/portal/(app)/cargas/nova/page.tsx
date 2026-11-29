import type { Metadata } from "next";
import Link from "next/link";
import type { Vehicle } from "@hr/shared";
import { CargoForm } from "@/components/portal/cargo";
import { PageTitle } from "@/components/portal/ui";
import { apiData, requireArea } from "@/lib/auth/session";
import { unitCities } from "@/lib/cities";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Nova carga" };

export default async function NewCargoPage() {
  const { areas } = await requireArea("cargas");
  const [vehicles, { branches }] = await Promise.all([apiData<Vehicle[]>("/fleet"), getSettings()]);
  const units = unitCities(branches);
  return (
    <>
      <PageTitle eyebrow="Operação" title="Nova carga" />
      {vehicles.length === 0 && (
        <p className="mb-4 bg-amber-50 p-4 text-sm font-bold text-amber-900">
          Nenhum veículo cadastrado ainda. {areas.includes("frota") ? <Link href="/portal/frota" className="underline underline-offset-2">Cadastrar na Frota</Link> : "Peça a quem cuida da Frota para cadastrar."}
        </p>
      )}
      <CargoForm vehicles={vehicles} units={units} />
    </>
  );
}
