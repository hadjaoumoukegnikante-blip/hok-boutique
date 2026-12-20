"use server";

import { supabaseServer } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/staff";

export type Pulse = {
  orders: number; // commandes passées depuis la dernière visite de la page Commandes
  latestOrder: { ref: string; name: string; total: number } | null;
  accounts: number; // comptes clients créés depuis la dernière visite de la page Clients
  latestAccount: string | null;
  proofs: number; // preuves de paiement à vérifier
  reviews: number; // avis en attente
};

const safeIso = (v: string | null | undefined) => (v && !Number.isNaN(Date.parse(v)) ? v : new Date(Date.now() - 86400000).toISOString());

/** Nouveautés pour les pastilles et les alertes de l'admin (interrogé toutes les 45 s). */
export async function adminPulse(since: { orders?: string | null; accounts?: string | null }): Promise<Pulse> {
  await requireStaff();
  const db = await supabaseServer();
  const o = safeIso(since.orders);
  const a = safeIso(since.accounts);
  const [orders, latest, accounts, latestAcc, proofs, reviews] = await Promise.all([
    db.from("orders").select("ref", { count: "exact", head: true }).gt("created_at", o),
    db.from("orders").select("ref, first_name, last_name, total").gt("created_at", o).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    db.from("customers").select("id", { count: "exact", head: true }).not("user_id", "is", null).gt("created_at", a),
    db.from("customers").select("first_name, last_name").not("user_id", "is", null).gt("created_at", a).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    db.from("payments").select("id", { count: "exact", head: true }).in("status", ["preuve_recue", "a_verifier"]),
    db.from("product_reviews").select("id", { count: "exact", head: true }).eq("status", "en_attente"),
  ]);
  return {
    orders: orders.count ?? 0,
    latestOrder: latest.data ? { ref: latest.data.ref, name: `${latest.data.first_name} ${latest.data.last_name}`, total: latest.data.total } : null,
    accounts: accounts.count ?? 0,
    latestAccount: latestAcc.data ? `${latestAcc.data.first_name} ${latestAcc.data.last_name}` : null,
    proofs: proofs.count ?? 0,
    reviews: reviews.count ?? 0,
  };
}
