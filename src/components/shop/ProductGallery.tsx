"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ProductVisual, useMounted } from "@/components/ui";
import { cn } from "@/lib/format";
import type { UniversKey } from "@/lib/types";

/**
 * Galerie produit en carrousel : glisser au doigt, flèches visibles, points,
 * vignettes, et ouverture en grand (plein écran) au clic sur la photo.
 */
export function ProductGallery({
  images,
  alt,
  univers,
  badge,
}: {
  images: string[];
  alt: string;
  univers: UniversKey;
  badge?: React.ReactNode;
}) {
  const slides: (string | undefined)[] = images.length ? images : [undefined];
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const many = slides.length > 1;

  const goTo = useCallback((i: number) => {
    const el = track.current;
    if (!el) return;
    const n = (i + slides.length) % slides.length;
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  }, [slides.length]);

  // L'index suit le défilement (doigt, flèches ou vignettes)
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="w-full min-w-0">
      <div className="group relative overflow-hidden rounded-[28px]">
        <div ref={track} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth" aria-roledescription="carrousel" aria-label={`Photos de ${alt}`}>
          {slides.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => src && setZoom(i)}
              aria-label={src ? `Agrandir la photo ${i + 1} sur ${slides.length}` : undefined}
              className={cn("relative w-full shrink-0 snap-center", src ? "cursor-zoom-in" : "cursor-default")}
            >
              <ProductVisual univers={univers} src={src} alt={`${alt}, photo ${i + 1}`} label="Photo à venir" className="aspect-[4/5] w-full" />
            </button>
          ))}
        </div>

        {badge && <div className="pointer-events-none absolute left-4 top-4 z-10">{badge}</div>}

        {images.length > 0 && (
          <span aria-hidden className="glass-strong pointer-events-none absolute right-4 top-4 z-10 grid size-9 place-items-center rounded-full text-brun">
            <Expand className="size-4" strokeWidth={1.8} />
          </span>
        )}

        {many && (
          <>
            <Arrow side="left" onClick={() => goTo(index - 1)} label="Photo précédente" />
            <Arrow side="right" onClick={() => goTo(index + 1)} label="Photo suivante" />
            <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center">
              <div className="glass-strong flex items-center gap-1.5 rounded-full px-2.5 py-1.5">
                {slides.map((_, i) => (
                  <span key={i} className={cn("h-1.5 rounded-full transition-all duration-300", i === index ? "w-5 bg-brun" : "w-1.5 bg-brun/30")} />
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {many && (
        <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1" role="tablist" aria-label="Vignettes">
          {slides.map((src, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={index === i}
              aria-label={`Photo ${i + 1}`}
              onClick={() => goTo(i)}
              className={cn("press shrink-0 overflow-hidden rounded-2xl ring-2 ring-offset-2 transition", index === i ? "ring-brun" : "ring-transparent opacity-70 hover:opacity-100")}
            >
              <ProductVisual univers={univers} src={src} alt="" label="" className="size-16 md:size-20" />
            </button>
          ))}
        </div>
      )}

      <Lightbox images={images} alt={alt} start={zoom} onClose={() => setZoom(null)} />
    </div>
  );
}

function Arrow({ side, onClick, label }: { side: "left" | "right"; onClick: () => void; label: string }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "press glass-strong absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full text-brun shadow-[0_8px_24px_-10px_rgb(72_40_10/0.45)] transition hover:bg-white/80",
        side === "left" ? "left-3" : "right-3",
      )}
    >
      <Icon className="size-5" strokeWidth={2} />
    </button>
  );
}

/** Photo en grand, plein écran : glisser, flèches, touches du clavier, Échap pour fermer. */
function Lightbox({ images, alt, start, onClose }: { images: string[]; alt: string; start: number | null; onClose: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  indexRef.current = index;
  const mounted = useMounted();
  const open = start !== null;

  const goTo = useCallback((i: number, smooth = true) => {
    const el = track.current;
    if (!el) return;
    const n = (i + images.length) % images.length;
    el.scrollTo({ left: n * el.clientWidth, behavior: smooth ? "smooth" : "instant" });
  }, [images.length]);

  useEffect(() => {
    if (!open) return;
    setIndex(start);
    requestAnimationFrame(() => goTo(start, false));
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goTo(indexRef.current + 1);
      if (e.key === "ArrowLeft") goTo(indexRef.current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, start]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [open]);

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Photos de ${alt}`}
          className="fixed inset-0 z-[90] bg-encre/95"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div ref={track} className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-contain">
            {images.map((src, i) => (
              <div key={i} className="grid h-full w-full shrink-0 snap-center place-items-center p-3 md:p-10" onClick={onClose}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`${alt}, photo ${i + 1}`} onClick={(e) => e.stopPropagation()} className="max-h-full max-w-full rounded-2xl object-contain" />
              </div>
            ))}
          </div>
          <button type="button" onClick={onClose} aria-label="Fermer" className="press absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25">
            <X className="size-5" strokeWidth={2} />
          </button>
          {images.length > 1 && (
            <>
              <button type="button" onClick={() => goTo(index - 1)} aria-label="Photo précédente" className="press absolute left-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25">
                <ChevronLeft className="size-6" strokeWidth={2} />
              </button>
              <button type="button" onClick={() => goTo(index + 1)} aria-label="Photo suivante" className="press absolute right-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25">
                <ChevronRight className="size-6" strokeWidth={2} />
              </button>
              <p className="absolute inset-x-0 bottom-5 text-center text-sm font-medium text-white/80 tabular-nums">
                {index + 1} / {images.length}
              </p>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
