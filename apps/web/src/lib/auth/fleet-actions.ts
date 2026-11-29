"use server";
/* Frota. A API confere a permissão em todas as operações. */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { api, type ApiResult } from "../api";
import type { FormState } from "./shared";

const text = (data: FormData, name: string, max: number) => String(data.get(name) ?? "").slice(0, max);
const toId = (value: FormDataEntryValue | null) => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : 0;
};

function failure<T>(result: Extract<ApiResult<T>, { ok: false }>, values?: Record<string, string>): FormState {
  if (result.status === 401) redirect("/login");
  if (result.status === 403) redirect("/portal");
  return { error: result.error.message, fields: result.error.fields, values, stamp: Date.now() };
}

const refresh = () => {
  revalidatePath("/portal/frota");
  revalidatePath("/portal/cargas", "layout");
};

export async function saveVehicle(_: FormState, data: FormData): Promise<FormState> {
  const id = data.get("id") ? toId(data.get("id")) : 0;
  if (data.get("id") && !id) return { error: "Veículo não encontrado.", stamp: Date.now() };
  const values = {
    plate: text(data, "plate", 10),
    type: text(data, "type", 20),
    brand: text(data, "brand", 60),
    model: text(data, "model", 90),
    year: text(data, "year", 4),
    status: text(data, "status", 20),
    notes: text(data, "notes", 600),
  };
  const year = Number(values.year || 0);
  const body = { ...values, year: Number.isInteger(year) && year >= 0 && year <= 2100 ? year : 1 };
  const result = await api(id ? `/fleet/${id}` : "/fleet", { method: id ? "PATCH" : "POST", body });
  if (!result.ok) return failure(result, values);
  refresh();
  return { success: id ? "Veículo atualizado." : "Veículo cadastrado.", stamp: Date.now() };
}

export async function removeVehicle(_: FormState, data: FormData): Promise<FormState> {
  const id = toId(data.get("id"));
  if (!id) return { error: "Veículo não encontrado.", stamp: Date.now() };
  const result = await api(`/fleet/${id}`, { method: "DELETE" });
  if (!result.ok) return failure(result);
  refresh();
  return { success: "Veículo excluído.", stamp: Date.now() };
}
