import "server-only";
/**
 * Lecture des données publiques de la boutique (serveur).
 * Source : Supabase (vue « catalogue » et tables publiques).
 */
import { cache } from "react";
import { rowsToRules, rowsToUnivers, rowsToZones, rowToProduct, rowToSettings, rowToSlide } from "./db";
import { supabasePublic } from "./supabase/public";
import type { Announcement, HomeSlide, Product, Review, ShopData, Univers, UniversKey } from "./types";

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
  const list = await getUnivers();
  // « accessoires » remplace « bijoux » : l'adresse marche avant comme après le renommage en base
  return list.find((u) => u.slug === slug) ?? (slug === "accessoires" ? list.find((u) => u.key === "bijoux") : undefined);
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
  return (data ?? []).map(rowToSlide).filter((s) => s.kind === "slide");
});

/** Images détourées du bandeau défilant de l'accueil (gérées dans Admin, Page d'accueil). */
export const getHomeStrip = cache(async (): Promise<HomeSlide[]> => {
  const { data, error } = await supabasePublic().from("home_slides").select("*").eq("active", true).eq("kind", "strip").order("position").order("created_at");
  if (error) return []; // colonne absente avant la migration : pas de bandeau
  return (data ?? []).map(rowToSlide);
});

/** Messages de la banderole : actifs et dans leurs dates (jour de Conakry, UTC). */
export const getAnnouncements = cache(async (): Promise<Announcement[]> => {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabasePublic()
    .from("announcements")
    .select("id, message, link, tone, starts_on, ends_on")
    .eq("active", true)
    .order("position")
    .order("created_at");
  if (error) return []; // table absente avant la migration : pas de banderole
  return (data ?? [])
    .filter((a) => (!a.starts_on || a.starts_on <= today) && (!a.ends_on || a.ends_on >= today))
    .map((a) => ({ id: a.id, message: a.message, link: a.link, tone: a.tone }));
});

/** Produits mis en avant sur l'accueil : nouveautés d'abord, puis le reste du catalogue (8 au plus). */
export async function getFeaturedProducts(): Promise<Product[]> {
  const { products } = await getShopData();
  const rank = (p: Product) => (p.isNew ? 0 : 1) + (p.outOfStock || p.available === 0 ? 2 : 0);
  return [...products].sort((a, b) => rank(a) - rank(b)).slice(0, 16);
}

/** Avis publiés d'un produit (les avis en attente ne sont jamais renvoyés). */
export async function getReviews(productId: string): Promise<Review[]> {
  const { data, error } = await supabasePublic()
    .from("product_reviews")
    .select("id, name, rating, comment, verified, created_at")
    .eq("product_id", productId)
    .eq("status", "publie")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) return [];
  return (data ?? []).map((r) => ({ id: r.id, name: r.name, rating: r.rating, comment: r.comment, verified: r.verified, createdAt: r.created_at }));
}
