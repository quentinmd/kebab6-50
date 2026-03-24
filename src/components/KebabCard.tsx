"use client";

import { FormEvent, useState } from "react";

import { KebabItem } from "@/types/kebab";

type KebabCardProps = {
  item: KebabItem;
  selected: boolean;
  onSelect: (id: string) => void;
  onRefresh: () => Promise<void>;
};

function Stars({ value }: { value: number }) {
  return (
    <span className="text-amber-500" aria-label={`note ${value} sur 5`}>
      {"★".repeat(Math.round(value)).padEnd(5, "☆")}
    </span>
  );
}

export function KebabCard({
  item,
  selected,
  onSelect,
  onRefresh,
}: KebabCardProps) {
  const [userName, setUserName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const response = await fetch(`/api/kebabs/${item.id}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userName, rating, comment, honeypot: "" }),
    });

    const data = await response.json();

    if (!response.ok) {
      setFeedback(data.error ?? "Erreur lors de l'ajout d'avis");
      return;
    }

    setFeedback("Merci pour ton avis.");
    setUserName("");
    setRating(5);
    setComment("");
    await onRefresh();
  }

  async function reportKebab() {
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType: "KEBAB",
        kebabId: item.id,
        reason: "Signalement utilisateur",
        honeypot: "",
      }),
    });

    if (response.ok) {
      setFeedback("Signalement envoye.");
    } else {
      setFeedback("Signalement impossible pour le moment.");
    }
  }

  return (
    <article
      className={`rounded-2xl border p-4 shadow-sm transition ${
        selected
          ? "border-orange-400 bg-orange-50"
          : "border-neutral-200 bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold">{item.name}</h3>
          <p className="text-sm text-neutral-700">{item.address}</p>
          <p className="text-sm text-neutral-700">{item.city}</p>
        </div>
        <button
          type="button"
          className="rounded-full border border-neutral-300 px-3 py-1 text-xs"
          onClick={() => onSelect(item.id)}
        >
          Voir sur carte
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-full bg-neutral-900 px-2 py-1 font-semibold text-white">
          {item.priceVerified ? `${item.price.toFixed(2)} EUR` : "Prix inconnu"}
        </span>
        <Stars value={item.avgRating} />
        <span>({item.reviewCount})</span>
        {item.distanceKm !== undefined ? (
          <span>{item.distanceKm} km</span>
        ) : null}
        {item.isValidated ? (
          <span className="rounded-full bg-emerald-100 px-2 py-1 text-emerald-700">
            Valide communaute
          </span>
        ) : (
          <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-700">
            A verifier
          </span>
        )}
      </div>

      <p className="mt-2 text-sm text-neutral-800">{item.description}</p>

      {item.reviews?.length ? (
        <div className="mt-3 space-y-2">
          {item.reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-xl border border-neutral-200 p-2 text-sm"
            >
              <p className="font-semibold">
                {review.userName} - {"★".repeat(review.rating)}
              </p>
              <p>{review.comment}</p>
            </div>
          ))}
        </div>
      ) : null}

      <form className="mt-3 grid gap-2" onSubmit={submitReview}>
        <p className="text-sm font-semibold">Ajouter un avis</p>
        <input
          className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          placeholder="Pseudo"
          value={userName}
          required
          onChange={(event) => setUserName(event.target.value)}
        />
        <select
          className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          value={rating}
          onChange={(event) => setRating(Number(event.target.value))}
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} / 5
            </option>
          ))}
        </select>
        <textarea
          className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          placeholder="Commentaire"
          rows={2}
          value={comment}
          required
          onChange={(event) => setComment(event.target.value)}
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-full bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Envoyer
          </button>
          <button
            type="button"
            className="rounded-full border border-red-300 px-3 py-1.5 text-xs text-red-700"
            onClick={reportKebab}
          >
            Signaler
          </button>
        </div>
      </form>

      {feedback ? (
        <p className="mt-2 text-xs text-neutral-700">{feedback}</p>
      ) : null}
    </article>
  );
}
