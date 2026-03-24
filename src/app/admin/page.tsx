"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type ModerationStatus = "pending" | "approved" | "rejected" | "flagged";

type AdminKebab = {
  id: string;
  name: string;
  city: string;
  address: string;
  price: number;
  avgRating: number;
  isValidated: boolean;
  isFlagged: boolean;
  reportCount: number;
  createdAt: string;
  moderationStatus: ModerationStatus;
};

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<ModerationStatus>("pending");
  const [cityQuery, setCityQuery] = useState("");
  const [addressQuery, setAddressQuery] = useState("");
  const [items, setItems] = useState<AdminKebab[]>([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("kebab650-admin-token");
    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  const canLoad = useMemo(() => token.trim().length > 0, [token]);

  const load = useCallback(async () => {
    if (!canLoad) {
      return;
    }

    setLoading(true);
    setFeedback(null);

    try {
      const params = new URLSearchParams({ status });

      if (cityQuery.trim()) {
        params.set("city", cityQuery.trim());
      }

      if (addressQuery.trim()) {
        params.set("address", addressQuery.trim());
      }

      const response = await fetch(`/api/admin/kebabs?${params.toString()}`, {
        headers: {
          "x-admin-token": token,
        },
      });
      const data = await response.json();

      if (!response.ok) {
        setFeedback(data.error ?? "Acces admin refuse");
        setItems([]);
        return;
      }

      setItems(data.items ?? []);
    } catch {
      setFeedback("Erreur reseau sur le dashboard admin");
    } finally {
      setLoading(false);
    }
  }, [addressQuery, canLoad, cityQuery, status, token]);

  useEffect(() => {
    load();
  }, [load]);

  async function moderate(id: string, action: "approve" | "reject" | "unflag") {
    const response = await fetch("/api/admin/kebabs", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-token": token,
      },
      body: JSON.stringify({ id, action }),
    });

    const data = await response.json();

    if (!response.ok) {
      setFeedback(data.error ?? "Action impossible");
      return;
    }

    setFeedback(data.message ?? "Moderation appliquee");
    await load();
  }

  function saveToken(value: string) {
    setToken(value);
    localStorage.setItem("kebab650-admin-token", value);
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6 md:px-8">
      <header className="rounded-2xl border border-neutral-300 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-black uppercase">
            Dashboard admin moderation
          </h1>
          <Link
            href="/"
            className="rounded-full border border-neutral-300 px-3 py-1.5 text-sm"
          >
            Retour carte
          </Link>
        </div>

        <p className="mt-1 text-sm text-neutral-600">
          Sans creation de compte: utilise la cle admin partagee pour approuver
          ou rejeter.
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <input
            className="min-w-[320px] rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            placeholder="Cle admin"
            value={token}
            onChange={(event) => saveToken(event.target.value)}
          />
          <button
            type="button"
            className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white"
            onClick={load}
            disabled={!canLoad || loading}
          >
            Charger
          </button>
        </div>
      </header>

      <section className="rounded-2xl border border-neutral-300 bg-white p-4">
        <div className="mb-3 grid gap-2 md:grid-cols-3">
          <input
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            placeholder="Recherche ville"
            value={cityQuery}
            onChange={(event) => setCityQuery(event.target.value)}
          />
          <input
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            placeholder="Recherche adresse"
            value={addressQuery}
            onChange={(event) => setAddressQuery(event.target.value)}
          />
          <button
            type="button"
            className="rounded-full border border-neutral-300 px-3 py-2 text-sm"
            onClick={load}
          >
            Rechercher
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            ["pending", "approved", "rejected", "flagged"] as ModerationStatus[]
          ).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatus(value)}
              className={`rounded-full px-3 py-1.5 text-sm ${
                status === value
                  ? "bg-orange-500 text-white"
                  : "border border-neutral-300 text-neutral-700"
              }`}
            >
              {value}
            </button>
          ))}
        </div>

        {feedback ? (
          <p className="mt-3 text-sm text-neutral-700">{feedback}</p>
        ) : null}
        {loading ? <p className="mt-3 text-sm">Chargement...</p> : null}

        <div className="mt-3 grid gap-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-neutral-200 p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold">{item.name}</h2>
                  <p className="text-sm text-neutral-700">{item.address}</p>
                  <p className="text-sm text-neutral-700">
                    {item.city} - {item.price.toFixed(2)} EUR - note{" "}
                    {item.avgRating.toFixed(1)}
                  </p>
                  <p className="text-xs text-neutral-500">
                    Signalements: {item.reportCount}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                    onClick={() => moderate(item.id, "approve")}
                  >
                    Approuver
                  </button>
                  <button
                    type="button"
                    className="rounded-full bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                    onClick={() => moderate(item.id, "reject")}
                  >
                    Rejeter
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs"
                    onClick={() => moderate(item.id, "unflag")}
                  >
                    Retirer signalement
                  </button>
                </div>
              </div>
            </article>
          ))}

          {!loading && items.length === 0 ? (
            <p className="text-sm text-neutral-600">
              Aucun element sur ce statut.
            </p>
          ) : null}
        </div>
      </section>
    </main>
  );
}
