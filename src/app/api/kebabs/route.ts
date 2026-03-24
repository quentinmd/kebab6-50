import { NextRequest, NextResponse } from "next/server";

import { distanceKm, geocodeAddress } from "@/lib/geo";
import { checkRateLimit } from "@/lib/rate-limit";
import { toKebabItem } from "@/lib/serializers";
import { getPrismaClient } from "@/lib/prisma";
import {
  affordablePrice,
  kebabFilterSchema,
  kebabSchema,
} from "@/lib/validation";

export async function GET(request: NextRequest) {
  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      { error: "Configuration manquante: DATABASE_URL" },
      { status: 503 },
    );
  }

  const validatedOnlyParam = request.nextUrl.searchParams.get("validatedOnly");
  const validatedOnly =
    validatedOnlyParam === "true"
      ? true
      : validatedOnlyParam === "false"
        ? false
        : undefined;

  const filterParse = kebabFilterSchema.safeParse({
    maxPrice: request.nextUrl.searchParams.get("maxPrice") ?? undefined,
    city: request.nextUrl.searchParams.get("city") ?? undefined,
    minRating: request.nextUrl.searchParams.get("minRating") ?? undefined,
    search: request.nextUrl.searchParams.get("search") ?? undefined,
    lat: request.nextUrl.searchParams.get("lat") ?? undefined,
    lng: request.nextUrl.searchParams.get("lng") ?? undefined,
    radiusKm: request.nextUrl.searchParams.get("radiusKm") ?? undefined,
    validatedOnly,
  });

  if (!filterParse.success) {
    return NextResponse.json(
      { error: "Filtres invalides", details: filterParse.error.flatten() },
      { status: 400 },
    );
  }

  const filters = filterParse.data;

  const kebabs = await prisma.kebab.findMany({
    where: {
      price: {
        lte: filters.maxPrice ?? undefined,
      },
      city: filters.city
        ? {
            contains: filters.city,
            mode: "insensitive",
          }
        : undefined,
      avgRating: {
        gte: filters.minRating ?? undefined,
      },
      OR: filters.search
        ? [
            {
              name: { contains: filters.search, mode: "insensitive" },
            },
            {
              description: { contains: filters.search, mode: "insensitive" },
            },
          ]
        : undefined,
      isValidated: filters.validatedOnly === true ? true : undefined,
    },
    include: {
      reviews: {
        orderBy: { createdAt: "desc" },
        take: 3,
      },
    },
    orderBy: [
      { isValidated: "desc" },
      { avgRating: "desc" },
      { createdAt: "desc" },
    ],
  });

  let results = kebabs.map(toKebabItem);

  if (filters.lat !== undefined && filters.lng !== undefined) {
    const radius = filters.radiusKm ?? 25;

    results = results
      .map((item) => ({
        ...item,
        distanceKm: Number(
          distanceKm(
            filters.lat!,
            filters.lng!,
            item.latitude,
            item.longitude,
          ).toFixed(1),
        ),
      }))
      .filter((item) => (item.distanceKm ?? Infinity) <= radius)
      .sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
  }

  return NextResponse.json({
    items: results,
    count: results.length,
    affordableThreshold: affordablePrice,
  });
}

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
  const rate = checkRateLimit(`kebab-create:${ip}`, 8, 60 * 60 * 1000);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives, reessaie plus tard." },
      { status: 429 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = kebabSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Donnees invalides", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  if (parsed.data.honeypot) {
    return NextResponse.json({ error: "Spam detecte" }, { status: 400 });
  }

  const location = await geocodeAddress(
    `${parsed.data.address}, ${parsed.data.city}`,
  );

  if (!location) {
    return NextResponse.json(
      { error: "Adresse introuvable. Sois plus precis dans la saisie." },
      { status: 400 },
    );
  }

  const created = await prisma.kebab.create({
    data: {
      name: parsed.data.name,
      address: parsed.data.address,
      city: parsed.data.city,
      region: parsed.data.region,
      price: parsed.data.price,
      priceVerified: true,
      source: "COMMUNITY",
      imageUrl: parsed.data.imageUrl,
      description: parsed.data.description,
      latitude: location.latitude,
      longitude: location.longitude,
      isValidated: false,
      reviews: {
        create: {
          userName: parsed.data.userName,
          rating: 4,
          comment: "Ajout initial. Premiere verification en attente.",
        },
      },
      reviewCount: 1,
      avgRating: 4,
    },
    include: {
      reviews: true,
    },
  });

  return NextResponse.json(
    { item: toKebabItem(created), message: "Kebab ajoute avec succes." },
    { status: 201 },
  );
}
