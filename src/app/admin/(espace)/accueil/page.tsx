import { ArrowDown, ArrowUp, Check, Trash } from "lucide-react";
import { PageHeader, Panel } from "@/components/admin/kit";
import { Badge } from "@/components/ui";
import { slideAction } from "@/app/admin/actions/home";
import { getCatalogMeta, listSlides } from "@/lib/admin-data";
import { requireStaff } from "@/lib/supabase/staff";
import { CoverUploader, SlideUploader } from "./Uploaders";

const btn = "press grid size-9 shrink-0 place-items-center rounded-full bg-white hover:bg-sable disabled:opacity-30";

export default async function HomeAdminPage() {
  await requireStaff(["admin", "superviseur"]);
  const [slides, { univers }] = await Promise.all([listSlides(), getCatalogMeta()]);

  return (
    <>
      <PageHeader
        title="Page d'accueil"
        subtitle="Photos éditoriales qui défilent en haut de l'accueil, et photo de couverture de chaque univers. Les changements apparaissent sur la boutique en moins d'une minute."
      />

      <Panel title="Photos éditoriales" className="mb-5">
        <p className="mb-4 text-sm text-muted">
          Format conseillé : photo en hauteur ou carrée, sujet centré. Les photos sont réduites automatiquement à l'envoi. Le titre, le sous-titre et le lien sont facultatifs.
        </p>
        <ul className="space-y-3">
          {slides.map((s, i) => (
            <li key={s.id} className={`flex flex-col gap-3 rounded-3xl bg-ecru p-3 sm:flex-row ${s.active ? "" : "opacity-60"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.image} alt="" className="aspect-[4/5] w-full shrink-0 rounded-2xl object-cover sm:w-32" />
              <form action={slideAction} className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
                <input type="hidden" name="op" value="save" />
                <input type="hidden" name="id" value={s.id} />
                <label className="text-[13px] font-medium text-soft">Titre<input name="title" defaultValue={s.title ?? ""} className="field mt-1 h-10 bg-white" placeholder="Ex. Collection Saison sèche" /></label>
                <label className="text-[13px] font-medium text-soft">Sous-titre<input name="subtitle" defaultValue={s.subtitle ?? ""} className="field mt-1 h-10 bg-white" /></label>
                <label className="text-[13px] font-medium text-soft sm:col-span-2">Lien du bouton<input name="link" defaultValue={s.link ?? ""} className="field mt-1 h-10 bg-white" placeholder="Ex. /vetements ou /produit/keneya" /></label>
                <div className="flex items-center gap-2 sm:col-span-2">
                  <button type="submit" className="press inline-flex h-9 items-center gap-1.5 rounded-full bg-brun px-4 text-sm font-medium text-white"><Check className="size-4" /> Enregistrer</button>
                  {s.active ? <Badge tone="ok">En ligne</Badge> : <Badge>Masquée</Badge>}
                </div>
              </form>
              <div className="flex shrink-0 items-start gap-1.5 sm:flex-col">
                <form action={slideAction}>
                  <input type="hidden" name="op" value="move" /><input type="hidden" name="id" value={s.id} /><input type="hidden" name="to" value={i - 1} />
                  <button type="submit" aria-label="Monter" disabled={i === 0} className={btn}><ArrowUp className="size-4" /></button>
                </form>
                <form action={slideAction}>
                  <input type="hidden" name="op" value="move" /><input type="hidden" name="id" value={s.id} /><input type="hidden" name="to" value={i + 1} />
                  <button type="submit" aria-label="Descendre" disabled={i === slides.length - 1} className={btn}><ArrowDown className="size-4" /></button>
                </form>
                <form action={slideAction}>
                  <input type="hidden" name="op" value="toggle" /><input type="hidden" name="id" value={s.id} /><input type="hidden" name="active" value={String(!s.active)} />
                  <button type="submit" className="press h-9 rounded-full bg-white px-3 text-xs font-semibold text-brun hover:bg-sable">{s.active ? "Masquer" : "Afficher"}</button>
                </form>
                <form action={slideAction}>
                  <input type="hidden" name="op" value="delete" /><input type="hidden" name="id" value={s.id} />
                  <button type="submit" aria-label="Supprimer la photo" className={`${btn} text-bordeaux`}><Trash className="size-4" /></button>
                </form>
              </div>
            </li>
          ))}
          {slides.length === 0 && <li className="rounded-3xl bg-ecru px-4 py-6 text-center text-sm text-muted">Aucune photo pour l'instant : l'accueil affiche un visuel neutre.</li>}
        </ul>
        <SlideUploader />
      </Panel>

      <Panel title="Couvertures des univers">
        <p className="mb-4 text-sm text-muted">Affichées sur l'accueil (« Trois univers ») et en haut de chaque catégorie.</p>
        <div className="grid gap-4 [&>*]:min-w-0 md:grid-cols-3">
          {univers.map((u) => (
            <CoverUploader key={u.key} univers={u.key} label={u.brand} current={u.cover} />
          ))}
        </div>
      </Panel>
    </>
  );
}
