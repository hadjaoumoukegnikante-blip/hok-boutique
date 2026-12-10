import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogView } from "@/components/shop/CatalogView";
import { Container, Reveal } from "@/components/ui";
import { getProducts, getUnivers, getUniversBySlug } from "@/lib/api";

export async function generateStaticParams() {
  const u = await getUnivers();
  // « accessoires » toujours généré : l'univers Bijoux est renommé Accessoires
  return [...new Set([...u.map((x) => x.slug), "accessoires"])].map((univers) => ({ univers }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ univers: string }> }): Promise<Metadata> {
  const u = await getUniversBySlug((await params).univers);
  return { title: u ? `${u.label} · ${u.brand}` : "Collection" };
}

export default async function UniversPage({ params }: { params: Promise<{ univers: string }> }) {
  const u = await getUniversBySlug((await params).univers);
  if (!u) notFound();
  const products = await getProducts({ univers: u.key });

  return (
    <Container>
      {u.cover && (
        <Reveal className="pt-6 md:pt-8">
          <div className="relative h-[220px] overflow-hidden rounded-[28px] md:h-[340px] md:rounded-[36px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u.cover} alt={`${u.brand}, photo de couverture`} className="absolute inset-0 size-full object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-encre/45 via-encre/5 to-transparent" />
            <p className="absolute bottom-5 left-6 text-xs font-semibold uppercase tracking-[0.2em] text-white md:bottom-7 md:left-8">{u.brand}</p>
          </div>
        </Reveal>
      )}
      <Reveal className={u.cover ? "pb-10 pt-8 md:pt-10" : "pb-10 pt-14 md:pt-20"}>
        <p className="eyebrow">{u.brand}</p>
        <h1 className="title-serif mt-3 text-[52px] leading-none md:text-[72px]">{u.key === "maison" ? "Maison" : u.label}</h1>
        <p className="mt-4 max-w-lg text-lg text-[#5E4B3A]">{u.tagline}</p>
        {u.key === "studio" && (
          <p className="mt-5 inline-flex rounded-full bg-ecru px-4 py-2 text-sm text-soft">
            Confection sur commande · acompte de 50 % · délais affichés sur chaque modèle
          </p>
        )}
      </Reveal>
      <Suspense>
        <CatalogView univers={u} products={products} />
      </Suspense>
    </Container>
  );
}
