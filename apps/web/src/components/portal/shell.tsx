"use client";

import { motion, MotionConfig } from "motion/react";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import { roleLabels, type Area, type Role } from "@hr/shared";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { logout } from "@/lib/auth/actions";
import { ConfirmProvider } from "../confirm";
import { menuFor } from "./menu";

type User = { name: string; department: string; role: Role };
type Props = { user: User; areas: Area[]; children: React.ReactNode };

function Sidebar({ user, areas, pathname, onNavigate }: { user: User; areas: Area[]; pathname: string; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-night text-white">
      <Link href="/portal" aria-label="Início do portal" onClick={onNavigate} className="mx-5 mt-5 block self-start bg-white px-3 py-2">
        <Image src="/brand/logo.png" alt="HR da Amazônia" width={150} height={42} preload />
      </Link>

      <nav aria-label="Portal" className="mt-4 min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {menuFor(user.role, areas).map((group) => (
          <div key={group.title} className="mt-5">
            <p className="px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white/45">{group.title}</p>
            <ul className="mt-1.5 space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href || (item.href !== "/portal" && pathname.startsWith(`${item.href}/`));
                return (
                  <li key={item.href}>
                    <Link href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 border-l-4 px-3 py-2.5 text-sm font-bold transition-colors ${active ? "border-leaf bg-white/10 text-white" : "border-transparent text-white/70 hover:bg-white/5 hover:text-white"}`}>
                      <item.icon className={`size-4.5 shrink-0 ${active ? "text-leaf" : ""}`} aria-hidden />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center bg-leaf font-display text-lg font-extrabold uppercase text-night">{user.name.trim().charAt(0)}</span>
          <p className="min-w-0 leading-tight">
            <strong className="block truncate text-sm">{user.name}</strong>
            <span className="block truncate text-xs text-white/60">{user.department} · {roleLabels[user.role]}</span>
          </p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link href="/" className="flex items-center justify-center gap-2 border border-white/20 px-2 py-2.5 text-xs font-bold hover:border-leaf hover:text-leaf">
            <ExternalLink className="size-4" aria-hidden /> Ver o site
          </Link>
          <form action={logout}>
            <button type="submit" className="flex w-full cursor-pointer items-center justify-center gap-2 bg-leaf px-2 py-2.5 text-xs font-extrabold text-night transition-colors hover:bg-white">
              <LogOut className="size-4" aria-hidden /> Sair
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function PortalShell({ user, areas, children }: Props) {
  const pathname = usePathname();
  // <dialog> nativo: prende o foco no menu aberto e fecha com Esc
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();

  useEffect(() => {
    drawer.current?.close();
  }, [pathname]);

  // se a tela alargar (celular girado), o menu fixo assume e a gaveta fecha
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const onChange = () => wide.matches && drawer.current?.close();
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ConfirmProvider>
        <div className="portal min-h-svh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="sticky top-0 hidden h-svh lg:block">
            <Sidebar user={user} areas={areas} pathname={pathname} />
          </aside>

          <header className="sticky top-0 z-40 flex items-center gap-3 bg-night px-4 py-3 text-white lg:hidden">
            <Link href="/portal" aria-label="Início do portal" className="bg-white px-2 py-1.5">
              <Image src="/brand/logo.png" alt="HR da Amazônia" width={120} height={33} preload />
            </Link>
            <button type="button" onClick={() => drawer.current?.showModal()} className="ml-auto flex cursor-pointer items-center gap-2 bg-leaf px-4 py-2.5 text-sm font-extrabold text-night">
              <Menu className="size-5" aria-hidden /> Menu
            </button>
          </header>

          <dialog ref={drawer} aria-label="Menu do portal" onClick={(event) => event.target === event.currentTarget && close()} className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-night p-0 backdrop:bg-black/60">
            <div className="relative h-full">
              <button type="button" onClick={close} aria-label="Fechar menu" className="absolute right-2 top-2 z-10 grid size-10 cursor-pointer place-items-center bg-white/10 text-white">
                <X className="size-5" aria-hidden />
              </button>
              <Sidebar user={user} areas={areas} pathname={pathname} onNavigate={close} />
            </div>
          </dialog>

          <main id="conteudo" className="min-w-0 overflow-x-clip px-4 pb-16 sm:px-8">
            <motion.div key={pathname} className="mx-auto max-w-6xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
              {children}
            </motion.div>
          </main>
        </div>
      </ConfirmProvider>
    </MotionConfig>
  );
}
