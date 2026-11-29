"use client";

import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useActionState, useId, useState } from "react";
import { formatPlate, isTrailer, normalizePlate, vehicleStatuses, vehicleStatusKeys, vehicleTypes, vehicleTypeKeys, type Vehicle, type VehicleStatus } from "@hr/shared";
import { removeVehicle, saveVehicle } from "@/lib/auth/fleet-actions";
import type { FormState } from "@/lib/auth/shared";
import { Notice, SubmitButton, TextField } from "../auth/fields";
import { useConfirmSubmit } from "../confirm";

const empty: FormState = {};
const tone: Record<VehicleStatus, string> = { disponivel: "bg-leaf/40 text-night", em_viagem: "bg-sky-200 text-sky-950", manutencao: "bg-amber-200 text-amber-900", inativo: "bg-ink/10 text-ink/60" };

/** Placa desenhada como a de verdade, para bater o olho e achar. */
export function Plate({ plate }: { plate: string }) {
  return (
    <span translate="no" className="notranslate inline-block overflow-hidden rounded-sm border-2 border-night bg-white text-center align-middle">
      <span aria-hidden className="block bg-blue-800 px-2 text-[8px] font-bold uppercase leading-3 tracking-[0.3em] text-white">Brasil</span>
      <span className="block px-2.5 font-mono text-lg font-extrabold leading-7 tracking-wider text-night">{formatPlate(plate)}</span>
    </span>
  );
}

