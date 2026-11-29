import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { vehicleTypes, type CargoDetail, type Vehicle } from "@hr/shared";
import { Plate } from "@/components/portal/fleet";
import { CargoEventForm, CargoForm, CargoHistory, DeleteCargo, ShareCode } from "@/components/portal/cargo";
import { PageTitle } from "@/components/portal/ui";
import { apiData, requireArea } from "@/lib/auth/session";
import { unitCities } from "@/lib/cities";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Carga" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ nova?: string }> };

export default async function CargoPage({ params, searchParams }: Props) {
  await requireArea("cargas");
  const [{ id }, { nova }] = await Promise.all([params, searchParams]);
  if (!/^\d{1,9}$/.test(id)) notFound();
  const [cargo, vehicles, { branches }] = await Promise.all([apiData<CargoDetail>(`/cargo/${id}`), apiData<Vehicle[]>("/fleet"), getSettings()]);
  const units = unitCities(branches);
  const assigned = [cargo.vehicleId, cargo.trailerId].flatMap((vehicleId) => vehicles.filter((v) => v.id === vehicleId));
  return (
    <>
      <PageTitle eyebrow={cargo.customerName} title={cargo.code} />
      <Link href="/portal/cargas" className="mb-5 flex w-fit items-center gap-1 text-sm font-bold hover:text-brand"><ArrowLeft className="size-4" aria-hidden /> Todas as cargas</Link>
      {nova && <p role="status" className="mb-4 rounded-sm bg-leaf/30 p-4 font-bold">Carga cadastrada. Envie o código ao cliente.</p>}
      <div className="mb-6"><ShareCode code={cargo.code} /></div>
      {assigned.length > 0 && (
        <ul aria-label="Veículos desta carga" className="mb-6 flex flex-wrap gap-3">
          {assigned.map((v) => (
            <li key={v.id} className="flex items-center gap-4 border border-ink/10 bg-white p-4">
              <Plate plate={v.plate} />
              <span>
                <strong className="block leading-tight">{v.brand} {v.model}</strong>
                <span className="text-sm text-ink/60">{vehicleTypes[v.type]}{v.year ? ` · ${v.year}` : ""}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="space-y-6">
        <CargoEventForm key={cargo.id} cargo={cargo} units={units} />
        <CargoHistory cargoId={cargo.id} events={cargo.events} />
        <CargoForm cargo={cargo} vehicles={vehicles} units={units} />
        <DeleteCargo id={cargo.id} code={cargo.code} />
      </div>
    </>
  );
}
