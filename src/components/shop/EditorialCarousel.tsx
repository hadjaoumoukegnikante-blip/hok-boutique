"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/format";
import type { HomeSlide } from "@/lib/types";

/**
 * Photos éditoriales de l'accueil : défilement automatique (pause au toucher
 * ou au survol), glissement au doigt, flèches et points.
 */
export function EditorialCarousel({ slides, fallbackTitle }: { slides: HomeSlide[]; fallbackTitle: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const many = slides.length > 1;

  const goTo = useCallback((i: number) => {
    const el = track.current;
    if (!el) return;
    const n = (i + slides.length) % slides.length;
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  }, [slides.length]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!many || paused || reduce) return;
    const t = setTimeout(() => goTo(index + 1), 5500);
    return () => clearTimeout(t);
  }, [index, many, paused, reduce, goTo]);

  const current = slides[index] ?? slides[0];

  return (
    <div
      className="relative overflow-hidden rounded-[28px] md:rounded-[36px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      aria-roledescription="carrousel"
      aria-label="Photos de la collection"
    >
      <div ref={track} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
        {slides.map((s, i) => (
          <div key={s.id} className="relative h-[68svh] max-h-[640px] min-h-[420px] w-full shrink-0 snap-center md:h-[600px]" aria-hidden={i !== index}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.image} alt={s.title ?? "Photo de la collection H.O.K"} className="absolute inset-0 size-full object-cover" loading={i === 0 ? "eager" : "lazy"} />
          </div>
        ))}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-encre/60 via-encre/10 to-transparent" />

      {/* Texte de la photo en cours */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] p-6 pb-12 md:p-10 md:pb-14">
        <AnimatePresence mode="wait">
          <motion.div
            key={current?.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
            className="max-w-xl text-white"
          >
            <p className="title-serif text-[34px] leading-[1.05] drop-shadow-sm md:text-[52px]">{current?.title || fallbackTitle}</p>
            {current?.subtitle && <p className="mt-2 text-[15px] text-white/90 md:text-lg">{current.subtitle}</p>}
            <Link
              href={current?.link || "/vetements"}
              className="press pointer-events-auto mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-medium text-brun shadow-[0_12px_30px_-12px_rgb(0_0_0/0.45)] hover:bg-ecru"
            >
              Découvrir <ArrowRight className="size-4" strokeWidth={1.8} />
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>

      {many && (
        <>
          <button type="button" onClick={() => goTo(index - 1)} aria-label="Photo précédente" className="press glass-strong absolute left-3 top-1/2 z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full text-brun md:grid">
            <ChevronLeft className="size-5" strokeWidth={2} />
          </button>
          <button type="button" onClick={() => goTo(index + 1)} aria-label="Photo suivante" className="press glass-strong absolute right-3 top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full text-brun">
            <ChevronRight className="size-5" strokeWidth={2} />
          </button>
          <div className="absolute inset-x-0 bottom-4 z-10 flex justify-center gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Photo ${i + 1}`}
                className={cn("h-1.5 rounded-full transition-all duration-300", i === index ? "w-6 bg-white" : "w-1.5 bg-white/55")}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
