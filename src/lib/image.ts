"use client";

/**
 * Réduit une photo avant l'envoi : 1600 px de large au plus, JPEG qualité 0,82.
 * Une photo de téléphone ou une capture PNG de 2 à 5 Mo passe à 200-400 Ko,
 * ce qui garde la boutique rapide sur une connexion mobile.
 * En cas d'échec (format non lu par le navigateur), le fichier d'origine est gardé.
 */
export async function compressImage(file: File, maxSide = 1600, quality = 0.82, keepAlpha = false): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    if (!keepAlpha) {
      ctx.fillStyle = "#ffffff"; // fond blanc pour les PNG transparents
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    if (keepAlpha) {
      const removed = removeFlatBackground(ctx, w, h);
      // Image déjà détourée et assez légère : on garde le fichier d'origine
      if (!removed && file.size < 600 * 1024 && scale === 1) return file;
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", quality));
      if (!blob || blob.type !== "image/webp") return file;
      return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
    }
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", quality));
    if (!blob || blob.size >= file.size) return file; // déjà léger : on garde l'original
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: blob.type });
  } catch {
    return file;
  }
}

/**
 * Détourage automatique pour le bandeau : si l'image a un fond uni (blanc, beige, gris clair…)
 * au lieu d'un vrai fond transparent, ce fond est effacé en partant des bords.
 * Seuls les pixels reliés au bord et proches de la couleur du fond disparaissent,
 * le produit lui-même reste intact. Renvoie true si un fond a été retiré.
 */
function removeFlatBackground(ctx: CanvasRenderingContext2D, w: number, h: number): boolean {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const at = (x: number, y: number) => (y * w + x) * 4;
  // Déjà transparent sur les bords : rien à faire
  const corners = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)];
  if (corners.some((i) => d[i + 3] < 250)) return false;
  // Couleur du fond = moyenne des coins, qui doivent se ressembler
  const bg = [0, 1, 2].map((c) => corners.reduce((s, i) => s + d[i + c], 0) / 4);
  const dist = (i: number) => Math.max(Math.abs(d[i] - bg[0]), Math.abs(d[i + 1] - bg[1]), Math.abs(d[i + 2] - bg[2]));
  if (corners.some((i) => dist(i) > 24)) return false; // fond non uni (photo) : on ne touche à rien
  const HARD = 18; // effacé
  const SOFT = 42; // bord adouci
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  let cleared = 0;
  while (stack.length) {
    const p = stack.pop()!;
    if (seen[p]) continue;
    seen[p] = 1;
    const i = p * 4;
    const k = dist(i);
    if (k > SOFT) continue;
    if (k <= HARD) {
      d[i + 3] = 0;
      cleared++;
    } else {
      d[i + 3] = Math.round((d[i + 3] * (k - HARD)) / (SOFT - HARD));
      continue; // on ne propage pas au-delà du bord adouci
    }
    const x = p % w;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (p >= w) stack.push(p - w);
    if (p < w * (h - 1)) stack.push(p + w);
  }
  if (cleared < w * h * 0.05) return false;
  ctx.putImageData(img, 0, 0);
  return true;
}

/** Envoie une photo (compressée) dans le dossier public des photos. Renvoie son chemin. */
export async function uploadPhoto(
  upload: (path: string, file: File) => Promise<{ error: { message: string } | null }>,
  folder: string,
  original: File,
  opts: { maxSide?: number; keepAlpha?: boolean } = {},
): Promise<{ path?: string; error?: string }> {
  if (original.size > 15 * 1024 * 1024) return { error: `${original.name} dépasse 15 Mo.` };
  const file = await compressImage(original, opts.maxSide ?? 1600, 0.82, opts.keepAlpha ?? false);
  if (file.size > 5 * 1024 * 1024) return { error: `${original.name} reste trop lourde après réduction (5 Mo max).` };
  const ext = file.type === "image/jpeg" ? "jpg" : (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await upload(path, file);
  return error ? { error: error.message } : { path };
}
