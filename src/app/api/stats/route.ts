import { NextResponse } from "next/server";

import { getPrismaClient } from "@/lib/prisma";
import { KebabStats } from "@/types/kebab";

export async function GET() {
  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      { error: "Configuration manquante: DATABASE_URL" },
      { status: 503 },
    );
  }

  const kebabs = await prisma.kebab.findMany({
    where: { isValidated: true },
    select: {
      id: true,
      name: true,
      city: true,
      region: true,
      price: true,
      avgRating: true,
      createdAt: true,
    },
  });

  const byCity = new Map<string, { sum: number; count: number }>();
  const byRegion = new Map<string, { sumRating: number; count: number }>();

  for (const kebab of kebabs) {
    const cityEntry = byCity.get(kebab.city) ?? { sum: 0, count: 0 };
    cityEntry.sum += Number(kebab.price);
    cityEntry.count += 1;
    byCity.set(kebab.city, cityEntry);

    const region = kebab.region ?? "Inconnue";
    const regionEntry = byRegion.get(region) ?? { sumRating: 0, count: 0 };
    regionEntry.sumRating += kebab.avgRating;
    regionEntry.count += 1;
    byRegion.set(region, regionEntry);
  }

  const cheapestCities = [...byCity.entries()]
    .map(([city, value]) => ({
      city,
      avgPrice: Number((value.sum / value.count).toFixed(2)),
      count: value.count,
    }))
    .sort((a, b) => a.avgPrice - b.avgPrice)
    .slice(0, 10);

  const topRegions = [...byRegion.entries()]
    .map(([region, value]) => ({
      region,
      avgRating: Number((value.sumRating / value.count).toFixed(2)),
      count: value.count,
    }))
    .sort((a, b) => b.avgRating - a.avgRating)
    .slice(0, 10);

  const lastWeek = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const trending = kebabs
    .filter((item) => item.createdAt.getTime() >= lastWeek)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 12)
    .map((item) => ({
      id: item.id,
      name: item.name,
      city: item.city,
      createdAt: item.createdAt.toISOString(),
    }));

  const bestRated = kebabs
    .slice()
    .sort((a, b) => b.avgRating - a.avgRating)
    .slice(0, 8)
    .map((item) => ({
      id: item.id,
      name: item.name,
      city: item.city,
      avgRating: Number(item.avgRating.toFixed(2)),
    }));

  const payload: KebabStats = {
    cheapestCities,
    topRegions,
    trending,
    bestRated,
  };

  return NextResponse.json(payload);
}
