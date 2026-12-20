import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { redirect } from "next/navigation";
import { Panel } from "@/components/admin/kit";
import { announcementAction } from "@/app/admin/actions/announcements";
import { Button, Field } from "@/components/ui";
import { cn, dateFr } from "@/lib/format";

type Row = {
  id: string;
  message: string;
  link: string | null;
  tone: "brun" | "bordeaux" | "beige";
  starts_on: string | null;
  ends_on: string | null;
  active: boolean;
};

const toneClass = { brun: "bg-brun text-white", bordeaux: "bg-bordeaux text-white", beige: "bg-beige-clair text-encre" };
const toneLabel = { brun: "Marron", bordeaux: "Bordeaux", beige: "Beige" };

async function run(form: FormData) {
  "use server";
  try {
    await announcementAction(form);
  } catch (err) {
    redirect(`/admin/promotions?b=${encodeURIComponent((err as Error).message)}#banderole`);
  }
  redirect("/admin/promotions#banderole");
}

function Hidden({ op, id, extra }: { op: string; id: string; extra?: Record<string, string> }) {
  return (
    <>
      <input type="hidden" name="op" value={op} />
      <input type="hidden" name="id" value={id} />
      {extra && Object.entries(extra).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
    </>
  );
}

function state(r: Row) {
  const today = new Date().toISOString().slice(0, 10);
  if (!r.active) return { label: "Masqué", cls: "bg-sable text-muted" };
  if (r.starts_on && r.starts_on > today) return { label: `À partir du ${dateFr(r.starts_on)}`, cls: "bg-sable text-soft" };
  if (r.ends_on && r.ends_on < today) return { label: "Terminé", cls: "bg-sable text-muted" };
  return { label: "En ligne", cls: "bg-ok/10 text-ok" };
}

function Fields({ r, prefix }: { r?: Row; prefix: string }) {
  return (
    <>
      <Field label="Message" htmlFor={`${prefix}-m`} hint="140 caractères au plus. Ex. : -15 % sur les robes avec le code NOEL2026">
        <input id={`${prefix}-m`} name="message" required maxLength={140} defaultValue={r?.message} className="field" />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Lien (facultatif)" htmlFor={`${prefix}-l`} hint="Ex. /vetements ou /produit/keneya">
          <input id={`${prefix}-l`} name="link" defaultValue={r?.link ?? ""} className="field" />
        </Field>
        <Field label="Couleur" htmlFor={`${prefix}-t`}>
          <select id={`${prefix}-t`} name="tone" defaultValue={r?.tone ?? "brun"} className="field">
            {Object.entries(toneLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <Field label="Début (facultatif)" htmlFor={`${prefix}-s`}>
          <input id={`${prefix}-s`} name="starts_on" type="date" defaultValue={r?.starts_on ?? ""} className="field" />
        </Field>
        <Field label="Fin (facultatif)" htmlFor={`${prefix}-e`} hint="Le message disparaît tout seul après ce jour">
          <input id={`${prefix}-e`} name="ends_on" type="date" defaultValue={r?.ends_on ?? ""} className="field" />
        </Field>
      </div>
    </>
  );
}

export function Banderole({ rows, error }: { rows: Row[] | null; error?: string }) {
  return (
    <Panel title="Banderole d'annonces" className="scroll-mt-6" >
      <div id="banderole" />
      <p className="-mt-2 mb-4 text-sm text-muted">
        Messages affichés juste sous le menu de la boutique (promotion, livraison, nouveauté…). S'il y en a plusieurs, ils défilent l'un après
        l'autre toutes les 5 secondes. La cliente peut fermer la banderole.
      </p>
      {rows === null ? (
        <p className="rounded-2xl bg-sable px-4 py-3 text-sm text-soft">La banderole sera disponible dès la mise à jour de la base de données.</p>
      ) : (
        <div className="grid gap-5 [&>*]:min-w-0 xl:grid-cols-[1.5fr_1fr]">
          <div className="space-y-3">
            {rows.length === 0 && <p className="rounded-2xl bg-ecru px-4 py-8 text-center text-sm text-muted">Aucun message pour l'instant : la banderole est cachée.</p>}
            {rows.map((r, n) => {
              const st = state(r);
              return (
                <div key={r.id} className={cn("rounded-2xl border border-brun/10 p-3", !r.active && "opacity-70")}>
                  <div className={cn("mb-3 rounded-xl px-4 py-2.5 text-center text-[13px] font-medium", toneClass[r.tone])}>{r.message}</div>
                  <details>
                    <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 text-xs">
                      <span className={cn("rounded-full px-2.5 py-1 font-semibold", st.cls)}>{st.label}</span>
                      {r.link && <span className="text-muted">→ {r.link}</span>}
                      {r.ends_on && r.active && <span className="text-muted">jusqu'au {dateFr(r.ends_on)}</span>}
                      <span className="ml-auto font-semibold text-brun hover:underline">Modifier</span>
                    </summary>
                    <form action={run} className="mt-3 space-y-3">
                      <Hidden op="save" id={r.id} />
                      <Fields r={r} prefix={r.id} />
                      <Button type="submit" size="sm">Enregistrer</Button>
                    </form>
                  </details>
                  <div className="mt-2 flex items-center gap-1.5">
                    <form action={run}>
                      <Hidden op="move" id={r.id} extra={{ to: String(n - 1) }} />
                      <button type="submit" disabled={n === 0} aria-label="Monter" className="press grid size-9 place-items-center rounded-full bg-sable disabled:opacity-30"><ArrowUp className="size-4" /></button>
                    </form>
                    <form action={run}>
                      <Hidden op="move" id={r.id} extra={{ to: String(n + 1) }} />
                      <button type="submit" disabled={n === rows.length - 1} aria-label="Descendre" className="press grid size-9 place-items-center rounded-full bg-sable disabled:opacity-30"><ArrowDown className="size-4" /></button>
                    </form>
                    <form action={run}>
                      <Hidden op="toggle" id={r.id} extra={{ active: String(!r.active) }} />
                      <button type="submit" className="press h-9 rounded-full bg-sable px-4 text-xs font-semibold">{r.active ? "Masquer" : "Afficher"}</button>
                    </form>
                    <form action={run} className="ml-auto">
                      <Hidden op="delete" id={r.id} />
                      <button type="submit" aria-label="Supprimer" className="press grid size-9 place-items-center rounded-full bg-sable text-bordeaux"><Trash2 className="size-4" /></button>
                    </form>
                  </div>
                </div>
              );
            })}
          </div>
          <form action={run} className="space-y-3 rounded-2xl bg-ecru p-4">
            <p className="text-sm font-semibold">Nouveau message</p>
            <Hidden op="create" id="" />
            <Fields prefix="new" />
            {error && <p role="alert" className="rounded-2xl bg-bordeaux/[0.07] px-4 py-3 text-sm text-bordeaux">{error}</p>}
            <Button type="submit" className="w-full">Ajouter à la banderole</Button>
          </form>
        </div>
      )}
    </Panel>
  );
}
