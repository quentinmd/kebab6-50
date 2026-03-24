"use client";

import { FormEvent, useState } from "react";

type AddKebabFormProps = {
  onCreated: () => Promise<void>;
};

const initialState = {
  name: "",
  address: "",
  city: "",
  region: "",
  price: 6.5,
  imageUrl: "",
  description: "",
  userName: "",
  honeypot: "",
};

export function AddKebabForm({ onCreated }: AddKebabFormProps) {
  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch("/api/kebabs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error ?? "Erreur lors de l'ajout");
        return;
      }

      setForm(initialState);
      setMessage("Ajout envoye: il apparaitra apres validation communaute.");
      await onCreated();
    } catch {
      setMessage("Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-orange-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-bold">Ajouter un kebab</h2>

      <form className="mt-3 grid gap-3 md:grid-cols-2" onSubmit={handleSubmit}>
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
            setForm((prev) => ({ ...prev, price: Number(event.target.value) }))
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
        <input
          className="rounded-xl border border-neutral-300 px-3 py-2 text-sm md:col-span-2"
          placeholder="Ton pseudo"
          required
          value={form.userName}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, userName: event.target.value }))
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
          className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          disabled={loading}
        >
          {loading ? "Publication..." : "Publier"}
        </button>
      </form>

      {message ? (
        <p className="mt-2 text-sm text-neutral-700">{message}</p>
      ) : null}
    </section>
  );
}
