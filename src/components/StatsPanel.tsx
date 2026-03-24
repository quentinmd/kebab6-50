"use client";

import { KebabStats } from "@/types/kebab";

type StatsPanelProps = {
  stats: KebabStats | null;
};

export function StatsPanel({ stats }: StatsPanelProps) {
  if (!stats) {
    return null;
  }

  return (
    <section className="grid gap-4 md:grid-cols-3">
      <article className="rounded-2xl border border-orange-200 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Villes les moins cheres
        </h3>
        <ul className="mt-2 space-y-1 text-sm">
          {stats.cheapestCities.slice(0, 5).map((city) => (
            <li key={city.city}>
              {city.city}: {city.avgPrice.toFixed(2)} EUR ({city.count})
            </li>
          ))}
        </ul>
      </article>

      <article className="rounded-2xl border border-orange-200 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Top regions
        </h3>
        <ul className="mt-2 space-y-1 text-sm">
          {stats.topRegions.slice(0, 5).map((region) => (
            <li key={region.region}>
              {region.region}: {region.avgRating}/5 ({region.count})
            </li>
          ))}
        </ul>
      </article>

      <article className="rounded-2xl border border-orange-200 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Tendance
        </h3>
        <ul className="mt-2 space-y-1 text-sm">
          {stats.trending.slice(0, 5).map((item) => (
            <li key={item.id}>
              {item.name} - {item.city}
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}
