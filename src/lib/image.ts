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
    // Images détourées (bandeau) : WebP garde la transparence ; sinon JPEG
    const type = keepAlpha ? "image/webp" : "image/jpeg";
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, type, quality));
    if (!blob || blob.size >= file.size || (keepAlpha && blob.type !== "image/webp")) return file; // déjà léger, ou WebP non géré : on garde l'original
    return new File([blob], file.name.replace(/\.\w+$/, "") + (keepAlpha ? ".webp" : ".jpg"), { type: blob.type });
  } catch {
    return file;
  }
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
