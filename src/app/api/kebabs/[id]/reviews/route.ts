import { NextRequest, NextResponse } from "next/server";

import { checkRateLimit } from "@/lib/rate-limit";
import { getPrismaClient } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validation";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      { error: "Configuration manquante: DATABASE_URL" },
      { status: 503 },
    );
  }

  const { id } = await context.params;
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  const rate = checkRateLimit(`review-create:${ip}`, 15, 60 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Trop d'avis envoyes, reessaie plus tard." },
      { status: 429 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Donnees invalides", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  if (parsed.data.honeypot) {
    return NextResponse.json({ error: "Spam detecte" }, { status: 400 });
  }

  const kebab = await prisma.kebab.findUnique({ where: { id } });
  if (!kebab) {
    return NextResponse.json({ error: "Kebab introuvable" }, { status: 404 });
  }

  await prisma.review.create({
    data: {
      kebabId: id,
      userName: parsed.data.userName,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    },
  });

  const aggregation = await prisma.review.aggregate({
    where: { kebabId: id },
    _count: true,
    _avg: { rating: true },
  });

  await prisma.kebab.update({
    where: { id },
    data: {
      reviewCount: aggregation._count,
      avgRating: Number((aggregation._avg.rating ?? 0).toFixed(2)),
    },
  });

  return NextResponse.json({ message: "Avis ajoute." }, { status: 201 });
}
