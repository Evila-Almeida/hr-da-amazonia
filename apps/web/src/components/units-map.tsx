"use client";

import "leaflet/dist/leaflet.css";
import type { LatLngBoundsExpression, Map as LeafletMap, Marker, TileLayer } from "leaflet";
import { Maximize2, Minimize2, Scan } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Unit } from "@/lib/network";

const TILES = {
  mapa: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  satelite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Imagens &copy; Esri, Maxar, Earthstar Geographics",
  },
} as const;
/** nomes de cidades e fronteiras por cima do satélite */
const LABELS = "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}";

type Layer = keyof typeof TILES;
type Props = { units: Unit[]; active: number | null; onSelect: (index: number) => void; className?: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const svg = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  pin: svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
  clock: svg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
  area: svg('<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/>'),
  phone: svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/>'),
  mail: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
  route: svg('<path d="M3 11 22 2l-9 19-2-8Z"/>'),
};

/** Balão com os dados da unidade (mesmo conteúdo do cartão da lista). */
const popupHtml = (u: Unit) => {
  const place = [u.address, [u.city, u.uf && u.uf !== u.city ? u.uf : ""].filter(Boolean).join(" - ")].filter(Boolean).join(", ");
  const row = (icon: string, html: string, strong = false) => `<li class="${strong ? "is-strong" : ""}">${icon}<span>${html}</span></li>`;
  const route = u.address
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(u.query)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(u.query)}`;
  return `
    <p class="hr-popup__eyebrow">${esc(u.subtitle)}</p>
    <p class="hr-popup__title">${esc(u.title)}</p>
    <ul>
      ${row(ICON.pin, esc(place) + (u.cep ? ` · CEP ${esc(u.cep)}` : ""))}
      ${u.hours ? row(ICON.clock, esc(u.hours)) : ""}
      ${u.area ? row(ICON.area, esc(u.area), true) : ""}
      ${u.phones.length ? row(ICON.phone, u.phones.map(esc).join(" · ")) : ""}
      ${row(ICON.mail, `<a href="mailto:${esc(u.email)}">${esc(u.email)}</a>`)}
    </ul>
    ${u.highlights || (!u.area && u.note) ? `<p class="hr-popup__note">${esc(u.highlights || u.note)}</p>` : ""}
    <div class="hr-popup__actions">
      <a class="hr-popup__primary" href="${route}" target="_blank" rel="noopener noreferrer">${ICON.route}${u.address ? "Traçar rota no Google Maps" : "Ver no Google Maps"}</a>
      <a class="hr-popup__secondary" href="/cotacao-online">Cotar desta unidade</a>
    </div>`;
};

const pinHtml = (u: Unit, on: boolean) =>
  `<div class="hr-pin ${u.kind === "apoio" ? "hr-pin--apoio" : ""} ${on ? "is-active" : ""}"><span>${u.code}</span></div>`;

/** Mapa interativo com todas as unidades: clicar num pino seleciona a unidade; a unidade selecionada recebe zoom. */
export function UnitsMap({ units, active, onSelect, className = "" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const markers = useRef<(Marker | null)[]>([]);
  const base = useRef<TileLayer | null>(null);
  const labels = useRef<TileLayer | null>(null);
  const bounds = useRef<LatLngBoundsExpression | null>(null);
  const L = useRef<typeof import("leaflet") | null>(null);
  const select = useRef(onSelect);
  select.current = onSelect;
  const firstView = useRef(true);
  const flight = useRef(0);
  const [layer, setLayer] = useState<Layer>("mapa");
  const [ready, setReady] = useState(false);
  const [full, setFull] = useState(false);

  // cria o mapa uma vez (o Leaflet só roda no navegador)
  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((leaflet) => {
      if (cancelled || !el.current || map.current) return;
      L.current = leaflet;
      const m = leaflet.map(el.current, { zoomControl: false, scrollWheelZoom: false, attributionControl: true });
      leaflet.control.zoom({ position: "bottomright" }).addTo(m);
      // roda do mouse só depois de clicar no mapa, para não prender a rolagem da página
      m.on("click", () => m.scrollWheelZoom.enable());
      m.on("mouseout", () => m.scrollWheelZoom.disable());
      const points = units.filter((u) => u.lat !== null && u.lng !== null).map((u) => [u.lat!, u.lng!] as [number, number]);
      bounds.current = points.length ? leaflet.latLngBounds(points).pad(0.12) : [[5, -74], [-34, -34]];
      m.fitBounds(bounds.current);
      markers.current = units.map((u, i) => {
        if (u.lat === null || u.lng === null) return null;
        const icon = leaflet.divIcon({ html: pinHtml(u, false), className: "", iconSize: [46, 54], iconAnchor: [23, 54] });
        return leaflet.marker([u.lat, u.lng], { icon, title: u.title, keyboard: true, riseOnHover: true })
          .on("click", () => select.current(i))
          .addTo(m);
      });
      map.current = m;
      setReady(true);
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
    // as unidades vêm do servidor e não mudam enquanto a página está aberta
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // camada Mapa / Satélite
  useEffect(() => {
    const m = map.current, leaflet = L.current;
    if (!ready || !m || !leaflet) return;
    base.current?.remove();
    labels.current?.remove();
    base.current = leaflet.tileLayer(TILES[layer].url, { attribution: TILES[layer].attribution, maxZoom: 19 }).addTo(m);
    labels.current = layer === "satelite" ? leaflet.tileLayer(LABELS, { maxZoom: 19, pane: "overlayPane" }).addTo(m) : null;
  }, [layer, ready]);

  // destaca e aproxima a unidade escolhida
  useEffect(() => {
    const m = map.current, leaflet = L.current;
    if (!ready || !m || !leaflet) return;
    units.forEach((u, i) => {
      const mk = markers.current[i];
      if (!mk) return;
      mk.setIcon(leaflet.divIcon({ html: pinHtml(u, i === active), className: "", iconSize: [46, 54], iconAnchor: [23, 54] }));
      mk.setZIndexOffset(i === active ? 1000 : 0);
    });
    // ao abrir a página, mostra o Brasil inteiro mesmo com uma unidade já destacada
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    m.closePopup();
    const u = active === null ? null : units[active];
    if (u && u.lat !== null && u.lng !== null) {
      const at = leaflet.latLng(u.lat, u.lng);
      // o balão abre depois que o mapa termina de aproximar, para não brigar com a animação
      const token = ++flight.current;
      m.once("moveend", () => {
        if (token !== flight.current) return; // outra unidade foi escolhida no meio do caminho
        leaflet.popup({ className: "hr-popup", maxWidth: 340, minWidth: 280, offset: [0, -52], autoPanPaddingTopLeft: [20, 72], autoPanPaddingBottomRight: [20, 20] })
          .setLatLng(at).setContent(popupHtml(u)).openOn(m);
      });
      m.flyTo(at, u.zoom, { duration: 1.2 });
    } else {
      flight.current++;
      if (bounds.current) m.flyToBounds(bounds.current, { duration: 1.2 });
    }
  }, [active, ready, units]);

  useEffect(() => {
    const onChange = () => {
      setFull(document.fullscreenElement === box.current);
      setTimeout(() => map.current?.invalidateSize(), 150);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen());

  return (
    <div ref={box} className={`relative isolate overflow-hidden rounded-[2rem] border border-ink/10 bg-[#aad3df] shadow-2xl shadow-night/10 ${className}`}>
      <div ref={el} className="absolute inset-0" role="application" aria-label="Mapa interativo das unidades da HR da Amazônia" />

      <div className="absolute left-4 top-4 z-[500] flex overflow-hidden rounded-xl bg-white text-sm font-bold shadow-lg" role="group" aria-label="Tipo de mapa">
        {(["mapa", "satelite"] as const).map((l) => (
          <button key={l} type="button" aria-pressed={layer === l} onClick={() => setLayer(l)} className={`cursor-pointer px-4 py-2.5 transition-colors ${layer === l ? "bg-night text-white" : "text-ink/70 hover:bg-paper"}`}>
            {l === "mapa" ? "Mapa" : "Satélite"}
          </button>
        ))}
      </div>

      <div className="absolute right-4 top-4 z-[500] flex gap-2">
        <button type="button" onClick={() => select.current(-1)} title="Ver todas as unidades" aria-label="Ver todas as unidades" className="grid size-10 cursor-pointer place-items-center rounded-xl bg-white text-ink shadow-lg transition hover:text-brand">
          <Scan className="size-5" aria-hidden />
        </button>
        <button type="button" onClick={toggleFull} title={full ? "Sair da tela cheia" : "Tela cheia"} aria-label={full ? "Sair da tela cheia" : "Tela cheia"} className="grid size-10 cursor-pointer place-items-center rounded-xl bg-white text-ink shadow-lg transition hover:text-brand">
          {full ? <Minimize2 className="size-5" aria-hidden /> : <Maximize2 className="size-5" aria-hidden />}
        </button>
      </div>
    </div>
  );
}
