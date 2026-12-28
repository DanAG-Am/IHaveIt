"use client";

import React, { useMemo, useState } from "react";
import { useApp } from "@/app/page";
import { calculateCostPerWear } from "@/lib/calculations";

function RatingPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <fieldset className="rating-field">
      <legend>{label}</legend>
      <div className="rating-options" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map(rating => (
          <button
            type="button"
            key={rating}
            role="radio"
            aria-checked={value === rating}
            onClick={() => onChange(rating)}
            className={value === rating ? "rating-choice active" : "rating-choice"}
          >
            {rating}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function DecisionCard() {
  const {
    confirmedOutfits,
    price,
    expectedWears,
    itemName,
    isDemo,
    tryOnLatencyMs,
    tryOnId,
    setStep,
  } = useApp();
  const [fitRating, setFitRating] = useState(0);
  const [colorRating, setColorRating] = useState(0);
  const [saved, setSaved] = useState(false);

  const costPerWear = useMemo(() => {
    const cost = Number(price);
    const wears = Number(expectedWears);
    return cost > 0 && wears > 0 ? calculateCostPerWear(cost, wears) : null;
  }, [price, expectedWears]);

  const verdict =
    confirmedOutfits >= 2 ? "Buy" : confirmedOutfits === 1 ? "Wait" : "Skip";
  const verdictTone =
    verdict === "Buy" ? "buy" : verdict === "Wait" ? "wait" : "skip";

  const submitRating = async () => {
    if (!fitRating || !colorRating) return;
    try {
      await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tryOnId,
          fitRating,
          colorRating,
          latencyMs: tryOnLatencyMs,
        }),
      });
    } finally {
      setSaved(true);
    }
  };

  return (
    <div className="decision-page animate-slide-up">
      <header className="decision-header">
        <div>
          <p className="eyebrow">Your decision</p>
          <h1>{itemName || "This garment"}</h1>
        </div>
        {tryOnLatencyMs !== null && (
          <div className="latency-pill">
            <span>Try-on latency</span>
            <strong>{Math.round(tryOnLatencyMs / 100) / 10}s</strong>
          </div>
        )}
      </header>

      <div className="decision-grid">
        <section className={`decision-verdict ${verdictTone}`}>
          <div className="decision-verdict-top">
            <div className="decision-icon" aria-hidden="true">
              {verdict === "Buy" ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : verdict === "Wait" ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M9 9l6 6M15 9l-6 6" strokeLinecap="round" />
                </svg>
              )}
            </div>
            <p>Verdict</p>
          </div>

          <div>
            <span className="verdict-label">{verdict}</span>
            <p className="verdict-count">{confirmedOutfits} of 3 looks</p>
            <p className="verdict-copy">
              {verdict === "Buy"
                ? "You marked enough outfits wearable to make this piece useful in your wardrobe."
                : verdict === "Wait"
                  ? "It may work, but you need at least one more outfit or complement before buying."
                  : "No outfit was marked wearable. Consider whether this piece fills a real gap."}
            </p>
          </div>
        </section>

        <section className="decision-cost">
          <div className="metric-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="9" />
              <path d="M15 8.5c-.7-.6-1.7-.9-3-.9-1.7 0-3 1-3 2.2 0 3.5 6 1.7 6 5.2 0 1.2-1.2 2.2-3 2.2-1.4 0-2.6-.4-3.4-1.2M12 5.8v12.4" strokeLinecap="round" />
            </svg>
          </div>
          <p className="metric-label">Cost per wear</p>
          {costPerWear !== null ? (
            <>
              <strong>${costPerWear.toFixed(2)}</strong>
              <p>${Number(price).toFixed(2)} divided by {expectedWears} expected wears</p>
            </>
          ) : (
            <>
              <strong>Not entered</strong>
              <p>Add price and expected wears to compare cost per use.</p>
            </>
          )}
        </section>

        <section className="decision-rating">
          <div className="rating-heading">
            <div>
              <p className="metric-label">Preview feedback</p>
              <h2>How accurate did it look?</h2>
            </div>
            {isDemo && <span className="tag-demo">Demo mode</span>}
          </div>

          <div className="rating-grid">
            <RatingPicker label="Fit accuracy" value={fitRating} onChange={setFitRating} />
            <RatingPicker label="Color accuracy" value={colorRating} onChange={setColorRating} />
          </div>

          <button
            type="button"
            className="btn-primary rating-save"
            disabled={!fitRating || !colorRating || saved}
            onClick={submitRating}
          >
            {saved ? (
              <>
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                  <path d="M4 10l4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Rating saved
              </>
            ) : (
              "Save rating"
            )}
          </button>

          {isDemo && (
            <p className="rating-note">
              Demo previews are not scored as real Clothsy results.
            </p>
          )}
        </section>
      </div>

      <div className="decision-actions">
        <button type="button" className="btn-secondary" onClick={() => setStep("result")}>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
            <path d="M12.5 5L7.5 10l5 5M8 10h9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Keep exploring
        </button>
        <button type="button" className="btn-primary" onClick={() => setStep("upload")}>
          Check another item
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
            <path d="M7.5 5l5 5-5 5M12 10H3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
