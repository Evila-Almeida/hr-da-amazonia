import Image from "next/image";
import { Reveal, SplitText } from "./motion";

export function TiaMirica() {
  return (
    <section aria-label="Balsa Tia Mirica" className="overflow-hidden bg-night py-24 text-white">
      <div className="wrap">
        <div className="grid items-end gap-8 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-leaf">Transporte fluvial</p>
            <SplitText text="Balsa Tia Mirica" highlight={["Mirica"]} className="display mt-4 text-5xl sm:text-7xl" />
          </div>
          <Reveal delay={0.2}>
            <p className="text-lg text-white/75">
              Nossa balsa própria, com armazém coberto, leva a sua carga pelos rios da Amazônia com proteção contra chuva e sol e
              a segurança de uma operação integrada da HR da Amazônia — do porto de Manaus ao destino final.
            </p>
          </Reveal>
        </div>
        <Reveal from="zoom" delay={0.1} className="mt-12">
          <div className="relative aspect-[1152/526] overflow-hidden rounded-[2.5rem]">
            <Image
              src="/fotos/balsa-tia-mirica.webp"
              alt="Balsa Tia Mirica da HR da Amazônia navegando no rio, com armazém coberto e a marca da empresa"
              fill
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="object-cover transition duration-1000 hover:scale-105"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
