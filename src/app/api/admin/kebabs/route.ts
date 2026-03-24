import { NextRequest, NextResponse } from "next/server";

import { isAdminAuthorized } from "@/lib/admin-auth";
import { getPrismaClient } from "@/lib/prisma";
import { toKebabItem } from "@/lib/serializers";
import { adminModerationSchema } from "@/lib/validation";

function buildWhere(status: string | null) {
  if (status === "approved") {
    return { isValidated: true };
  }

  if (status === "rejected") {
    return { isValidated: false, isFlagged: true };
  }

  if (status === "flagged") {
    return { isFlagged: true };
  }

  return { isValidated: false, isFlagged: false };
}

export async function GET(request: NextRequest) {
  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      { error: "Configuration manquante: DATABASE_URL" },
      { status: 503 },
    );
  }

  const auth = isAdminAuthorized(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: 401 });
  }

  const status = request.nextUrl.searchParams.get("status");
  const city = request.nextUrl.searchParams.get("city")?.trim();
  const address = request.nextUrl.searchParams.get("address")?.trim();

  const items = await prisma.kebab.findMany({
    where: {
      ...buildWhere(status),
      city: city
        ? {
            contains: city,
            mode: "insensitive",
          }
        : undefined,
      address: address
        ? {
            contains: address,
            mode: "insensitive",
          }
        : undefined,
    },
    include: {
      reviews: {
        orderBy: { createdAt: "desc" },
        take: 3,
      },
      _count: {
        select: { reports: true },
      },
    },
    orderBy: [{ createdAt: "desc" }],
    take: 300,
  });

  return NextResponse.json({
    items: items.map((item) => ({
      ...toKebabItem(item),
      reportCount: item._count.reports,
      moderationStatus: item.isValidated
        ? "approved"
        : item.isFlagged
          ? "rejected"
          : "pending",
    })),
  });
}

export async function PATCH(request: NextRequest) {
  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      { error: "Configuration manquante: DATABASE_URL" },
      { status: 503 },
    );
  }

  const auth = isAdminAuthorized(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = adminModerationSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Action admin invalide", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;

  const updated = await prisma.kebab.update({
    where: { id: data.id },
    data:
      data.action === "approve"
        ? { isValidated: true, isFlagged: false }
        : data.action === "reject"
          ? { isValidated: false, isFlagged: true }
          : { isFlagged: false },
  });

  return NextResponse.json({
    message: "Moderation appliquee",
    item: {
      id: updated.id,
      isValidated: updated.isValidated,
      isFlagged: updated.isFlagged,
    },
  });
}
