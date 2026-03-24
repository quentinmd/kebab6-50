import { NextRequest, NextResponse } from "next/server";

import { checkRateLimit } from "@/lib/rate-limit";
import { getPrismaClient } from "@/lib/prisma";
import { reportSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      { error: "Configuration manquante: DATABASE_URL" },
      { status: 503 },
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rate = checkRateLimit(`report-create:${ip}`, 20, 60 * 60 * 1000);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Trop de signalements, reessaie plus tard." },
      { status: 429 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = reportSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Donnees invalides", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  if (parsed.data.honeypot) {
    return NextResponse.json({ error: "Spam detecte" }, { status: 400 });
  }

  if (parsed.data.targetType === "KEBAB" && !parsed.data.kebabId) {
    return NextResponse.json(
      { error: "kebabId requis pour ce signalement" },
      { status: 400 },
    );
  }

  if (parsed.data.targetType === "REVIEW" && !parsed.data.reviewId) {
    return NextResponse.json(
      { error: "reviewId requis pour ce signalement" },
      { status: 400 },
    );
  }

  const report = await prisma.report.create({
    data: {
      targetType: parsed.data.targetType,
      reason: parsed.data.reason,
      kebabId: parsed.data.kebabId,
      reviewId: parsed.data.reviewId,
    },
  });

  if (parsed.data.kebabId) {
    const count = await prisma.report.count({
      where: { kebabId: parsed.data.kebabId, status: "PENDING" },
    });

    if (count >= 3) {
      await prisma.kebab.update({
        where: { id: parsed.data.kebabId },
        data: { isFlagged: true },
      });
    }
  }

  return NextResponse.json(
    { report, message: "Signalement enregistre." },
    { status: 201 },
  );
}
