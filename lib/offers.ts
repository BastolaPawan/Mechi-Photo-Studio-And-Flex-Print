export type OfferCore = {
  number: number;
  slug: string;
  name: string;
  category: string;
  icon: string;
  targetCustomer: string;
  price: number;
  originalPrice: number | null;
  cost: number;
  included: string;
  bonus: string;
  scarcityText: string;
  guarantee: string;
  upsell: string;
  status: string;
  featured: boolean;
  badge: string | null;
  seasonTags: string[];
  slotsLimit: number | null;
  slotsClaimed: number;
  startsAt: Date | string | null;
  endsAt: Date | string | null;
  sortOrder: number;
};

export function profit(price: number, cost: number) {
  return price - cost;
}

export function marginPercent(price: number, cost: number) {
  return price <= 0 ? 0 : (profit(price, cost) / price) * 100;
}

export function saving(originalPrice: number | null, price: number) {
  return originalPrice && originalPrice > price ? originalPrice - price : 0;
}

export function isOfferLiveWindow(offer: Pick<OfferCore, "status" | "startsAt" | "endsAt">, now = new Date()) {
  if (offer.status !== "live") return false;
  const start = offer.startsAt ? new Date(offer.startsAt) : null;
  const end = offer.endsAt ? new Date(offer.endsAt) : null;
  return (!start || start <= now) && (!end || end >= now);
}

export function slugify(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function comboCalculation(offers: Array<{ price: number; cost: number }>, discountPercent = 0) {
  const originalPrice = offers.reduce((sum, offer) => sum + offer.price, 0);
  const cost = offers.reduce((sum, offer) => sum + offer.cost, 0);
  const price = Math.round(originalPrice * (1 - discountPercent / 100));
  return { originalPrice, cost, price, profit: profit(price, cost), margin: marginPercent(price, cost) };
}

export function publicOffer<T extends Record<string, unknown>>(offer: T) {
  const result = { ...offer } as Record<string, unknown>;
  delete result.cost;
  delete result.status;
  delete result.createdAt;
  delete result.updatedAt;
  const imageData = result.imageData;
  delete result.imageData;
  result.imageUrl = typeof imageData === "string" && typeof result.slug === "string"
    ? `/api/offers/${encodeURIComponent(result.slug)}/image`
    : null;
  return result;
}

export const MAX_OFFER_IMAGE_BYTES = 2 * 1024 * 1024;

export function decodeOfferImage(imageData: unknown) {
  if (typeof imageData !== "string") return null;
  const match = imageData.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) return null;

  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length === 0 || bytes.length > MAX_OFFER_IMAGE_BYTES) return null;
  const validSignature = match[1] === "image/jpeg"
    ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    : match[1] === "image/png"
      ? bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
      : match[1] === "image/gif"
        ? bytes.subarray(0, 6).toString("ascii").match(/^GIF8[79]a$/) !== null
        : bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";

  return validSignature ? { mediaType: match[1], bytes } : null;
}
