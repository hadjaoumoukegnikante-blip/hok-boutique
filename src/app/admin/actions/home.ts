"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/staff";

const clean = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};

function refresh() {
  revalidatePath("/admin/accueil");
  revalidatePath("/", "layout");
}

/** Nouvelle photo éditoriale (déjà envoyée dans le stockage par le navigateur). */
export async function addSlideAction(input: { path: string; title?: string; subtitle?: string; link?: string; kind?: "slide" | "strip" }) {
  await requireStaff(["admin", "superviseur"]);
  const db = await supabaseServer();
  const kind = input.kind ?? "slide";
  const { data: last } = await db.from("home_slides").select("position").eq("kind", kind).order("position", { ascending: false }).limit(1).maybeSingle();
  const { error } = await db.from("home_slides").insert({
    kind,
    path: input.path,
    title: input.title?.trim() || null,
    subtitle: input.subtitle?.trim() || null,
    link: input.link?.trim() || null,
    position: (last?.position ?? -1) + 1,
  });
  refresh();
  return error ? { ok: false, error: error.message } : { ok: true };
}

/** Texte, mise en ligne, ordre ou suppression d'une photo éditoriale. */
export async function slideAction(form: FormData) {
  await requireStaff(["admin", "superviseur"]);
  const db = await supabaseServer();
  const id = String(form.get("id"));
  const op = String(form.get("op"));
  if (op === "save") {
    await db.from("home_slides").update({ title: clean(form.get("title")), subtitle: clean(form.get("subtitle")), link: clean(form.get("link")) }).eq("id", id);
  } else if (op === "toggle") {
    await db.from("home_slides").update({ active: form.get("active") === "true" }).eq("id", id);
  } else if (op === "move") {
    const { data: cur } = await db.from("home_slides").select("kind").eq("id", id).maybeSingle();
    const { data: list } = await db.from("home_slides").select("id").eq("kind", cur?.kind ?? "slide").order("position").order("created_at");
    const ids = (list ?? []).map((r: { id: string }) => r.id);
    const from = ids.indexOf(id);
    const to = Math.min(Math.max(Number(form.get("to")), 0), ids.length - 1);
    if (from >= 0 && from !== to) {
      ids.splice(to, 0, ids.splice(from, 1)[0]);
      await Promise.all(ids.map((sid, position) => db.from("home_slides").update({ position }).eq("id", sid)));
    }
  } else if (op === "delete") {
    const { data: row } = await db.from("home_slides").select("path").eq("id", id).maybeSingle();
    await db.from("home_slides").delete().eq("id", id);
    if (row?.path) await db.storage.from("product-images").remove([row.path]);
  }
  refresh();
}

/** Photo de couverture d'un univers (Studio, Accessories, Home). path vide = retirer. */
export async function setCoverAction(univers: string, path: string | null) {
  await requireStaff(["admin", "superviseur"]);
  const db = await supabaseServer();
  const { data: prev } = await db.from("univers").select("cover_path").eq("key", univers).maybeSingle();
  const { error } = await db.from("univers").update({ cover_path: path }).eq("key", univers);
  if (!error && prev?.cover_path && prev.cover_path !== path) await db.storage.from("product-images").remove([prev.cover_path]);
  refresh();
  return error ? { ok: false, error: error.message } : { ok: true };
}
