/**
 * Guide des tailles H.O.K Studio (en cm, à titre indicatif).
 * Une seule source pour la page « Guide des tailles » et la fiche produit.
 */
export const sizeChart: Record<string, { poitrine: string; taille: string; hanches: string }> = {
  M: { poitrine: "88 à 92", taille: "70 à 74", hanches: "96 à 100" },
  L: { poitrine: "96 à 100", taille: "78 à 82", hanches: "104 à 108" },
  XL: { poitrine: "104 à 108", taille: "86 à 90", hanches: "112 à 116" },
  XXL: { poitrine: "112 à 116", taille: "94 à 98", hanches: "120 à 124" },
};

/** Mensurations d'une taille, quel que soit le libellé saisi dans l'admin (« xxl », « XXL »…). */
export function measurementsFor(size?: string) {
  if (!size) return undefined;
  return sizeChart[size.trim().toUpperCase()];
}
