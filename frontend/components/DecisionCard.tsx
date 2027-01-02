"use client";

import React, { useMemo, useState } from "react";
import { useApp } from "@/app/page";
import { calculateCostPerWear } from "@/lib/calculations";

export default function DecisionCard() {
  const {
    confirmedOutfits,
    price,
    expectedWears,
    itemName,
    isDemo,
    setStep,
  } = useApp();

  const [decision, setDecision] = useState<"keep" | "save" | "skip" | null>(null);

  const priceNum = parseFloat(price);
  const wearsNum = parseInt(expectedWears, 10);

  const costPerWear = useMemo(() => {
    if (priceNum > 0 && wearsNum > 0) {
      return calculateCostPerWear(priceNum, wearsNum);
    }
    return null;
  }, [priceNum, wearsNum]);

  const verdict =
    confirmedOutfits >= 2 ? "Buy" : confirmedOutfits === 1 ? "Wait" : "Skip";

  const verdictColor =
    verdict === "Buy"
      ? "bg-green-50 border-green-200 text-green-800"
      : verdict === "Wait"
      ? "bg-amber-50 border-amber-200 text-amber-800"
      : "bg-red-50 border-red-200 text-red-700";

  const verdictReason =
    verdict === "Buy"
      ? `You found ${confirmedOutfits} wearable looks — this piece fits your wardrobe well.`
      : verdict === "Wait"
      ? "You found one look. Consider whether you need a complement piece first."
      : "None of the looks felt right. This piece may not work with what you own.";

  return (
    <div className="animate-slide-up max-w-2xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-serif font-bold text-ink mb-2">
          {itemName ? `Should you buy ${itemName}?` : "Your decision"}
        </h2>
        <p className="text-ink-muted">
          Based on the outfits you built and the details you provided.
        </p>
        {isDemo && <span className="tag-demo mt-2 inline-flex">Demo mode — sample data</span>}
      </div>

      {/* Verdict banner */}
      <div className={`border rounded-2xl p-6 mb-6 ${verdictColor}`}>
        <div className="flex items-center gap-4">
          <div className="text-5xl font-serif font-black">{verdict}</div>
          <div>
            <p className="font-semibold text-lg leading-snug">{verdictReason}</p>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {/* Versatility */}
        <div className="card text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
            Wardrobe versatility
          </p>
          <p className="text-4xl font-serif font-bold text-cobalt">
            {confirmedOutfits}
            <span className="text-xl text-ink-muted">/3</span>
          </p>
          <p className="text-xs text-ink-muted mt-1">
            {confirmedOutfits === 1 ? "outfit" : "outfits"} you marked wearable
          </p>
        </div>

        {/* Price */}
        <div className="card text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
            Item price
          </p>
          {priceNum > 0 ? (
            <>
              <p className="text-4xl font-serif font-bold text-ink">
                ${priceNum.toFixed(0)}
              </p>
              <p className="text-xs text-ink-muted mt-1">as entered</p>
            </>
          ) : (
            <>
              <p className="text-2xl font-serif font-bold text-ink-muted">—</p>
              <p className="text-xs text-ink-muted mt-1">not provided</p>
            </>
          )}
        </div>

        {/* Cost per wear */}
        <div className="card text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
            Cost per wear
          </p>
          {costPerWear !== null ? (
            <>
              <p className="text-4xl font-serif font-bold text-ink">
                ${costPerWear.toFixed(2)}
              </p>
              <p className="text-xs text-ink-muted mt-1">
                ${priceNum.toFixed(2)} ÷ {wearsNum} wears
              </p>
            </>
          ) : (
            <>
              <p className="text-2xl font-serif font-bold text-ink-muted">—</p>
              <p className="text-xs text-ink-muted mt-1">enter price &amp; wears to calculate</p>
            </>
          )}
        </div>
      </div>

      {/* Decision buttons */}
      <div className="card mb-6">
        <p className="text-sm font-semibold text-ink mb-4">What do you want to do?</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              id: "keep" as const,
              label: "Keep exploring",
              sub: "Go back and refine outfits",
              icon: (
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
                  <path d="M15 10H5M10 5l-5 5 5 5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              ),
            },
            {
              id: "save" as const,
              label: "Save this idea",
              sub: "Bookmark for later",
              icon: (
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
                  <path d="M5 3h10a1 1 0 011 1v13l-6-3-6 3V4a1 1 0 011-1z" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              ),
            },
            {
              id: "skip" as const,
              label: "Not for me",
              sub: "Start fresh with another item",
              icon: (
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
                  <path d="M6 6l8 8M14 6l-8 8" strokeLinecap="round"/>
                </svg>
              ),
            },
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => {
                setDecision(opt.id);
                if (opt.id === "keep") setStep("result");
                if (opt.id === "skip") setStep("welcome");
              }}
              className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-all duration-200 ${
                decision === opt.id
                  ? "border-cobalt bg-cobalt-light text-cobalt"
                  : "border-border bg-paper hover:border-cobalt hover:text-cobalt"
              }`}
            >
              {opt.icon}
              <span className="text-sm font-semibold">{opt.label}</span>
              <span className="text-xs text-ink-muted">{opt.sub}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-ink-muted text-center leading-relaxed">
        Cost-per-wear is calculated from your own inputs and is not financial advice.
        Try-on previews are visual style inspiration and do not confirm garment fit or size.
      </p>
    </div>
  );
}
