"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/staff";

/** Publier, refuser ou supprimer un avis client. */
export async function reviewAction(form: FormData) {
  await requireStaff(["admin", "superviseur"]);
  const db = await supabaseServer();
  const id = String(form.get("id"));
  const op = String(form.get("op"));
  if (op === "delete") await db.from("product_reviews").delete().eq("id", id);
  else if (op === "publie" || op === "refuse" || op === "en_attente") await db.from("product_reviews").update({ status: op }).eq("id", id);
  revalidatePath("/admin/avis");
  revalidatePath("/produit/[slug]", "page");
}
