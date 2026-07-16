import { createHmac, randomUUID } from "crypto";
import { headers } from "next/headers";

/** Best-effort client IP from proxy headers. Never trust this for anything beyond rate limiting. */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const real = h.get("x-real-ip");
  if (real) return real.trim();
  return "unknown";
}

/** We never store raw IPs — only an HMAC hash, so a DB leak doesn't expose guest IPs. */
export function hashIp(ip: string): string {
  const secret = process.env.IP_HASH_SECRET;
  if (!secret) throw new Error("IP_HASH_SECRET is not set");
  return createHmac("sha256", secret).update(ip).digest("hex");
}

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
};

export function safeExtensionForMime(mime: string): string | null {
  return ALLOWED_IMAGE_TYPES[mime] ?? null;
}

/** Generates a random, collision-safe filename — never derived from user input, so no path traversal. */
export function generateSafeFilename(mime: string): string | null {
  const ext = safeExtensionForMime(mime);
  if (!ext) return null;
  return `${randomUUID()}.${ext}`;
}
