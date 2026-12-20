"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/staff";

const clean = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};
const tone = (v: FormDataEntryValue | null) => (["brun", "bordeaux", "beige"].includes(String(v)) ? String(v) : "brun");

function refresh() {
  revalidatePath("/admin/promotions");
  revalidatePath("/", "layout");
}

/** Création, modification, mise en ligne, ordre ou suppression d'un message de la banderole. */
export async function announcementAction(form: FormData): Promise<void> {
  await requireStaff(["admin", "superviseur"]);
  const db = await supabaseServer();
  const op = String(form.get("op"));
  const id = String(form.get("id") ?? "");
  let error: { message: string } | null = null;

  if (op === "create" || op === "save") {
    const row = {
      message: String(form.get("message") ?? "").trim(),
      link: clean(form.get("link")),
      tone: tone(form.get("tone")),
      starts_on: clean(form.get("starts_on")),
      ends_on: clean(form.get("ends_on")),
    };
    if (!row.message) throw new Error("Le message est vide.");
    if (row.message.length > 140) throw new Error("Message trop long (140 caractères au plus).");
    if (row.starts_on && row.ends_on && row.ends_on < row.starts_on) throw new Error("La date de fin est avant la date de début.");
    if (op === "create") {
      const { data: last } = await db.from("announcements").select("position").order("position", { ascending: false }).limit(1).maybeSingle();
      ({ error } = await db.from("announcements").insert({ ...row, position: (last?.position ?? -1) + 1 }));
    } else {
      ({ error } = await db.from("announcements").update(row).eq("id", id));
    }
  } else if (op === "toggle") {
    ({ error } = await db.from("announcements").update({ active: form.get("active") === "true" }).eq("id", id));
  } else if (op === "move") {
    const { data: list } = await db.from("announcements").select("id").order("position").order("created_at");
    const ids = (list ?? []).map((r: { id: string }) => r.id);
    const from = ids.indexOf(id);
    const to = Math.min(Math.max(Number(form.get("to")), 0), ids.length - 1);
    if (from >= 0 && from !== to) {
      ids.splice(to, 0, ids.splice(from, 1)[0]);
      await Promise.all(ids.map((aid, position) => db.from("announcements").update({ position }).eq("id", aid)));
    }
  } else if (op === "delete") {
    ({ error } = await db.from("announcements").delete().eq("id", id));
  }
  refresh();
  if (error) throw new Error(error.message);
}
