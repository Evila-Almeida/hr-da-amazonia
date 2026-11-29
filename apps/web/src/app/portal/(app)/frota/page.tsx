import type { Metadata } from "next";
import type { Vehicle } from "@hr/shared";
import { FleetManager } from "@/components/portal/fleet";
import { PageTitle } from "@/components/portal/ui";
import { apiData, requireArea } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Frota" };

export default async function FleetPage() {
  await requireArea("frota");
  const vehicles = await apiData<Vehicle[]>("/fleet");
  return (
    <>
      <PageTitle eyebrow="Operação" title="Frota" />
      <FleetManager vehicles={vehicles} />
    </>
  );
}
