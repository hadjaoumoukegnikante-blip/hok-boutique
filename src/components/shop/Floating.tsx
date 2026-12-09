"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleAlert, MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { cn } from "@/lib/format";
import { useWhatsapp } from "./ShopData";
import { useUi } from "@/store/cart";

export function WhatsAppFab() {
  const whatsappLink = useWhatsapp();
  const pathname = usePathname();
  // Sur mobile, la fiche produit et la commande ont déjà leur propre accès WhatsApp
  const hideOnMobile = pathname.startsWith("/produit/") || pathname.startsWith("/commande");
  return (
    <a
      href={whatsappLink({ intro: "Bonjour H.O.K Boutique, j'ai une question." })}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Écrire à la boutique sur WhatsApp"
      className={cn(
        "press group fixed bottom-5 right-4 z-30 h-14 items-center gap-2 rounded-full bg-[#1FA855] pl-3.5 pr-5 text-[15px] font-semibold text-white shadow-[0_16px_32px_-10px_rgb(20_90_50/0.55)] transition hover:scale-[1.03] hover:bg-[#1b974c] md:right-6",
        hideOnMobile ? "hidden md:inline-flex" : "inline-flex",
      )}
    >
      <span className="relative grid size-8 place-items-center rounded-full bg-white/20">
        <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-white/25 [animation-iteration-count:3]" />
        <MessageCircle className="relative size-[18px]" strokeWidth={2} aria-hidden />
      </span>
      WhatsApp
    </a>
  );
}

export function Toast() {
  const { toast, dismiss } = useUi();
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(dismiss, toast.tone === "error" ? 4200 : 2800);
    return () => clearTimeout(t);
  }, [toast, dismiss]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-[70] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
            className="glass-strong pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-[22px] bg-white/80 px-4 py-3.5 shadow-[0_20px_40px_-16px_rgb(72_40_10/0.35)]"
          >
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-white", toast.tone === "error" ? "bg-bordeaux" : "bg-brun")}>
              {toast.tone === "error" ? <CircleAlert className="size-4" strokeWidth={2.2} /> : <Check className="size-4" strokeWidth={2.4} />}
            </span>
            <span className="min-w-0 text-sm">
              <b className="block font-semibold">{toast.title}</b>
              {toast.body && <span className="block text-muted">{toast.body}</span>}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
