// Modèle de données du front. Les mêmes formes serviront de contrat avec le backend.

export type UniversKey = "studio" | "bijoux" | "maison";

export type ProductStatus =
  | "en_stock"
  | "sur_commande" // confection sur commande
  | "precommande"
  | "indisponible";

export type OrderStatus =
  | "en_attente_paiement"
  | "paiement_a_verifier"
  | "confirmee"
  | "en_preparation"
  | "partiellement_prete"
  | "prete_a_expedier"
  | "expediee"
  | "livree"
  | "annulee";

export type PaymentStatus =
  | "en_attente"
  | "preuve_recue"
  | "a_verifier"
  | "partiellement_paye"
  | "paye"
  | "echec"
  | "rembourse";

export type PaymentMode = "orange_money" | "a_la_livraison";

export interface SubCategory {
  slug: string;
  label: string;
  active: boolean;
}

export interface Univers {
  key: UniversKey;
  slug: string; // segment d'URL
  label: string; // libellé du menu
  brand: string; // H.O.K Studio, H.O.K Accessories, H.O.K Home
  tagline: string;
  cover?: string; // photo de couverture (URL publique), modifiable dans l'admin
  subcategories: SubCategory[];
}

export interface HomeSlide {
  id: string;
  image: string; // URL publique
  path: string;
  title: string | null;
  subtitle: string | null;
  link: string | null;
  position: number;
  active: boolean;
  kind: "slide" | "strip"; // photo du carrousel, ou image détourée du bandeau défilant
}

export type AnnouncementTone = "brun" | "bordeaux" | "beige";

/** Message de la banderole affichée sous le menu de la boutique. */
export interface Announcement {
  id: string;
  message: string;
  link: string | null;
  tone: AnnouncementTone;
}

export type VariantKind = "taille" | "couleur" | "senteur" | "modele";

export interface VariantOption {
  value: string;
  label: string;
  hex?: string; // pour les couleurs
  stock?: number; // stock par option, si géré
}

export interface VariantGroup {
  kind: VariantKind;
  label: string;
  options: VariantOption[];
}

/** Mensurations en centimètres, pour la confection sur mesure. */
export interface Measurements {
  poitrine: string;
  taille: string;
  hanches: string;
  longueur: string;
  hauteur?: string;
  note?: string;
}

/** Tissu utilisé par un modèle : il fixe la couleur et la quantité consommée. */
export interface FabricUse {
  materialId: string;
  meters: number;
  color: string;
  hex: string;
  pattern?: "uni" | "rayures";
}

export interface Product {
  id: string;
  ref: string; // référence unique
  slug: string;
  name: string;
  description: string;
  price: number; // GNF
  univers: UniversKey;
  subcategory: string; // slug de sous-catégorie
  images: string[]; // URLs ; vide = visuel de remplacement
  variants: VariantGroup[];
  fabrics?: string[]; // tissus au choix (si plusieurs)
  fabric?: FabricUse; // tissu imposé par le modèle
  pricePending?: boolean; // prix à confirmer par la boutique
  stock: number; // quantité disponible (produits finis)
  status: ProductStatus;
  makingDays?: number; // délai de confection
  deliveryDays?: number; // délai de livraison
  isNew?: boolean;
  createdAt: string;
  available?: number; // quantité vendable calculée par la base (stock libre ou tissu libre)
  active?: boolean;
  subcategoryId?: string | null;
  isDemo?: boolean;
  outOfStock?: boolean;
  modelInfo?: string | null; // mensurations du mannequin (vêtements), saisies dans l'admin // rupture de stock (statut réglé dans l'admin)
}

/** Paramètres de la boutique, lus dans la base (modifiables dans l'admin). */
export interface ShopSettings {
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  domain: string | null;
  workshop: string | null;
  omMerchantCode: string | null;
  omBeneficiary: string | null;
  rccm: string | null;
  nif: string | null;
  reservationHours: number | null;
  extraShipmentFee: number;
  deliveryProvisional: boolean;
}

export interface PaymentRule {
  univers: UniversKey;
  depositRate: number;
  allowCashOnDelivery: boolean;
  requiresMakingAcceptance: boolean;
}

export interface ShopData {
  products: Product[];
  univers: Univers[];
  settings: ShopSettings;
  zones: DeliveryZone[];
  rules: Record<UniversKey, PaymentRule>;
}

export interface CartLine {
  key: string; // productId + variantes
  productId: string;
  qty: number;
  selection: Partial<Record<VariantKind, string>>;
  fabric?: string;
  measurements?: Measurements; // saisies sur le site
  measurementsByWhatsapp?: boolean; // le client enverra ses mesures sur WhatsApp
}

export interface DeliveryZone {
  commune: string;
  fee: number; // GNF
}

export interface AppliedPromo {
  code: string;
  kind: "pourcentage" | "montant";
  value: number;
  univers?: UniversKey[] | null;
}

export interface Promo {
  code: string;
  kind: "pourcentage" | "montant";
  value: number;
  minPurchase?: number;
  startsAt?: string;
  endsAt?: string;
  maxUses?: number;
  used: number;
  univers?: UniversKey[]; // vide = tous
  cumulable: boolean;
  active: boolean;
}

export interface Customer {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  commune: string;
  quartier: string;
  address: string;
  marketingConsent: boolean;
}

export interface OrderLine {
  productId: string;
  ref: string;
  name: string;
  univers: UniversKey;
  variantLabel: string;
  qty: number;
  unitPrice: number;
  madeToOrder: boolean;
  measurements?: Measurements;
  measurementsByWhatsapp?: boolean;
}

export interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  mode: PaymentMode;
  payerNumber?: string; // numéro Orange Money du payeur
  status: PaymentStatus;
  proofUrl?: string;
  verifiedBy?: string;
}

export interface Order {
  ref: string; // HOK-AAAAMMJJ-XXXX
  createdAt: string;
  customer: Customer;
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  deliveryFee: number;
  total: number;
  depositDue: number; // montant exigé avant confection / livraison
  paid: number;
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  payments: PaymentRecord[];
  makingDays?: number;
  deliveryDays?: number;
  splitDelivery: boolean;
  invoiceNumber: string;
  expiresAt?: string | null;
}

export interface Review {
  id: string;
  name: string;
  rating: number; // 1 à 5
  comment: string;
  verified: boolean; // achat vérifié (référence + téléphone)
  createdAt: string;
}
