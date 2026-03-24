"use client";

import { FormEvent, useEffect, useState } from "react";

import { KebabItem } from "@/types/kebab";

type EditKebabFormProps = {
  selected?: KebabItem;
  onUpdated: () => Promise<void>;
};

type FormState = {
  name: string;
  address: string;
  city: string;
  region: string;
  price: number;
  imageUrl: string;
  description: string;
  honeypot: string;
};

const emptyState: FormState = {
  name: "",
  address: "",
  city: "",
  region: "",
  price: 6.5,
  imageUrl: "",
  description: "",
  honeypot: "",
};

function toFormState(item: KebabItem): FormState {
  return {
    name: item.name,
    address: item.address,
    city: item.city,
    region: item.region ?? "",
    price: item.priceVerified ? item.price : 6.5,
    imageUrl: item.imageUrl ?? "",
    description: item.description,
    honeypot: "",
  };
}

export function EditKebabForm({ selected, onUpdated }: EditKebabFormProps) {
  const [form, setForm] = useState<FormState>(emptyState);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!selected) {
      setForm(emptyState);
      return;
    }

    setForm(toFormState(selected));
    setMessage(null);
  }, [selected]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selected) {
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch(`/api/kebabs/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error ?? "Modification impossible.");
        return;
      }

      setMessage(data.message ?? "Fiche mise a jour.");
      await onUpdated();
    } catch {
      setMessage("Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-blue-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-bold">Modifier le kebab selectionne</h2>

      {!selected ? (
        <p className="mt-3 text-sm text-neutral-600">
          Selectionne un kebab sur la carte ou dans la liste pour le modifier.
        </p>
      ) : (
        <form
          className="mt-3 grid gap-3 md:grid-cols-2"
          onSubmit={handleSubmit}
        >
          <input
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            placeholder="Nom"
            required
            value={form.name}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, name: event.target.value }))
            }
          />
          <input
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            placeholder="Adresse"
            required
            value={form.address}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, address: event.target.value }))
            }
          />
          <input
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            placeholder="Ville"
            required
            value={form.city}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, city: event.target.value }))
            }
          />
          <input
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            placeholder="Region"
            value={form.region}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, region: event.target.value }))
            }
          />
          <input
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            placeholder="Prix"
            type="number"
            min={1}
            step={0.1}
            required
            value={form.price}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                price: Number(event.target.value),
              }))
            }
          />
          <input
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            placeholder="Photo URL (optionnel)"
            value={form.imageUrl}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, imageUrl: event.target.value }))
            }
          />
          <textarea
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm md:col-span-2"
            placeholder="Commentaire"
            rows={3}
            required
            value={form.description}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, description: event.target.value }))
            }
          />

          <input
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
            value={form.honeypot}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, honeypot: event.target.value }))
            }
          />

          <button
            type="submit"
            className="rounded-full bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            disabled={loading}
          >
            {loading ? "Mise a jour..." : "Enregistrer les modifications"}
          </button>
        </form>
      )}

      {message ? (
        <p className="mt-2 text-sm text-neutral-700">{message}</p>
      ) : null}
    </section>
  );
}
