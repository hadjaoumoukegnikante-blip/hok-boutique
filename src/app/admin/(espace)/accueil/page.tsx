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
  const [all, { univers }] = await Promise.all([listSlides(), getCatalogMeta()]);
  const slides = all.filter((s) => s.kind === "slide");
  const strip = all.filter((s) => s.kind === "strip");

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

      <Panel title="Bandeau défilant" className="mb-5">
        <p className="mb-4 text-sm text-muted">
          Images de produits <b className="font-semibold">sans fond</b> (PNG détourés de préférence) qui défilent entre le haut de l'accueil et « Nos pièces du moment ». Mélangez les univers : robes, bijoux, bougies… Si une image a un fond uni clair (blanc, beige, gris), il est effacé automatiquement à l'envoi ; une photo avec décor reste telle quelle. Lien facultatif (ex. /accessoires).
        </p>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {strip.map((s, i) => (
            <li key={s.id} className={`rounded-3xl bg-ecru p-3 ${s.active ? "" : "opacity-60"}`}>
              <div className="grid h-28 place-items-center rounded-2xl bg-[repeating-conic-gradient(#f3ece2_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image} alt="" className="max-h-24 max-w-full object-contain" />
              </div>
              <form action={slideAction} className="mt-2">
                <input type="hidden" name="op" value="save" /><input type="hidden" name="id" value={s.id} />
                <input type="hidden" name="title" value={s.title ?? ""} /><input type="hidden" name="subtitle" value="" />
                <label className="sr-only" htmlFor={`sl-${s.id}`}>Lien</label>
                <div className="flex gap-1">
                  <input id={`sl-${s.id}`} name="link" defaultValue={s.link ?? ""} placeholder="Lien (facultatif)" className="field h-9 min-w-0 bg-white px-3 text-xs" />
                  <button type="submit" aria-label="Enregistrer le lien" className={btn}><Check className="size-4" /></button>
                </div>
              </form>
              <div className="mt-2 flex flex-wrap items-center gap-1">
                <form action={slideAction}>
                  <input type="hidden" name="op" value="move" /><input type="hidden" name="id" value={s.id} /><input type="hidden" name="to" value={i - 1} />
                  <button type="submit" aria-label="Avancer" disabled={i === 0} className={btn}><ArrowUp className="size-4 -rotate-90" /></button>
                </form>
                <form action={slideAction}>
                  <input type="hidden" name="op" value="move" /><input type="hidden" name="id" value={s.id} /><input type="hidden" name="to" value={i + 1} />
                  <button type="submit" aria-label="Reculer" disabled={i === strip.length - 1} className={btn}><ArrowDown className="size-4 -rotate-90" /></button>
                </form>
                <form action={slideAction}>
                  <input type="hidden" name="op" value="toggle" /><input type="hidden" name="id" value={s.id} /><input type="hidden" name="active" value={String(!s.active)} />
                  <button type="submit" className="press h-9 rounded-full bg-white px-2.5 text-[11px] font-semibold text-brun hover:bg-sable">{s.active ? "Masquer" : "Afficher"}</button>
                </form>
                <form action={slideAction}>
                  <input type="hidden" name="op" value="delete" /><input type="hidden" name="id" value={s.id} />
                  <button type="submit" aria-label="Supprimer l'image" className={`${btn} text-bordeaux`}><Trash className="size-4" /></button>
                </form>
              </div>
            </li>
          ))}
        </ul>
        {strip.length === 0 && <p className="rounded-3xl bg-ecru px-4 py-6 text-center text-sm text-muted">Aucune image : le bandeau n'apparaît pas sur l'accueil.</p>}
        <SlideUploader kind="strip" />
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
