import Link from "next/link";
import type { HomeSlide } from "@/lib/types";

/**
 * Bandeau défilant d'images détourées (sans fond) : un aperçu de tout ce que
 * l'on trouve sur la boutique. Défilement continu en CSS, pause au survol,
 * immobile si l'appareil demande moins d'animations.
 */
export function ProductStrip({ items }: { items: HomeSlide[] }) {
  if (items.length === 0) return null;
  // Assez d'images pour couvrir un grand écran, puis la même suite une 2e fois pour boucler sans saut
  const base = Array.from({ length: Math.max(1, Math.ceil(10 / items.length)) }, () => items).flat();
  const row = [...base, ...base];
  const duration = Math.max(24, base.length * 3.2);

  return (
    <section aria-label="Aperçu de nos produits" className="relative overflow-hidden py-6 md:py-8">
      <div
        className="strip-track flex w-max items-center gap-8 md:gap-14"
        style={{ animationDuration: `${duration}s` }}
      >
        {row.map((s, i) => {
          const img = (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={s.image}
              alt={i < base.length ? s.title ?? "" : ""}
              aria-hidden={i >= base.length}
              loading="lazy"
              className="h-20 w-auto max-w-[180px] object-contain drop-shadow-[0_10px_14px_rgb(72_40_10/0.18)] transition-transform duration-300 hover:-translate-y-1 hover:scale-105 md:h-28 md:max-w-[240px]"
            />
          );
          return s.link ? (
            <Link key={i} href={s.link} tabIndex={i >= base.length ? -1 : undefined} className="shrink-0">{img}</Link>
          ) : (
            <span key={i} className="shrink-0">{img}</span>
          );
        })}
      </div>
      {/* Fondu sur les bords */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent md:w-24" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent md:w-24" />
    </section>
  );
}
