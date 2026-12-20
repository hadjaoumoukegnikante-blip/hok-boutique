"use client";

import { BellRing } from "lucide-react";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { adminPulse, type Pulse } from "@/app/admin/actions/pulse";
import { gnf } from "@/lib/format";
import { useUi } from "@/store/cart";

const KEY = "hok-admin-seen";
type Seen = { orders?: string; accounts?: string };
const read = (): Seen => {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
};
const write = (s: Seen) => {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* navigation privée */ }
};

const Ctx = createContext<Pulse | null>(null);
/** Pastilles du menu : nouvelles commandes, nouveaux comptes, preuves et avis en attente. */
export const usePulse = () => useContext(Ctx);

/**
 * Notifications de l'admin : interroge la base toutes les 45 s tant que l'admin est ouvert.
 * Une nouvelle commande ou un nouveau compte client affiche une alerte dans la page
 * et, si la gérante l'a autorisé, une notification du navigateur.
 */
export function AdminPulseProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const notify = useUi((s) => s.notify);
  const [pulse, setPulse] = useState<Pulse | null>(null);
  const prev = useRef<Pulse | null>(null);

  // Visiter Commandes ou Clients remet la pastille correspondante à zéro
  useEffect(() => {
    const s = read();
    const now = new Date().toISOString();
    if (!s.orders) s.orders = now;
    if (!s.accounts) s.accounts = now;
    if (pathname.startsWith("/admin/commandes")) s.orders = now;
    if (pathname.startsWith("/admin/clients")) s.accounts = now;
    write(s);
  }, [pathname]);

  const tick = useCallback(async () => {
    try {
      const p = await adminPulse(read());
      const before = prev.current;
      if (before) {
        if (p.orders > before.orders && p.latestOrder) {
          alertNew("Nouvelle commande", `${p.latestOrder.ref} · ${p.latestOrder.name} · ${gnf(p.latestOrder.total)}`, "/admin/commandes/" + p.latestOrder.ref, notify);
        }
        if (p.accounts > before.accounts && p.latestAccount) {
          alertNew("Nouveau compte client", p.latestAccount, "/admin/clients", notify);
        }
      }
      prev.current = p;
      setPulse(p);
      const total = p.orders + p.accounts;
      document.title = document.title.replace(/^\(\d+\) /, "");
      if (total > 0) document.title = `(${total}) ${document.title}`;
    } catch {
      /* hors ligne ou session expirée : on réessaiera */
    }
  }, [notify]);

  useEffect(() => {
    tick();
    const t = setInterval(tick, 45000);
    const onFocus = () => tick();
    window.addEventListener("focus", onFocus);
    return () => { clearInterval(t); window.removeEventListener("focus", onFocus); };
  }, [tick, pathname]);

  return <Ctx.Provider value={pulse}>{children}</Ctx.Provider>;
}

function alertNew(title: string, body: string, url: string, notify: (t: string, b?: string) => void) {
  notify(title, body);
  try {
    if ("Notification" in window && Notification.permission === "granted") {
      const n = new Notification(title, { body, icon: "/icon.png", tag: url });
      n.onclick = () => { window.focus(); window.location.href = url; };
    }
  } catch { /* navigateur sans notifications */ }
}

/** Bouton pour autoriser les notifications du navigateur (affiché tant qu'elles ne le sont pas). */
export function EnableAlerts() {
  const [state, setState] = useState<NotificationPermission | "unsupported" | null>(null);
  useEffect(() => setState("Notification" in window ? Notification.permission : "unsupported"), []);
  if (state !== "default") return null;
  return (
    <button
      type="button"
      onClick={async () => setState(await Notification.requestPermission())}
      className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-brun hover:bg-brun/[0.05]"
    >
      <BellRing className="size-[18px]" strokeWidth={1.6} /> Activer les alertes
    </button>
  );
}
