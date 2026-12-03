import type { Metadata } from "next";
import { ArrowRight, CalendarClock, ClipboardList, Container, PackageCheck, RadioTower, Route, ShieldCheck, Warehouse } from "lucide-react";
import Link from "next/link";
import { Reveal, SplitText } from "@/components/motion";
import { PageHero } from "@/components/page-hero";
import { ServicesExplorer } from "@/components/services-explorer";
import { services } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

const intro = "Portfólio de serviços logísticos para indústria e comércio — alimentos e bebidas, produtos químicos, varejo, bens duráveis e outros segmentos — com operação integrada da coleta à entrega.";

export const metadata: Metadata = pageMeta({ title: "Nossos Serviços", description: intro, path: "/nossos-servicos" });

const flow = [
  { Icon: ClipboardList, title: "Planejamento", text: "Definição de modal, rota, prazo e nível de serviço conforme a carga." },
  { Icon: PackageCheck, title: "Coleta e consolidação", text: "Recebimento, conferência e consolidação no centro de distribuição." },
  { Icon: Route, title: "Transferência", text: "Trechos rodoviário, fluvial ou de cabotagem sob gestão única." },
  { Icon: Warehouse, title: "Distribuição", text: "Armazenagem, redespacho e entrega programada no destino final." },
];

const differentials = [
  { Icon: ShieldCheck, title: "Gerenciamento de risco", text: "Monitoramento com Buonny e Quadeo e política de frete seguro em todas as operações." },
  { Icon: CalendarClock, title: "Entrega programada", text: "Prazos pré-agendados conforme o nível de serviço contratado e a demanda do cliente." },
  { Icon: RadioTower, title: "Torre de Controle", text: "Acompanhamento de cada embarque, do carregamento à entrega, com atendimento dedicado." },
  { Icon: Container, title: "Frota própria", text: "Mais de 300 veículos rodoviários e balsas próprias para o trecho hidroviário." },
];

export default function NossosServicos() {
  return (
    <>
      <PageHero title="Cada carga, um caminho" eyebrow="Nossos Serviços" image="/fotos/sede-04.jpg" intro={intro} />

      <section className="wrap py-20 sm:py-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-brand-deep">Portfólio</p>
            <SplitText text="Serviços" className="display mt-3 text-5xl sm:text-7xl" />
          </div>
          <p className="max-w-md text-ink/70">Selecione um serviço para ver a ficha técnica: modalidade, equipamentos, abrangência e diferenciais operacionais.</p>
        </div>
        <ServicesExplorer services={services} />
      </section>

      <section aria-labelledby="fluxo" className="bg-night py-20 text-white sm:py-24">
        <div className="wrap">
          <p className="eyebrow text-leaf">Fluxo operacional</p>
          <h2 id="fluxo" className="display mt-3 text-4xl sm:text-6xl">Da coleta à entrega</h2>
          <ol className="relative mt-12 grid gap-6 md:grid-cols-4">
            <span aria-hidden className="absolute left-7 right-7 top-7 hidden h-px bg-gradient-to-r from-leaf via-leaf/40 to-leaf/10 md:block" />
            {flow.map(({ Icon, title, text }, i) => (
              <li key={title} className="group relative">
                <Reveal delay={i * 0.12}>
                  <span className="relative grid size-14 place-items-center rounded-2xl bg-leaf text-night ring-8 ring-night transition duration-500 group-hover:-translate-y-1 group-hover:rotate-6">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <p className="mt-5 text-xs font-extrabold uppercase tracking-widest text-leaf">Etapa {i + 1}</p>
                  <h3 className="mt-1 text-xl font-extrabold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">{text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="diferenciais" className="wrap py-20 sm:py-24">
        <p className="eyebrow text-brand-deep">Em todos os serviços</p>
        <h2 id="diferenciais" className="display mt-3 text-4xl sm:text-6xl">Diferenciais operacionais</h2>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {differentials.map(({ Icon, title, text }, i) => (
            <li key={title} className="h-full">
              <Reveal from="zoom" delay={i * 0.08} className="group h-full rounded-3xl border border-ink/10 bg-white p-6 transition duration-300 hover:-translate-y-1.5 hover:border-brand/40 hover:shadow-xl hover:shadow-night/10">
                <span className="grid size-12 place-items-center rounded-2xl bg-paper text-brand-deep transition duration-500 group-hover:bg-night group-hover:text-leaf">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-5 text-xl font-extrabold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-[2rem] bg-brand-deep p-8 text-white sm:p-10">
          <p className="max-w-xl font-display text-2xl font-extrabold sm:text-3xl">Precisa de uma operação sob medida? Nossa equipe comercial dimensiona a solução.</p>
          <Link href="/cotacao-online" className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-extrabold text-brand-deep transition hover:bg-leaf hover:text-night">
            Solicitar cotação <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
