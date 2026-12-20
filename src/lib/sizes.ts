/**
 * Grille de référence H.O.K Boutique (en cm, à titre indicatif).
 * Une seule source pour la page « Guide des tailles » et la fiche produit.
 */
export type SizeRow = { equivalence: string; poitrine: string; taille: string; hanches: string; poids: string };

export const sizeChart: Record<string, SizeRow> = {
  S: { equivalence: "36", poitrine: "84 à 88", taille: "66 à 70", hanches: "94 à 98", poids: "50 à 58 kg" },
  M: { equivalence: "38", poitrine: "89 à 94", taille: "71 à 76", hanches: "100 à 105", poids: "59 à 67 kg" },
  L: { equivalence: "40", poitrine: "95 à 101", taille: "77 à 83", hanches: "106 à 112", poids: "68 à 77 kg" },
  XL: { equivalence: "42", poitrine: "102 à 108", taille: "84 à 90", hanches: "113 à 120", poids: "78 à 87 kg" },
  XXL: { equivalence: "44", poitrine: "109 à 116", taille: "91 à 98", hanches: "121 à 128", poids: "88 à 98 kg" },
  "3XL": { equivalence: "46", poitrine: "117 à 124", taille: "99 à 106", hanches: "129 à 136", poids: "99 kg et plus" },
};

/** Mensurations d'une taille, quel que soit le libellé saisi dans l'admin (« xxl », « XXL »…). */
export function measurementsFor(size?: string) {
  if (!size) return undefined;
  return sizeChart[size.trim().toUpperCase()];
}

/** Texte affiché au-dessus du bouton de commande des vêtements confectionnés à la commande. */
export function madeToOrderNotice(makingDays?: number | null) {
  const delai = makingDays ? `${makingDays} jour${makingDays > 1 ? "s" : ""} ouvré${makingDays > 1 ? "s" : ""}` : "4 à 6 jours ouvrés";
  return `Chaque pièce H.O.K Boutique est confectionnée spécialement à votre commande (délai : ${delai}). En raison de cette fabrication personnalisée, les articles ne sont pas remboursables, mais nous vous accompagnons avant et après la commande pour garantir un tombé parfait.`;
}
