"use client";

type FilterState = {
  search: string;
  city: string;
  addressQuery: string;
  maxPrice: number;
  minRating: number;
  radiusKm: number;
  validatedOnly: boolean;
};

type FilterBarProps = {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  onNearby: () => void;
  onSearchAddress: () => void;
};

export function FilterBar({
  filters,
  onChange,
  onReset,
  onNearby,
  onSearchAddress,
}: FilterBarProps) {
  return (
    <section className="rounded-2xl border border-orange-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-6">
        <input
          className="rounded-xl border border-neutral-300 px-3 py-2 text-sm md:col-span-2"
          placeholder="Adresse (ex: 180 rue d'Alesia 75014 Paris)"
          value={filters.addressQuery}
          onChange={(event) =>
            onChange({ ...filters, addressQuery: event.target.value })
          }
        />

        <input
          className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          placeholder="Recherche nom"
          value={filters.search}
          onChange={(event) =>
            onChange({ ...filters, search: event.target.value })
          }
        />

        <input
          className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          placeholder="Ville"
          value={filters.city}
          onChange={(event) =>
            onChange({ ...filters, city: event.target.value })
          }
        />

        <label className="flex items-center gap-2 rounded-xl border border-neutral-300 px-3 py-2 text-sm">
          <span>Prix max</span>
          <input
            className="w-20"
            type="number"
            min={1}
            max={25}
            step={0.1}
            value={filters.maxPrice}
            onChange={(event) =>
              onChange({ ...filters, maxPrice: Number(event.target.value) })
            }
          />
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-neutral-300 px-3 py-2 text-sm">
          <span>Note min</span>
          <input
            className="w-16"
            type="number"
            min={0}
            max={5}
            step={0.5}
            value={filters.minRating}
            onChange={(event) =>
              onChange({ ...filters, minRating: Number(event.target.value) })
            }
          />
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-neutral-300 px-3 py-2 text-sm">
          <span>Rayon km</span>
          <input
            className="w-16"
            type="number"
            min={1}
            max={200}
            value={filters.radiusKm}
            onChange={(event) =>
              onChange({ ...filters, radiusKm: Number(event.target.value) })
            }
          />
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-neutral-300 px-3 py-2 text-sm">
          <input
            type="checkbox"
            checked={filters.validatedOnly}
            onChange={(event) =>
              onChange({ ...filters, validatedOnly: event.target.checked })
            }
          />
          <span>Valides only</span>
        </label>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white"
          onClick={onNearby}
        >
          Kebabs proches
        </button>
        <button
          type="button"
          className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white"
          onClick={onSearchAddress}
        >
          Rechercher autour de l&apos;adresse
        </button>
        <button
          type="button"
          className="rounded-full border border-neutral-300 px-4 py-2 text-sm"
          onClick={onReset}
        >
          Reinitialiser
        </button>
      </div>
    </section>
  );
}
