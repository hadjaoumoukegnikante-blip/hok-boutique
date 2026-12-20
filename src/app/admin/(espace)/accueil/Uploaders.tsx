"use client";

import { ImagePlus, Loader2, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ProductVisual } from "@/components/ui";
import { addSlideAction, setCoverAction } from "@/app/admin/actions/home";
import { uploadPhoto } from "@/lib/image";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { UniversKey } from "@/lib/types";
import { useUi } from "@/store/cart";

const bucket = () => supabaseBrowser().storage.from("product-images");
const put = (path: string, file: File) => bucket().upload(path, file, { contentType: file.type, upsert: false });

/** Ajout d'une ou plusieurs photos éditoriales, ou d'images détourées pour le bandeau. */
export function SlideUploader({ kind = "slide" }: { kind?: "slide" | "strip" }) {
  const strip = kind === "strip";
  const router = useRouter();
  const notify = useUi((s) => s.notify);
  const [busy, setBusy] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    let added = 0;
    for (const f of Array.from(files)) {
      const r = await uploadPhoto(put, strip ? "site/bandeau" : "site/accueil", f, strip ? { maxSide: 700, keepAlpha: true } : {});
      if (r.error || !r.path) { notify("Envoi impossible", r.error, "error"); continue; }
      const res = await addSlideAction({ path: r.path, kind });
      if (!res.ok) notify("Enregistrement impossible", res.error, "error");
      else added++;
    }
    setBusy(false);
    if (added) notify(added > 1 ? `${added} images ajoutées` : "Image ajoutée", strip ? "Elle défile dans le bandeau de l'accueil." : "Elle apparaît en haut de l'accueil.");
    router.refresh();
  }

  return (
    <label className="press mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-brun/20 bg-ecru px-5 py-7 text-center text-sm text-soft hover:border-brun/40">
      {busy ? <Loader2 className="size-7 animate-spin text-brun" /> : <ImagePlus className="size-7 text-brun" strokeWidth={1.4} />}
      {busy ? "Envoi en cours" : strip ? "Ajouter des images détourées" : "Ajouter des photos éditoriales"}
      <span className="text-xs text-muted">{strip ? "PNG détouré de préférence ; un fond uni clair est effacé automatiquement. Plusieurs images d'un coup." : "JPG, PNG ou WebP. Plusieurs photos possibles d'un coup."}</span>
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" disabled={busy} onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
    </label>
  );
}

/** Couverture d'un univers : remplacer ou retirer. */
export function CoverUploader({ univers, label, current }: { univers: UniversKey; label: string; current?: string }) {
  const router = useRouter();
  const notify = useUi((s) => s.notify);
  const [busy, setBusy] = useState(false);

  async function onFile(f?: File) {
    if (!f) return;
    setBusy(true);
    const r = await uploadPhoto(put, "site/couvertures", f);
    if (r.error || !r.path) { setBusy(false); return notify("Envoi impossible", r.error, "error"); }
    const res = await setCoverAction(univers, r.path);
    setBusy(false);
    if (!res.ok) return notify("Enregistrement impossible", res.error, "error");
    notify("Couverture mise à jour", label);
    router.refresh();
  }

  return (
    <div className="rounded-3xl bg-ecru p-3">
      <ProductVisual univers={univers} src={current} alt={`Couverture ${label}`} label="Pas encore de photo" className="aspect-[4/5] w-full rounded-2xl" />
      <p className="mt-3 px-1 font-semibold">{label}</p>
      <div className="mt-2 flex gap-2">
        <label className="press inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-brun px-4 text-sm font-medium text-white">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          {current ? "Remplacer" : "Choisir une photo"}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {current && (
          <Button
            type="button"
            variant="soft"
            aria-label="Retirer la couverture"
            disabled={busy}
            onClick={async () => {
              if (!confirm(`Retirer la couverture de ${label} ?`)) return;
              setBusy(true);
              await setCoverAction(univers, null);
              setBusy(false);
              router.refresh();
            }}
          >
            <Trash className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
