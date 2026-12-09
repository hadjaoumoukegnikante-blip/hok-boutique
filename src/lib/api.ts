import "server-only";
/**
 * Lecture des données publiques de la boutique (serveur).
 * Source : Supabase (vue « catalogue » et tables publiques).
 */
import { cache } from "react";
import { rowsToRules, rowsToUnivers, rowsToZones, rowToProduct, rowToSettings, rowToSlide } from "./db";
import { supabasePublic } from "./supabase/public";
import type { HomeSlide, Product, ShopData, Univers, UniversKey } from "./types";

export const getShopData = cache(async (): Promise<ShopData> => {
  const db = supabasePublic();
  const [p, u, s, st, z, r] = await Promise.all([
    db.from("catalogue").select("*").order("created_at"),
    db.from("univers").select("*"),
    db.from("subcategories").select("*").eq("active", true),
    db.from("settings").select("*").eq("id", 1).maybeSingle(),
    db.from("delivery_zones").select("*").eq("active", true),
    db.from("payment_rules").select("*"),
  ]);
  const err = p.error ?? u.error ?? s.error ?? st.error ?? z.error ?? r.error;
  if (err) throw new Error(`Lecture Supabase impossible : ${err.message}`);
  return {
    products: (p.data ?? []).map(rowToProduct),
    univers: rowsToUnivers(u.data ?? [], s.data ?? []),
    settings: rowToSettings(st.data),
    zones: rowsToZones(z.data ?? []),
    rules: rowsToRules(r.data ?? []),
  };
});

export async function getUnivers(): Promise<Univers[]> {
  return (await getShopData()).univers;
}

export async function getUniversBySlug(slug: string): Promise<Univers | undefined> {
  return (await getUnivers()).find((u) => u.slug === slug);
}

export async function getProducts(filter?: { univers?: UniversKey; subcategory?: string }): Promise<Product[]> {
  return (await getShopData()).products.filter(
    (p) => (!filter?.univers || p.univers === filter.univers) && (!filter?.subcategory || p.subcategory === filter.subcategory),
  );
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await getShopData()).products.find((p) => p.slug === slug);
}

export async function getNewProducts(): Promise<Product[]> {
  return (await getShopData()).products.filter((p) => p.isNew);
}

/** Photos éditoriales de l'accueil (actives, dans l'ordre choisi dans l'admin). */
export const getHomeSlides = cache(async (): Promise<HomeSlide[]> => {
  const { data, error } = await supabasePublic().from("home_slides").select("*").eq("active", true).order("position").order("created_at");
  if (error) return []; // l'accueil reste affichable même si la table manque
  return (data ?? []).map(rowToSlide);
});

/** Produits mis en avant sur l'accueil : nouveautés d'abord, puis le reste du catalogue (8 au plus). */
export async function getFeaturedProducts(): Promise<Product[]> {
  const { products } = await getShopData();
  const rank = (p: Product) => (p.isNew ? 0 : 1) + (p.outOfStock || p.available === 0 ? 2 : 0);
  return [...products].sort((a, b) => rank(a) - rank(b)).slice(0, 8);
}
