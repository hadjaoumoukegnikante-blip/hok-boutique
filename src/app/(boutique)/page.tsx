import { ArrowRight, FileText, MessageCircle, Smartphone, Truck } from "lucide-react";
import Link from "next/link";
import { EditorialCarousel } from "@/components/shop/EditorialCarousel";
import { NewArrivals } from "@/components/shop/NewArrivals";
import { ProductStrip } from "@/components/shop/ProductStrip";
import { ButtonLink, Container, ProductVisual, Reveal } from "@/components/ui";
import { getFeaturedProducts, getHomeSlides, getHomeStrip, getUnivers } from "@/lib/api";
import { shop } from "@/lib/config";

const steps = [
  { t: "Choisir", d: "Modèle, taille, couleur et tissu disponibles." },
  { t: "Verser l'acompte", d: "50 % via Orange Money, vérifié par la boutique." },
  { t: "Confection", d: "Suivez l'avancement depuis votre espace commande." },
  { t: "Livraison", d: "À Conakry, le solde est réglé à la réception." },
];

const reassurance = [
  { icon: Smartphone, t: "Orange Money", d: "Paiement vérifié par la boutique." },
  { icon: Truck, t: "Livraison à Conakry", d: "Frais affichés avant validation." },
  { icon: FileText, t: "Facture téléchargeable", d: "Solde restant toujours à jour." },
  { icon: MessageCircle, t: "WhatsApp Business", d: "Une question, une preuve de paiement." },
];

export default async function HomePage() {
  const [univers, featured, slides, strip] = await Promise.all([getUnivers(), getFeaturedProducts(), getHomeSlides(), getHomeStrip()]);

  return (
    <>
      {slides.length > 0 ? (
        <>
          {/* Photos éditoriales (gérées dans Admin, Page d'accueil) */}
          <Container className="pt-4 md:pt-8">
            <Reveal>
              <EditorialCarousel slides={slides} fallbackTitle={shop.tagline} />
            </Reveal>
          </Container>
        </>
      ) : (
        <>
      {/* Accroche */}
          <Container className="pt-10 text-center md:pt-24">
        <Reveal>
          <p className="eyebrow tracking-[0.28em]">{shop.signature}</p>
          <h1 className="title-serif mx-auto mt-5 max-w-4xl text-[clamp(40px,7vw,92px)] leading-[1.02]">
            {shop.tagline}
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-[#5E4B3A] md:text-[19px]">
            Vêtements confectionnés sur commande, accessoires et bougies. Livraison à Conakry.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/vetements" size="lg">Découvrir la collection</ButtonLink>
            <ButtonLink href="/suivi" variant="soft" size="lg">Suivre ma commande</ButtonLink>
          </div>
        </Reveal>
          </Container>

        </>
      )}

      {/* Bandeau défilant d'images détourées (Admin, Page d'accueil) */}
      {strip.length > 0 && (
        <div className="pt-8 md:pt-12">
          <ProductStrip items={strip} />
        </div>
      )}

      {/* Pièces du moment : visibles dès le haut de l'accueil */}
      <Container className={strip.length > 0 ? "pt-8 md:pt-12" : "pt-14 md:pt-20"}>
        <Reveal>
          <NewArrivals products={featured} title="Nos pièces du moment" />
        </Reveal>
      </Container>

      {/* Univers */}
      <Container className="pt-20 md:pt-28">
        <Reveal className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <h2 className="title-serif text-[44px] leading-[1.05] md:text-[52px]">
            Trois univers.
            <br />
            <span className="text-[#8A7663]">Une seule boutique.</span>
          </h2>
          <p className="max-w-sm text-base leading-relaxed text-[#5E4B3A]">
            Composez un seul panier avec des articles de la mode, des accessoires et de la maison.
          </p>
        </Reveal>
        <div className="grid gap-5 md:grid-cols-3">
          {univers.map((u, i) => (
            <Reveal key={u.key} delay={i * 0.08}>
              <Link href={`/${u.slug}`} className="lift group flex flex-col overflow-hidden rounded-[28px] bg-ecru">
                <ProductVisual univers={u.key} src={u.cover} alt={u.label} label="" className="h-[300px] md:h-[380px]">
                  <span className="glass-strong absolute bottom-5 left-5 rounded-full px-3.5 py-1.5 text-xs font-medium text-soft">
                    {u.key === "studio" ? "Sur commande" : "En stock"}
                  </span>
                </ProductVisual>
                <div className="px-6 pb-7 pt-6">
                  <p className="eyebrow">{u.brand}</p>
                  <p className="title-serif mt-1.5 text-[32px]">{u.label === "Home" ? "Maison" : u.label}</p>
                  <p className="mt-2 text-sm text-[#5E4B3A]">{u.subcategories.map((s) => s.label).slice(0, 4).join(" · ")}</p>
                  <p className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-medium text-brun">
                    Explorer
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.8} />
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>

      {/* Confection */}
      <Container className="pt-24 md:pt-28">
        <Reveal className="rounded-[28px] bg-ecru px-5 py-12 md:rounded-[36px] md:px-10 md:py-14">
          <p className="eyebrow text-center tracking-[0.2em]">Confection sur commande</p>
          <h2 className="title-serif mx-auto mt-3 max-w-2xl text-center text-[36px] leading-[1.1] md:text-[44px]">
            Votre tenue, en quatre étapes claires.
          </h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.t} className="rounded-3xl border border-white/90 bg-white/70 p-6">
                <span className="grid size-9 place-items-center rounded-full bg-brun text-[15px] font-semibold text-white">{i + 1}</span>
                <p className="mt-5 text-[17px] font-semibold">{s.t}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5E4B3A]">{s.d}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </Container>

      {/* Réassurance */}
      <Container className="pt-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reassurance.map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex items-start gap-3.5">
              <Icon className="mt-0.5 size-6 shrink-0 text-brun" strokeWidth={1.5} aria-hidden />
              <div>
                <p className="text-[15px] font-semibold">{t}</p>
                <p className="mt-1 text-sm text-[#5E4B3A]">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </>
  );
}
