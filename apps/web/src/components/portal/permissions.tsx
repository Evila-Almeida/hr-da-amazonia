"use client";

import { Check, Lock } from "lucide-react";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { activeAreaKeys, areaKeys, areas, cleanAreas, defaultRoleAreas, managedRoles, roleLabels, type Area, type ManagedRole, type Role, type RoleAreas } from "@hr/shared";
import { savePermissions } from "@/lib/auth/permission-actions";
import type { FormState } from "@/lib/auth/shared";
import { Notice } from "../auth/fields";
import { actionsFor, menuFor } from "./menu";

const empty: FormState = {};
const groups = [...new Set(activeAreaKeys.map((k) => areas[k].group))];

/** Mostra o menu e os atalhos exatamente como o perfil escolhido vai ver, já com o que ainda não foi salvo. */
function Preview({ role, granted }: { role: Role; granted: Area[] }) {
  return (
    <div className="grid overflow-hidden rounded-sm border border-ink/15 sm:grid-cols-[14rem_minmax(0,1fr)]">
      <div className="bg-night p-4 text-white">
        {menuFor(role, granted).map((group) => (
          <div key={group.title} className="mb-4 last:mb-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">{group.title}</p>
            <ul className="mt-1">
              {group.items.map((item) => (
                <li key={item.href} className="flex items-center gap-2.5 py-1.5 text-sm font-bold text-white/85">
                  <item.icon className="size-4 shrink-0 text-leaf" aria-hidden /> {item.label}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="bg-paper p-4">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-deep">Atalhos da página inicial</p>
        <ul className="mt-3 grid gap-2 xl:grid-cols-2">
          {actionsFor(role, granted).map((action) => (
            <li key={action.href} className="flex items-center gap-3 border border-ink/10 bg-white p-3">
              <span className="grid size-9 shrink-0 place-items-center bg-paper text-brand-deep"><action.icon className="size-5" aria-hidden /></span>
              <span className="min-w-0">
                <strong className="block text-sm leading-tight">{action.label}</strong>
                <span className="block text-xs leading-snug text-ink/60">{action.hint}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function PermissionsEditor({ initial, initialSeen = "marketing" }: { initial: RoleAreas; initialSeen?: Role }) {
  const [value, setValue] = useState(initial);
  const [seen, setSeen] = useState<Role>(initialSeen);
  const [dirty, setDirty] = useState(false);
  const [stamp, setStamp] = useState(0);
  const [state, action, pending] = useActionState(savePermissions, empty);

  if ((state.stamp ?? 0) !== stamp) {
    setStamp(state.stamp ?? 0);
    if (state.success) setDirty(false);
  }

  const toggle = (role: ManagedRole, area: Area) => {
    setValue((v) => ({ ...v, [role]: cleanAreas(v[role].includes(area) ? v[role].filter((a) => a !== area) : [...v[role], area]) }));
    setSeen(role);
    setDirty(true);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData();
    form.set("data", JSON.stringify(value));
    startTransition(() => action(form));
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="panel space-y-5 bg-white p-5 sm:p-6">
        <h2 className="display text-2xl">O que cada perfil pode fazer</h2>
        <Notice error={state.error} success={state.success} stamp={state.stamp} />
        <div className="space-y-6">
          {groups.map((group) => (
            <fieldset key={group}>
              <legend className="inline-block bg-night px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">{group}</legend>
              <ul className="mt-2 divide-y divide-ink/10">
                {activeAreaKeys.filter((k) => areas[k].group === group).map((area) => (
                  <li key={area} className="grid items-center gap-3 py-3 lg:grid-cols-[minmax(0,1fr)_27rem]">
                    <div>
                      <p className="font-bold">{areas[area].label}</p>
                      <p className="text-sm text-ink/60">{areas[area].hint}</p>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {managedRoles.map((role) => (
                        <label key={role} className="flex cursor-pointer items-center justify-center gap-2 border border-ink/15 px-2 py-2.5 text-center text-xs font-bold transition-colors has-checked:border-brand has-checked:bg-leaf/25 sm:text-sm">
                          <input type="checkbox" checked={value[role].includes(area)} onChange={() => toggle(role, area)} aria-label={`${roleLabels[role]}: ${areas[area].label}`} className="size-4 shrink-0 accent-brand" />
                          {roleLabels[role]}
                        </label>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </fieldset>
          ))}
        </div>
        <p className="flex items-start gap-3 bg-paper p-4 text-sm">
          <Lock className="mt-0.5 size-4 shrink-0 text-brand-deep" aria-hidden />
          <span>O <strong>Administrador</strong> pode tudo. Usuários, permissões e atividades são só dele e não podem ser liberados para outros perfis. A mudança vale na hora, mesmo para quem já está conectado.</span>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button disabled={pending || !dirty} className="inline-flex cursor-pointer items-center gap-2 bg-brand px-6 py-3 font-extrabold text-white transition hover:bg-night disabled:cursor-default disabled:opacity-50">
            <Check className="size-4" aria-hidden /> {pending ? "Salvando..." : "Salvar permissões"}
          </button>
          <button type="button" onClick={() => { setValue(defaultRoleAreas); setDirty(true); }} className="cursor-pointer border border-ink/20 px-5 py-3 text-sm font-extrabold hover:bg-paper">Voltar ao padrão</button>
          {dirty && <span role="status" className="text-sm font-bold text-amber-700">Há alterações não salvas.</span>}
        </div>
      </form>

      <section aria-labelledby="como-aparece" className="panel bg-white p-5 sm:p-6">
        <h2 id="como-aparece" className="display text-2xl">Como o portal aparece para</h2>
        <div role="group" aria-label="Escolher perfil" className="my-4 flex flex-wrap gap-2">
          {(["admin", ...managedRoles] as Role[]).map((role) => (
            <button key={role} type="button" aria-pressed={seen === role} onClick={() => setSeen(role)} className={`cursor-pointer px-5 py-2.5 text-sm font-extrabold transition-colors ${seen === role ? "bg-night text-white" : "border border-ink/20 hover:bg-paper"}`}>
              {roleLabels[role]}
            </button>
          ))}
        </div>
        <Preview role={seen} granted={seen === "admin" ? areaKeys : value[seen]} />
      </section>
    </div>
  );
}
