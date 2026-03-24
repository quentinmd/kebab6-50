"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { AddKebabForm } from "@/components/AddKebabForm";
import { EditKebabForm } from "@/components/EditKebabForm";
import { FilterBar } from "@/components/FilterBar";
import { KebabCard } from "@/components/KebabCard";
import { StatsPanel } from "@/components/StatsPanel";
import { KebabItem, KebabStats } from "@/types/kebab";

const FranceMap = dynamic(
  () => import("@/components/FranceMap").then((mod) => mod.FranceMap),
  {
    ssr: false,
  },
);

type Filters = {
  search: string;
  city: string;
  addressQuery: string;
  maxPrice: number;
  minRating: number;
  radiusKm: number;
  validatedOnly: boolean;
};

const EARTH_RADIUS_KM = 6371;
const MAX_SIDEBAR_ITEMS = 120;

function distanceKm(latA: number, lonA: number, latB: number, lonB: number) {
  const dLat = ((latB - latA) * Math.PI) / 180;
  const dLon = ((lonB - lonA) * Math.PI) / 180;
  const latARad = (latA * Math.PI) / 180;
  const latBRad = (latB * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(latARad) * Math.cos(latBRad) * Math.sin(dLon / 2) ** 2;

  return EARTH_RADIUS_KM * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

const defaultFilters: Filters = {
  search: "",
  city: "",
  addressQuery: "",
  maxPrice: 25,
  minRating: 0,
  radiusKm: 25,
  validatedOnly: false,
};

export default function Home() {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [allItems, setAllItems] = useState<KebabItem[]>([]);
  const [stats, setStats] = useState<KebabStats | null>(null);
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userPosition, setUserPosition] = useState<{
    lat: number;
    lng: number;
  }>();
  const editSectionRef = useRef<HTMLDivElement | null>(null);

  const hasPosition = Boolean(userPosition);

  const filteredItems = useMemo(() => {
    if (!hasPosition) {
      return [];
    }

    const position = userPosition;

    if (!position) {
      return [];
    }

    return allItems
      .filter((item) => item.price <= filters.maxPrice)
      .filter((item) => item.avgRating >= filters.minRating)
      .filter((item) => (filters.validatedOnly ? item.isValidated : true))
      .filter((item) =>
        filters.city
          ? item.city.toLowerCase().includes(filters.city.toLowerCase())
          : true,
      )
      .filter((item) => {
        if (!filters.search) {
          return true;
        }

        const search = filters.search.toLowerCase();
        return (
          item.name.toLowerCase().includes(search) ||
          item.description.toLowerCase().includes(search)
        );
      })
      .map((item) => {
        return {
          ...item,
          distanceKm: Number(
            distanceKm(
              position.lat,
              position.lng,
              item.latitude,
              item.longitude,
            ).toFixed(1),
          ),
        };
      })
      .filter((item) => (item.distanceKm ?? Infinity) <= filters.radiusKm)
      .sort((a, b) => {
        if (a.distanceKm !== undefined && b.distanceKm !== undefined) {
          return a.distanceKm - b.distanceKm;
        }

        if (a.isValidated !== b.isValidated) {
          return a.isValidated ? -1 : 1;
        }

        if (a.avgRating !== b.avgRating) {
          return b.avgRating - a.avgRating;
        }

        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
  }, [allItems, filters, hasPosition, userPosition]);

  const selected = useMemo(
    () => allItems.find((item) => item.id === selectedId),
    [allItems, selectedId],
  );

  const handleMapSelect = useCallback((id: string) => {
    setSelectedId(id);

    window.requestAnimationFrame(() => {
      editSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, []);

  const cardsToRender = useMemo(
    () => filteredItems.slice(0, MAX_SIDEBAR_ITEMS),
    [filteredItems],
  );

  const fetchKebabs = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/kebabs");
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Erreur API");
        return;
      }

      setAllItems(data.items ?? []);

      if (data.items?.length > 0) {
        setSelectedId((current) => current ?? data.items[0].id);
      }
    } catch {
      setError("Impossible de recuperer les kebabs pour le moment.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const response = await fetch("/api/stats");
      const data = await response.json();

      if (response.ok) {
        setStats(data);
      }
    } catch {
      setStats(null);
    }
  }, []);

  useEffect(() => {
    fetchKebabs();
  }, [fetchKebabs]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  function requestGeolocation() {
    setError(null);

    if (!navigator.geolocation) {
      setError("Geolocalisation non supportee par ton navigateur.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserPosition({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        setError(
          "Position indisponible. Active la geolocalisation pour voir les plus proches.",
        );
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function searchAroundAddress() {
    if (!filters.addressQuery.trim()) {
      setError(
        "Saisis une adresse complete, par exemple 180 rue d'Alesia 75014 Paris.",
      );
      return;
    }

    setError(null);

    try {
      const params = new URLSearchParams({ q: filters.addressQuery.trim() });
      const response = await fetch(`/api/geocode?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Adresse introuvable");
        return;
      }

      setUserPosition({ lat: data.latitude, lng: data.longitude });
    } catch {
      setError("Erreur pendant la recherche d'adresse.");
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-8">
      <header className="hero-glass rounded-3xl border border-orange-300 p-6 md:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-orange-700">
          Carte collaborative
        </p>
        <h1 className="mt-2 max-w-3xl text-4xl font-black uppercase leading-tight text-neutral-900 md:text-6xl">
          Les kebabs de France a moins de 6,50
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-neutral-700 md:text-base">
          Ajoute tes meilleures adresses, trouve les kebabs autour de toi et
          vote pour les meilleurs spots a petit prix.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-full bg-orange-500 px-4 py-2 text-sm font-bold text-white"
            onClick={requestGeolocation}
          >
            Activer ma position
          </button>
          <span className="rounded-full bg-white px-4 py-2 text-sm text-neutral-700 shadow-sm">
            {hasPosition
              ? `${filteredItems.length} kebabs proches affiches`
              : "Active ta position pour voir les kebabs proches"}
          </span>
        </div>
      </header>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => {
          setFilters(defaultFilters);
          setUserPosition(undefined);
        }}
        onNearby={requestGeolocation}
        onSearchAddress={searchAroundAddress}
      />

      <StatsPanel stats={stats} />

      <section className="grid gap-4 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-4">
          {!hasPosition ? (
            <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900">
              Active ta position (ou recherche une adresse) pour charger les
              kebabs autour de toi et eviter de surcharger la carte.
            </div>
          ) : null}

          <FranceMap
            items={filteredItems}
            selectedId={selectedId}
            onSelect={handleMapSelect}
            userPosition={userPosition}
          />
          <AddKebabForm
            onCreated={async () => {
              await fetchKebabs();
              await fetchStats();
            }}
          />
          <div ref={editSectionRef}>
            <EditKebabForm
              selected={selected}
              onUpdated={async () => {
                await fetchKebabs();
                await fetchStats();
              }}
            />
          </div>
        </div>

        <aside className="space-y-3">
          {loading ? (
            <p className="rounded-2xl border border-neutral-200 bg-white p-4">
              Chargement...
            </p>
          ) : null}
          {error ? (
            <p className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          {cardsToRender.length < filteredItems.length ? (
            <p className="rounded-2xl border border-neutral-200 bg-white p-3 text-xs text-neutral-600">
              {cardsToRender.length} cartes affichees sur {filteredItems.length}
              . Utilise les filtres pour affiner.
            </p>
          ) : null}

          {cardsToRender.map((item) => (
            <KebabCard
              key={item.id}
              item={item}
              selected={selected?.id === item.id}
              onSelect={setSelectedId}
              onRefresh={fetchKebabs}
            />
          ))}
        </aside>
      </section>
    </main>
  );
}