function Select({ label, name, defaultValue, options, error }: { label: string; name: string; defaultValue: string; options: [string, string][]; error?: string }) {
  const id = useId();
  return (
    <div>
      <div className="relative">
        <select id={id} name={name} defaultValue={defaultValue} className={`field peer cursor-pointer ${error ? "!border-red-500" : ""}`}>
          {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
        <label htmlFor={id} className="field-label">{label}</label>
      </div>
      {error && <p className="pl-2 pt-1.5 text-sm font-bold text-red-600">{error}</p>}
    </div>
  );
}

function VehicleForm({ vehicle, onClose }: { vehicle?: Vehicle; onClose: () => void }) {
  const [state, action] = useActionState(saveVehicle, empty);
  const [seen, setSeen] = useState({ stamp: 0, version: 0 });
  if ((state.stamp ?? 0) !== seen.stamp) setSeen({ stamp: state.stamp ?? 0, version: seen.version + 1 });
  const notesId = useId();
  // depois de um erro volta o que foi digitado; um cadastro novo com sucesso limpa o formulário
  const v = state.error ? state.values : undefined;
  const value = (key: "plate" | "brand" | "model" | "year" | "type" | "status" | "notes", fallback = "") =>
    v?.[key] ?? (vehicle ? String(vehicle[key] || "") : fallback);
  return (
    <form action={action} className="panel space-y-4 bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="display text-2xl">{vehicle ? `Editar ${formatPlate(vehicle.plate)}` : "Novo veículo"}</h2>
        <button type="button" onClick={onClose} aria-label="Fechar formulário" className="grid size-9 cursor-pointer place-items-center border border-ink/20 hover:bg-night hover:text-white"><X className="size-4" aria-hidden /></button>
      </div>
      <Notice error={state.error} success={state.success} stamp={state.stamp} />
      {vehicle && <input type="hidden" name="id" value={vehicle.id} />}
      <div key={seen.version} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <TextField label="Placa" name="plate" required maxLength={8} placeholder=" " autoCapitalize="characters" defaultValue={value("plate")} error={state.fields?.plate} />
          <Select label="Tipo" name="type" defaultValue={value("type", "cavalo")} options={vehicleTypeKeys.map((k) => [k, vehicleTypes[k]])} error={state.fields?.type} />
          <Select label="Situação" name="status" defaultValue={value("status", "disponivel")} options={vehicleStatusKeys.map((k) => [k, vehicleStatuses[k]])} />
          <TextField label="Marca" name="brand" required maxLength={40} defaultValue={value("brand")} error={state.fields?.brand} />
          <TextField label="Modelo" name="model" required maxLength={60} defaultValue={value("model")} error={state.fields?.model} />
          <TextField label="Ano (opcional)" name="year" inputMode="numeric" pattern="\d{4}" maxLength={4} defaultValue={value("year")} error={state.fields?.year} />
        </div>
        <div className="relative">
          <textarea id={notesId} name="notes" rows={2} maxLength={500} defaultValue={value("notes")} className="field peer min-h-20 resize-y" />
          <label htmlFor={notesId} className="field-label">Observação interna (opcional)</label>
        </div>
      </div>
      <SubmitButton>{vehicle ? "Salvar veículo" : "Cadastrar veículo"}</SubmitButton>
    </form>
  );
}

export function FleetManager({ vehicles }: { vehicles: Vehicle[] }) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<VehicleStatus | "">("");
  const [removal, remove, removing] = useActionState(removeVehicle, empty);
  const confirmSubmit = useConfirmSubmit();

  const term = query.trim().toLowerCase();
  const plateTerm = normalizePlate(query);
  const shown = vehicles.filter(
    (v) => (!status || v.status === status) && (!term || (plateTerm && v.plate.includes(plateTerm)) || `${v.brand} ${v.model}`.toLowerCase().includes(term)),
  );
  const current = typeof editing === "number" ? vehicles.find((v) => v.id === editing) : undefined;

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Filtrar por situação" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {vehicleStatusKeys.map((key) => (
          <button key={key} type="button" aria-pressed={status === key} onClick={() => setStatus(status === key ? "" : key)} className={`cursor-pointer border-l-4 bg-white p-4 text-left transition ${status === key ? "border-night ring-2 ring-night" : "border-brand hover:shadow-lg"}`}>
            <span className="display block text-3xl tabular-nums">{vehicles.filter((v) => v.status === key).length}</span>
            <span className="text-sm font-semibold text-ink/65">{vehicleStatuses[key]}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => setEditing("new")} className="inline-flex cursor-pointer items-center gap-2 bg-brand px-6 py-3.5 font-extrabold text-white transition hover:bg-night"><Plus className="size-5" aria-hidden /> Novo veículo</button>
        <label className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink/45" aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por placa, marca ou modelo" aria-label="Buscar veículo" className="h-full w-full border border-ink/15 bg-white py-3 pl-11 pr-4 outline-none focus:border-brand" />
        </label>
      </div>

      {(editing === "new" || current) && <VehicleForm key={editing} vehicle={current} onClose={() => setEditing(null)} />}

      <Notice error={removal.error} success={removal.success} stamp={removal.stamp} />
      {shown.length === 0 && <p className="bg-white p-6 text-ink/55">{vehicles.length ? "Nenhum veículo com esse filtro." : "Nenhum veículo cadastrado ainda."}</p>}
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((v) => (
          <li key={v.id} className={`flex flex-col gap-3 border bg-white p-4 ${editing === v.id ? "border-brand ring-2 ring-brand/30" : "border-ink/10"}`}>
            <div className="flex items-start justify-between gap-3">
              <Plate plate={v.plate} />
              <span className={`px-3 py-1 text-xs font-extrabold ${tone[v.status]}`}>{vehicleStatuses[v.status]}</span>
            </div>
            <div className="flex-1">
              <p className="font-bold leading-tight">{v.brand} {v.model}</p>
              <p className="text-sm text-ink/60">{vehicleTypes[v.type]}{v.year ? ` · ${v.year}` : ""}{isTrailer(v.type) ? " · implemento" : ""}</p>
              {v.notes && <p className="mt-2 whitespace-pre-line break-words text-sm">{v.notes}</p>}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(v.id)} className="flex flex-1 cursor-pointer items-center justify-center gap-2 bg-night py-2.5 text-xs font-extrabold text-white hover:bg-brand"><Pencil className="size-3.5" aria-hidden /> Editar</button>
              <form action={remove}>
                <input type="hidden" name="id" value={v.id} />
                <button disabled={removing} onClick={confirmSubmit({ title: "Excluir este veículo?", message: `${formatPlate(v.plate)} sai do cadastro. Se já foi usado em alguma carga, marque como “Inativo”.`, action: "Excluir veículo" })} aria-label={`Excluir ${formatPlate(v.plate)}`} className="grid size-9 cursor-pointer place-items-center border border-red-300 text-red-700 hover:bg-red-600 hover:text-white"><Trash2 className="size-4" /></button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
