"use server";
/* Só o administrador. A API confere o perfil. */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cleanAreas, managedRoles } from "@hr/shared";
import { api } from "../api";
import type { FormState } from "./shared";

export async function savePermissions(_: FormState, form: FormData): Promise<FormState> {
  let input: Record<string, unknown>;
  try {
    input = JSON.parse(String(form.get("data") ?? "").slice(0, 4_000));
  } catch {
    return { error: "Não foi possível ler os dados. Recarregue a página.", stamp: Date.now() };
  }
  const body = Object.fromEntries(managedRoles.map((role) => [role, cleanAreas(input?.[role])]));
  const result = await api("/permissions", { method: "PUT", body });
  if (!result.ok) {
    if (result.status === 401) redirect("/login");
    if (result.status === 403) redirect("/portal");
    return { error: result.error.message, stamp: Date.now() };
  }
  revalidatePath("/portal", "layout");
  return { success: "Permissões salvas. Já estão valendo.", stamp: Date.now() };
}
