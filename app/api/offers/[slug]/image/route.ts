import { NextResponse } from "next/server";
import { decodeOfferImage } from "@/lib/offers";
import { hasDatabaseUrl, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { slug: string } }) {
  if (!hasDatabaseUrl()) return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const now = new Date();
  let offer;
  try {
    offer = await prisma.offer.findFirst({
      where: {
        slug: params.slug,
        status: "live",
        OR: [{ startsAt: null }, { startsAt: { lte: now } }],
      },
      select: { imageData: true, endsAt: true, slotsLimit: true, slotsClaimed: true },
    });
  } catch (error) {
    console.error("Could not load offer image:", error);
    return NextResponse.json({ error: "Offer image unavailable" }, { status: 503 });
  }
  if (!offer || (offer.endsAt && offer.endsAt < now) || (offer.slotsLimit != null && offer.slotsLimit <= offer.slotsClaimed))
    return NextResponse.json({ error: "Offer image not found" }, { status: 404 });

  const image = decodeOfferImage(offer.imageData);
  if (!image) return NextResponse.json({ error: "Offer image not found" }, { status: 404 });

  return new NextResponse(image.bytes, {
    headers: {
      "Content-Type": image.mediaType,
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
