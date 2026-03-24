import { NextResponse } from "next/server";

import { geocodeAddress } from "@/lib/geo";
import { getPrismaClient } from "@/lib/prisma";
import { toKebabItem } from "@/lib/serializers";
import { kebabUpdateSchema } from "@/lib/validation";

export async function GET(
  _: Request,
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

  const kebab = await prisma.kebab.findUnique({
    where: { id },
    include: {
      reviews: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!kebab) {
    return NextResponse.json({ error: "Kebab introuvable" }, { status: 404 });
  }

  return NextResponse.json({ item: toKebabItem(kebab) });
}

export async function PATCH(
  request: Request,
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
  const body = await request.json().catch(() => null);
  const parsed = kebabUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Donnees invalides", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  if (parsed.data.honeypot) {
    return NextResponse.json({ error: "Spam detecte" }, { status: 400 });
  }

  const current = await prisma.kebab.findUnique({ where: { id } });
  if (!current) {
    return NextResponse.json({ error: "Kebab introuvable" }, { status: 404 });
  }

  let latitude = current.latitude;
  let longitude = current.longitude;

  const locationChanged =
    current.address !== parsed.data.address ||
    current.city !== parsed.data.city;

  if (locationChanged) {
    const geocoded = await geocodeAddress(
      `${parsed.data.address}, ${parsed.data.city}`,
    );

    if (!geocoded) {
      return NextResponse.json(
        { error: "Adresse introuvable. Sois plus precis dans la saisie." },
        { status: 400 },
      );
    }

    latitude = geocoded.latitude;
    longitude = geocoded.longitude;
  }

  const updated = await prisma.kebab.update({
    where: { id },
    data: {
      name: parsed.data.name,
      address: parsed.data.address,
      city: parsed.data.city,
      region: parsed.data.region,
      price: parsed.data.price,
      priceVerified: true,
      imageUrl: parsed.data.imageUrl,
      description: parsed.data.description,
      latitude,
      longitude,
      isValidated: false,
    },
    include: {
      reviews: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return NextResponse.json({
    message: "Fiche modifiee. Elle sera reverifiee par la communaute.",
    item: toKebabItem(updated),
  });
}
