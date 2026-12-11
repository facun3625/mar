"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";

export type Slide = {
  src: string;
  title: string;
  slug: string;
  mobileSrc?: string | null; // imagen vertical propia para celular
  fx?: number; // encuadre en celular (0-100) de la imagen horizontal
  fy?: number;
};

// En celular: imagen propia si hay; si no, la horizontal con el encuadre elegido (CSS .hw-img).
function SlideImage({ sl, className, priority }: { sl: Slide; className: string; priority?: boolean }) {
  return (
    <picture>
      {sl.mobileSrc && <source media="(max-width: 767px)" srcSet={sl.mobileSrc} />}
      <img
        src={sl.src}
        alt=""
        fetchPriority={priority ? "high" : "low"}
        className={`hw-img ${className}`}
        style={{ "--fx": `${sl.fx ?? 50}%`, "--fy": `${sl.fy ?? 50}%` } as React.CSSProperties}
      />
    </picture>
  );
}

const MAX = 15; // proyectos por visita
const BURST = 5; // imágenes a pantalla completa antes de retroceder
const INTERVAL = 2000; // ms por imagen en la ráfaga
const subscribe = () => () => {};
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, k) => from + k);

// Orden aleatorio, calculado una sola vez por visita en el navegador.
// En el servidor devuelve null: el hero arranca negro y entra al hidratar.
const cache = new Map<string, Slide[]>();
function shuffled(slides: Slide[]): Slide[] {
  const key = slides.map((s) => s.slug).join("|");
  let v = cache.get(key);
  if (!v) {
    v = [...slides];
    for (let i = v.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [v[i], v[j]] = [v[j], v[i]];
    }
    v = v.slice(0, MAX);
    cache.set(key, v);
  }
  return v;
}

type Phase = "slides" | "out" | "drift" | "settle" | "in";

export default function HeroSlider({ slides }: { slides: Slide[] }) {
  const order = useSyncExternalStore(subscribe, () => shuffled(slides), () => null);
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const n = order?.length ?? 0;
  // Pasos que avanza la pared al retroceder. Con pocos proyectos (n <= ráfaga) un paso volvería a la misma
  // imagen con la que empezó el lote; con dos, el lote nuevo arranca en la 2.ª (a b c d -> empieza en b).
  const m = n > 0 && n <= BURST ? 2 : 1;
  const wall = n >= 3 && !reduced; // con menos de 3 proyectos no hay variedad para armar la "pared"

  const [phase, setPhase] = useState<Phase>("slides");
  const [c, setC] = useState(0); // índice de la imagen central
  const [s, setS] = useState(0); // posición dentro de la ráfaga
  const [cycle, setCycle] = useState(0); // lotes completados (mueve las columnas laterales)

  useEffect(() => {
    if (n < 2) return;
    let t: ReturnType<typeof setTimeout>;
    if (phase === "slides") {
      t = setTimeout(() => {
        if (wall && s + 1 >= Math.min(BURST, n)) setPhase("out");
        else {
          setS((x) => x + 1);
          setC((x) => x + 1);
        }
      }, INTERVAL);
    } else if (phase === "out") {
      t = setTimeout(() => setPhase("drift"), 1500); // retrocede (1 s) y respira
    } else if (phase === "drift") {
      t = setTimeout(() => {
        // Las columnas ya se desplazaron un paso: se reinician sin animación
        // con el contenido ya intercambiado, así no se nota el salto.
        setC((x) => x + m);
        setS(0);
        setCycle((x) => x + 1);
        setPhase("settle");
      }, 1600);
    } else if (phase === "settle") {
      t = setTimeout(() => setPhase("in"), 80);
    } else {
      t = setTimeout(() => setPhase("slides"), 1000); // entra el lote nuevo
    }
    return () => clearTimeout(t);
  }, [phase, s, n, wall, m]);

  // Sin proyectos con imagen (sitio recién instalado): un bloque oscuro en vez de romper la página.
  if (slides.length === 0) return <section className="hw h-[55svh] min-h-[360px] w-full bg-ink" aria-hidden="true" />;

  const at = (i: number) => order![((i % n) + n) % n];
  const zoomed = !wall || phase === "slides" || phase === "in";
  const drifting = phase === "drift";
  const current = order ? at(c) : null;

  const card = (sl: Slide, i: number, key: string | number, prio = false) => (
    <Link
      key={key}
      href={`/${sl.slug}`}
      prefetch={false}
      className="hw-card"
      style={{ "--i": i } as React.CSSProperties}
      aria-label={`Ver proyecto: ${sl.title}`}
      tabIndex={i === 0 && zoomed ? 0 : -1}
    >
      <SlideImage sl={sl} priority={prio} className="absolute inset-0 h-full w-full object-cover" />
    </Link>
  );

  // Tarjeta central: apila actual + anterior + siguiente para el fundido corto
  const centerCard = (
    <Link
      key="center"
      href={`/${current?.slug}`}
      prefetch={false}
      className="hw-card"
      style={{ "--i": 0 } as React.CSSProperties}
      aria-label={`Ver proyecto: ${current?.title}`}
    >
      {order &&
        // con pocos proyectos las imágenes se repiten: se quitan duplicados para no repetir keys
        [...new Map([at(c - 1), at(c), at(c + 1)].map((x) => [x.slug, x])).values()].map((sl) => (
          <SlideImage
            key={sl.slug}
            sl={sl}
            className={`hw-layer absolute inset-0 h-full w-full object-cover ${sl.slug === current?.slug ? "opacity-100" : "opacity-0"}`}
          />
        ))}
    </Link>
  );

  return (
    <section style={{ "--m": m } as React.CSSProperties} className={`hw relative h-svh min-h-[480px] w-full overflow-hidden bg-black text-white ${phase === "settle" ? "settle" : ""}`}>
      {order && (
        <div className={`hw-stage ${zoomed ? "zoomed" : ""}`}>
          {wall && (
            <>
              <div className={`hw-col ${drifting ? "down" : ""}`} style={{ "--x": -1, "--o": 0.5 } as React.CSSProperties}>
                {range(-2 - m, 2).map((i) => card(at(3 - m * cycle + i), i, `l${i}`))}
              </div>
              <div className={`hw-col ${drifting ? "up" : ""}`} style={{ "--x": 1, "--o": -0.5 } as React.CSSProperties}>
                {range(-2, 2 + m).map((i) => card(at(7 + m * cycle + i), i, `r${i}`))}
              </div>
            </>
          )}
          <div className={`hw-col ${drifting ? "up" : ""}`} style={{ "--x": 0, "--o": 0 } as React.CSSProperties}>
            {wall && range(-2, 2 + m).filter((i) => i !== 0).map((i) => card(at(c + i), i, `c${i}`))}
            {centerCard}
          </div>
        </div>
      )}

      {/* Degradé superior: asegura que el menú (blanco) se lea aunque la foto sea clara */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-36 bg-gradient-to-b from-black/55 via-black/20 to-transparent" />

      {/* Degradé inferior para leer el nombre sobre la imagen a pantalla completa */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/50 to-transparent transition-opacity duration-700 ${zoomed ? "opacity-100" : "opacity-0"}`}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-5 pb-6 md:px-10 md:pb-8">
        <p className={`eyebrow min-w-0 flex-1 truncate transition-opacity duration-500 ${zoomed ? "opacity-100" : "opacity-0"}`}>
          {current?.title}
        </p>
        <a href="#work" className="pointer-events-auto eyebrow px-3 py-2 opacity-80 hover:opacity-100" aria-label="Ver trabajos">
          ↓
        </a>
        <span className="flex-1" />
      </div>
    </section>
  );
}
