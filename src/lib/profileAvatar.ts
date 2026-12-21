export const AVATAR_BUCKET = "profile-avatars";
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

export function avatarInitials(name?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toLocaleUpperCase("pt-BR");
}

export function avatarFileError(file: Pick<File, "type" | "size">): string | null {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return "Envie uma imagem PNG, JPEG ou WebP.";
  if (file.size === 0 || file.size > AVATAR_MAX_BYTES) return "A foto deve ter até 2 MB e não pode estar vazia.";
  return null;
}

export function ownAvatarPath(path: string | null | undefined, userId: string): string | null {
  if (!path || !path.startsWith(`${userId}/`)) return null;
  return /^[a-f0-9-]{36}\.webp$/.test(path.slice(userId.length + 1)) ? path : null;
}

/** Re-encode rather than upload the original: small square, no original metadata. */
export async function prepareAvatar(file: File): Promise<Blob> {
  const error = avatarFileError(file);
  if (error) throw new Error(error);
  let image: ImageBitmap;
  try { image = await createImageBitmap(file); }
  catch { throw new Error("Não foi possível ler essa imagem. Escolha outra foto."); }
  try {
    if (!image.width || !image.height || image.width * image.height > 16_000_000) throw new Error("Escolha uma foto com até 16 milhões de pixels.");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Não foi possível preparar a foto.");
    const side = Math.min(image.width, image.height);
    ctx.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 256, 256);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob(
      blob => blob ? resolve(blob) : reject(new Error("Não foi possível preparar a foto.")), "image/webp", 0.85,
    ));
  } finally { image.close(); }
}