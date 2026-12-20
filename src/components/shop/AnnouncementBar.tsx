"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/format";
import type { Announcement, AnnouncementTone } from "@/lib/types";

const tones: Record<AnnouncementTone, string> = {
  brun: "bg-brun text-white",
  bordeaux: "bg-bordeaux text-white",
  beige: "bg-beige-clair text-encre",
};

const KEY = "hok-banderole-fermee";
const DELAY = 5000;

/**
 * Banderole sous le menu : un message à la fois, le suivant arrive toutes les 5 secondes
 * (pause au survol). La cliente peut la fermer ; elle revient si les messages changent.
 */
export function AnnouncementBar({ items }: { items: Announcement[] }) {
  const reduce = useReducedMotion();
  const signature = items.map((a) => a.id + a.message).join("|");
  const [hidden, setHidden] = useState(false);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    try {
      setHidden(sessionStorage.getItem(KEY) === signature);
    } catch {
      /* stockage indisponible : la banderole reste affichée */
    }
  }, [signature]);

  useEffect(() => {
    if (items.length < 2 || paused) return;
    const t = setInterval(() => setI((n) => (n + 1) % items.length), DELAY);
    return () => clearInterval(t);
  }, [items.length, paused]);

  if (!items.length || hidden) return null;
  const a = items[i % items.length];

  const close = () => {
    setHidden(true);
    try {
      sessionStorage.setItem(KEY, signature);
    } catch {
      /* rien */
    }
  };

  const text = (
    <span className="inline-flex items-center gap-1.5">
      <span>{a.message}</span>
      {a.link && <ArrowRight className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />}
    </span>
  );

  return (
    <div
      role="region"
      aria-label="Informations de la boutique"
      className={cn("relative transition-colors duration-500", tones[a.tone])}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto flex min-h-10 max-w-[1240px] items-center justify-center px-11 py-2.5 text-center text-[13px] font-medium leading-snug md:text-sm">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={a.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            aria-live="polite"
          >
            {a.link ? (
              a.link.startsWith("http") ? (
                <a href={a.link} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">{text}</a>
              ) : (
                <Link href={a.link} className="underline-offset-4 hover:underline">{text}</Link>
              )
            ) : (
              text
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {items.length > 1 && (
        <div className="absolute bottom-1 left-1/2 flex -translate-x-1/2 gap-1" aria-hidden>
          {items.map((x, n) => (
            <span key={x.id} className={cn("h-[3px] rounded-full bg-current transition-all", n === i % items.length ? "w-3 opacity-80" : "w-1 opacity-30")} />
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={close}
        aria-label="Fermer la banderole"
        className="press absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full opacity-70 hover:bg-current/10 hover:opacity-100"
      >
        <X className="size-4" strokeWidth={1.8} />
      </button>
    </div>
  );
}
