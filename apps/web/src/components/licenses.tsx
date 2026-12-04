import Image from "next/image";
import { Reveal, SplitText } from "./motion";

type Barge = { name: string; photo: string | null; alt: string };

/*
 * Frota fluvial própria. Para mostrar uma balsa, salve a foto em apps/web/public/fotos/
 * (de preferência .webp, na horizontal) e preencha "photo" com o caminho.
 * Balsas sem foto ficam de fora até a foto ser incluída.
 */
const barges: Barge[] = [
  {
    name: "Tia Mirica",
    photo: "/fotos/balsa-tia-mirica.webp",
    alt: "Balsa Tia Mirica da HR da Amazônia navegando no rio, com armazém coberto e a marca da empresa",
  },
  {
    name: "Dona Francisca",
    photo: "/fotos/balsa-dona-francisca.jpg",
    alt: "Balsa Dona Francisca da HR da Amazônia, de convés aberto, na margem do Rio Negro em Manaus",
  },
];

export function Barges() {
  const visible = barges.filter((b): b is Barge & { photo: string } => Boolean(b.photo));
  const single = visible.length === 1;
  const title = single ? `Balsa ${visible[0].name}` : "Nossas balsas";
  return (
    <section aria-label="Frota fluvial própria" className="overflow-hidden bg-night py-24 text-white">
      <div className="wrap">
        <div className="grid items-end gap-8 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-leaf">Transporte fluvial</p>
            <SplitText text={title} highlight={[title.split(" ").at(-1) ?? ""]} className="display mt-4 text-5xl sm:text-7xl" />
          </div>
          <Reveal delay={0.2}>
            <p className="text-lg text-white/75">
              Frota fluvial própria, com balsas dotadas de armazém coberto, que garante proteção às intempéries e controle
              integral da carga no trecho hidroviário — do terminal de Manaus ao destino final, sob a mesma gestão operacional.
            </p>
          </Reveal>
        </div>
        <div className={`mt-12 grid gap-6 ${single ? "" : "lg:grid-cols-2"}`}>
          {visible.map((b, i) => (
            <Reveal key={b.name} from="zoom" delay={0.1 + i * 0.1}>
              <figure>
                <div className={`relative overflow-hidden rounded-[2.5rem] ${single ? "aspect-[1152/526]" : "aspect-[2/1]"}`}>
                  <Image
                    src={b.photo} alt={b.alt} fill
                    sizes={single ? "(min-width: 1280px) 1200px, 100vw" : "(min-width: 1024px) 600px, 100vw"}
                    className="object-cover transition duration-1000 hover:scale-105"
                  />
                </div>
                {!single && <figcaption className="mt-5 font-display text-3xl font-extrabold sm:text-4xl lg:text-5xl">Balsa <span className="text-leaf">{b.name}</span></figcaption>}
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
