import { BadgeCheck } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/kit";
import { Stars } from "@/components/shop/Reviews";
import { Badge } from "@/components/ui";
import { reviewAction } from "@/app/admin/actions/reviews";
import { cn, dateFr } from "@/lib/format";
import { supabaseServer } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/staff";

const tabs = [
  { key: "en_attente", label: "À valider" },
  { key: "publie", label: "Publiés" },
  { key: "refuse", label: "Refusés" },
];

type Row = { id: string; name: string; rating: number; comment: string; verified: boolean; status: string; created_at: string; products: { name: string; slug: string } | null };

export default async function ReviewsAdminPage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  await requireStaff(["admin", "superviseur"]);
  const { s = "en_attente" } = await searchParams;
  const db = await supabaseServer();
  const [{ data }, { count }] = await Promise.all([
    db.from("product_reviews").select("id, name, rating, comment, verified, status, created_at, products(name, slug)").eq("status", s).order("created_at", { ascending: false }).limit(200),
    db.from("product_reviews").select("id", { count: "exact", head: true }).eq("status", "en_attente"),
  ]);
  const rows = (data ?? []) as unknown as Row[];

  return (
    <>
      <PageHeader title="Avis clientes" subtitle="Un avis n'apparaît sur la fiche produit qu'après publication. « Achat vérifié » : la cliente a donné la référence et le téléphone d'une commande contenant ce produit." />
      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto">
        {tabs.map((t) => (
          <Link key={t.key} href={`/admin/avis?s=${t.key}`} className={cn("press flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium", s === t.key ? "bg-brun text-white" : "bg-white text-soft hover:bg-sable")}>
            {t.label}
            {t.key === "en_attente" && !!count && <span className={cn("grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px]", s === t.key ? "bg-white text-brun" : "bg-bordeaux text-white")}>{count}</span>}
          </Link>
        ))}
      </div>
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id} className="rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgb(72_40_10/0.06)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Stars value={r.rating} />
                <b className="font-semibold">{r.name}</b>
                {r.verified && <span className="inline-flex items-center gap-1 text-xs font-medium text-ok"><BadgeCheck className="size-4" /> Achat vérifié</span>}
              </div>
              <span className="text-xs text-muted">{dateFr(r.created_at, true)}</span>
            </div>
            <p className="mt-1 text-sm text-muted">
              Produit : {r.products ? <Link href={`/produit/${r.products.slug}`} target="_blank" className="text-brun hover:underline">{r.products.name}</Link> : "supprimé"}
            </p>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed">{r.comment}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {r.status !== "publie" && (
                <form action={reviewAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="publie" />
                  <button type="submit" className="press h-9 rounded-full bg-brun px-4 text-sm font-medium text-white">Publier</button></form>
              )}
              {r.status !== "refuse" && (
                <form action={reviewAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="refuse" />
                  <button type="submit" className="press h-9 rounded-full bg-ecru px-4 text-sm font-medium text-brun hover:bg-sable">{r.status === "publie" ? "Retirer" : "Refuser"}</button></form>
              )}
              <form action={reviewAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="delete" />
                <button type="submit" className="press h-9 rounded-full px-4 text-sm font-medium text-bordeaux hover:bg-bordeaux/[0.06]">Supprimer</button></form>
              {r.status === "publie" && <Badge tone="ok">En ligne</Badge>}
            </div>
          </li>
        ))}
        {rows.length === 0 && <li className="rounded-3xl bg-white px-5 py-10 text-center text-sm text-muted">Aucun avis ici.</li>}
      </ul>
    </>
  );
}
