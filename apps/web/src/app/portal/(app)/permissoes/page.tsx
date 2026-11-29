import type { Metadata } from "next";
import type { PermissionsResponse } from "@hr/shared";
import { PermissionsEditor } from "@/components/portal/permissions";
import { PageTitle } from "@/components/portal/ui";
import { apiData, requireAdmin } from "@/lib/auth/session";
import { formatDate } from "@/lib/auth/shared";

export const metadata: Metadata = { title: "Permissões" };

export default async function PermissionsPage() {
  await requireAdmin();
  const permissions = await apiData<PermissionsResponse>("/permissions");
  return (
    <>
      <PageTitle eyebrow="Administração" title="Permissões" />
      <p className="mb-6 text-sm font-semibold text-ink/60">
        {permissions.updatedAt ? `Última alteração em ${formatDate(permissions.updatedAt)} por ${permissions.updatedBy}.` : "Usando o padrão do sistema."}
      </p>
      <PermissionsEditor initial={permissions.roles} />
    </>
  );
}
