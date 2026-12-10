"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Card, Field } from "@/components/ui";
import { dateFr } from "@/lib/format";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { Review } from "@/lib/types";
import { useClient } from "@/lib/useClient";
import { useLocalOrders } from "@/store/cart";

/** Étoiles en lecture (note moyenne ou d'un avis). */
export function Stars({ value, size = "size-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} aria-hidden className={`${size} ${i <= Math.round(value) ? "fill-[#B8862F] text-[#B8862F]" : "fill-transparent text-brun/25"}`} strokeWidth={1.6} />
      ))}
    </span>
  );
}

/** Avis clientes sous le produit : moyenne, liste, et formulaire (publié après validation). */
export function Reviews({ productId, productName, reviews }: { productId: string; productName: string; reviews: Review[] }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const [shown, setShown] = useState(4);

  return (
    <section id="avis" className="scroll-mt-24 pt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="title-serif text-[36px]">Avis clientes</h2>
          {reviews.length > 0 ? (
            <p className="mt-1 flex items-center gap-2 text-sm text-soft">
              <Stars value={avg} />
              <b className="font-semibold text-encre">{avg.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}/5</b>
              · {reviews.length} avis
            </p>
          ) : (
            <p className="mt-1 text-sm text-muted">Aucun avis pour l'instant. Soyez la première à donner le vôtre.</p>
          )}
        </div>
        {!sent && (
          <Button variant={open ? "ghost" : "soft"} onClick={() => setOpen(!open)} aria-expanded={open}>
            {open ? "Fermer" : "Laisser un avis"}
          </Button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {(open || sent) && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }} className="overflow-hidden">
            <Card className="mt-5">
              {sent ? (
                <p role="status" className="text-sm">
                  <b className="font-semibold">Merci pour votre avis !</b>{" "}
                  <span className="text-soft">Il sera publié après une rapide vérification par la boutique.</span>
                </p>
              ) : (
                <ReviewForm productId={productId} productName={productName} onSent={() => { setSent(true); setOpen(false); }} />
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {reviews.length > 0 && (
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {reviews.slice(0, shown).map((r) => (
            <li key={r.id} className="rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgb(72_40_10/0.06)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Stars value={r.rating} />
                <span className="text-xs text-muted">{dateFr(r.createdAt)}</span>
              </div>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed">{r.comment}</p>
              <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold">
                {r.name}
                {r.verified && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-ok">
                    <BadgeCheck className="size-4" strokeWidth={1.8} aria-hidden /> Achat vérifié
                  </span>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
      {reviews.length > shown && (
        <div className="mt-4 text-center">
          <Button variant="soft" onClick={() => setShown(shown + 6)}>Voir plus d'avis</Button>
        </div>
      )}
    </section>
  );
}

function ReviewForm({ productId, productName, onSent }: { productId: string; productName: string; onSent: () => void }) {
  const { session } = useClient();
  const local = useLocalOrders((s) => s.orders);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Cliente connectée : prénom prérempli
  useEffect(() => {
    if (session.status === "client" && session.profile && !name) setName(session.profile.first_name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.status]);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (String(f.get("website") ?? "") !== "") return; // piège à robots
        if (!rating) return setError("Choisissez une note en cliquant sur les étoiles.");
        setBusy(true);
        setError(null);
        // Achat vérifié : référence + téléphone saisis, sinon commande mémorisée sur cet appareil
        let ref = String(f.get("ref") ?? "").trim();
        let phone = String(f.get("phone") ?? "").trim();
        if (!ref && local.length) {
          ref = local[0].ref;
          phone = local[0].phone;
        }
        const { error } = await supabaseBrowser().rpc("submit_review", {
          p_product: productId,
          p_name: name,
          p_rating: rating,
          p_comment: String(f.get("comment") ?? ""),
          p_ref: ref || null,
          p_phone: phone || null,
        });
        setBusy(false);
        if (error) return setError(error.message);
        onSent();
      }}
    >
      <div>
        <p className="text-[13px] font-medium text-soft">Votre note pour {productName}</p>
        <div className="mt-2 flex gap-1" role="radiogroup" aria-label="Note sur 5" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={rating === i}
              aria-label={`${i} étoile${i > 1 ? "s" : ""}`}
              onMouseEnter={() => setHover(i)}
              onClick={() => setRating(i)}
              className="press grid size-11 place-items-center rounded-full hover:bg-ecru"
            >
              <Star className={`size-7 transition ${i <= (hover || rating) ? "fill-[#B8862F] text-[#B8862F]" : "fill-transparent text-brun/30"}`} strokeWidth={1.5} />
            </button>
          ))}
        </div>
      </div>
      <Field label="Votre prénom" htmlFor="rv-name">
        <input id="rv-name" className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required autoComplete="given-name" />
      </Field>
      <Field label="Votre avis" htmlFor="rv-comment" hint="Qualité, taille, finitions, livraison…">
        <textarea id="rv-comment" name="comment" rows={4} maxLength={1000} required className="field h-auto py-3" />
      </Field>
      <details className="rounded-2xl bg-ecru px-4 py-3 text-sm">
        <summary className="cursor-pointer font-medium text-brun">Vous avez acheté ce produit ? (badge « Achat vérifié »)</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="Référence de commande" htmlFor="rv-ref"><input id="rv-ref" name="ref" className="field bg-white uppercase" placeholder="HOK-20261201-0001" /></Field>
          <Field label="Téléphone de la commande" htmlFor="rv-phone"><input id="rv-phone" name="phone" type="tel" className="field bg-white" /></Field>
        </div>
        <p className="mt-2 text-xs text-muted">Ces informations servent seulement à vérifier l'achat ; elles ne sont jamais affichées.</p>
      </details>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Button type="submit" disabled={busy}>{busy ? "Envoi…" : "Publier mon avis"}</Button>
      <p className="text-xs text-muted">Les avis sont publiés après vérification par la boutique.</p>
    </form>
  );
}
