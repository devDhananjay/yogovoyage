"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import Button from "@/components/Button";
import { requestChange } from "@/lib/client-request";
import { tripReviewMaxLength } from "@/lib/trip-feedback";
import styles from "./account.module.css";

const stars = [1, 2, 3, 4, 5];

export default function TripFeedback({ id, rating, review }: {
  id: string;
  rating: number | null;
  review: string | null;
}) {
  const router = useRouter();
  const name = useId();
  const [saved, setSaved] = useState({ rating, review: review ?? "" });
  const [selected, setSelected] = useState(rating);
  const [draft, setDraft] = useState(review ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();
  const trimmedReview = draft.trim();
  const hasChanges = selected !== saved.rating || trimmedReview !== saved.review;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !hasChanges) return;

    setSaving(true);
    setMessage(undefined);
    try {
      await requestChange("/api/account/trips", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, rating: selected, review: trimmedReview || null }),
      }, "Could not save your trip feedback. Please try again.");
      setSaved({ rating: selected, review: trimmedReview });
      setDraft(trimmedReview);
      setMessage({ text: selected === null && !trimmedReview ? "Trip feedback cleared." : "Trip feedback saved." });
      router.refresh();
    } catch (error) {
      setMessage({
        text: error instanceof Error && !(error instanceof TypeError) ? error.message : "Could not save your trip feedback. Please try again.",
        error: true,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={styles.rating} onSubmit={save}>
      <fieldset disabled={saving}>
        <legend>Your rating</legend>
        <div className={styles.ratingRow}>
          <div className={styles.stars}>
            {stars.map((star) => (
              <label key={star} className={styles.starOption}>
                <input
                  className="sr-only"
                  type="radio"
                  name={name}
                  value={star}
                  aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                  checked={selected === star}
                  onChange={() => { setSelected(star); setMessage(undefined); }}
                />
                <span data-filled={star <= (selected ?? 0)}>
                  <Star size={20} aria-hidden="true" />
                </span>
              </label>
            ))}
          </div>
          <span className={styles.ratingValue}>{selected === null ? "Unrated" : `${selected}/5`}</span>
        </div>
        <div className={styles.ratingActions}>
          {selected !== null && (
            <button type="button" className={styles.textAction} onClick={() => { setSelected(null); setMessage(undefined); }}>Clear rating</button>
          )}
        </div>
        <div className={styles.reviewField}>
          <label htmlFor={`${name}-review`}>Your review</label>
          <textarea
            id={`${name}-review`}
            className="form-control"
            rows={3}
            value={draft}
            maxLength={tripReviewMaxLength}
            placeholder="What stood out on this trip?"
            onChange={(event) => { setDraft(event.target.value); setMessage(undefined); }}
          />
        </div>
        <p className={styles.reviewCount}>{draft.length} / {tripReviewMaxLength} characters</p>
        <Button type="submit" size="sm" disabled={saving || !hasChanges}>
          {saving ? "Saving…" : "Save review & rating"}
        </Button>
      </fieldset>
      {message && <p className={message.error ? styles.inlineError : styles.inlineSuccess} role={message.error ? "alert" : "status"}>{message.text}</p>}
    </form>
  );
}
