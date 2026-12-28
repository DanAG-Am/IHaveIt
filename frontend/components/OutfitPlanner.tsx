"use client";

import React, { useEffect, useState } from "react";
import { OUTFIT_TEMPLATES, SAMPLE_WARDROBE, OutfitTemplate, WardrobeItem } from "@/lib/outfits";
import { useApp } from "@/app/page";

function colorHex(name: string): string {
  const map: Record<string, string> = {
    white: "#f8f8f8",
    "dark blue": "#1e3a5f",
    beige: "#d4c5a9",
    "light gray": "#c8c8c8",
    navy: "#1e2d5a",
    brown: "#7c5c3f",
    black: "#2a2a2a",
  };
  return map[name] ?? "#aaa";
}

function ItemChip({
  item,
  owned,
  onSwap,
}: {
  item: WardrobeItem;
  owned: boolean;
  onSwap: (item: WardrobeItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const targets = SAMPLE_WARDROBE.filter(
    candidate => candidate.category === item.category && candidate.id !== item.id
  );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(value => !value)}
        aria-expanded={open}
        className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
          owned
            ? "border-border bg-white text-ink hover:border-cobalt"
            : "border-dashed border-ink-muted/40 bg-paper text-ink-muted"
        }`}
      >
        <img
          src={item.thumbnail}
          alt=""
          className="h-8 w-8 shrink-0 rounded-md border border-black/10 object-cover"
        />
        {item.name}
        <span aria-hidden="true" className="text-[10px]">⌄</span>
      </button>
      {open && (
        <div className="absolute z-30 left-0 top-full mt-1 min-w-[190px] rounded-xl border border-border bg-white p-1 shadow-xl">
          {targets.map(target => (
            <button
              type="button"
              key={target.id}
              onClick={() => {
                onSwap(target);
                setOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs hover:bg-cobalt-light"
            >
              <img
                src={target.thumbnail}
                alt=""
                className="h-8 w-8 rounded-md border border-black/10 object-cover"
              />
              {target.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function OutfitCard({
  template,
  selection,
  confirmed,
  ownedIds,
  onSwap,
  onToggle,
}: {
  template: OutfitTemplate;
  selection: Record<string, WardrobeItem>;
  confirmed: boolean;
  ownedIds: Set<string>;
  onSwap: (slot: string, item: WardrobeItem) => void;
  onToggle: () => void;
}) {
  const supportsOwned = template.slots.every(slotId => ownedIds.has(selection[slotId]?.id));
  const itemCount = template.slots.length;

  return (
    <article className={`card p-5 transition-all ${confirmed ? "ring-2 ring-cobalt" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cobalt">
            Look {itemCount === 3 ? "0" + (template.name === "Everyday" ? "1" : template.name === "A little polished" ? "2" : "3") : ""}
          </p>
          <h3 className="mt-1 font-serif text-xl font-bold text-ink">{template.name}</h3>
          <p className="mt-1 text-xs text-ink-muted">{template.description}</p>
        </div>
        <button
          type="button"
          disabled={!supportsOwned}
          onClick={onToggle}
          className={`shrink-0 rounded-full border px-3 py-2 text-xs font-semibold transition-colors ${
            confirmed
              ? "border-cobalt bg-cobalt text-white"
              : "border-border bg-white text-ink-muted hover:border-cobalt hover:text-cobalt"
          } disabled:cursor-not-allowed disabled:opacity-40`}
        >
          {confirmed ? "✓ Wearable" : "Mark wearable"}
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {template.slots.map(slotId => {
          const item = selection[slotId];
          if (!item) return null;
          return (
            <ItemChip
              key={slotId}
              item={item}
              owned={ownedIds.has(item.id)}
              onSwap={newItem => onSwap(slotId, newItem)}
            />
          );
        })}
      </div>
      {!supportsOwned && (
        <p className="mt-3 text-xs text-amber-800">
          Confirm ownership for each supporting piece or swap it for one you own.
        </p>
      )}
    </article>
  );
}

export default function OutfitPlanner() {
  const { tryOnImageUrl, isDemo, itemName, garmentFile, setStep, setConfirmedOutfits } = useApp();
  const [demoGarmentUrl, setDemoGarmentUrl] = useState("/img/garment.jpg");
  const [ownedIds, setOwnedIds] = useState<Set<string>>(
    () => new Set(SAMPLE_WARDROBE.map(item => item.id))
  );
  const [slotSelections, setSlotSelections] = useState<Record<number, Record<string, WardrobeItem>>>(() => {
    const initial: Record<number, Record<string, WardrobeItem>> = {};
    OUTFIT_TEMPLATES.forEach((template, index) => {
      initial[index] = {};
      template.slots.forEach(slotId => {
        const item = SAMPLE_WARDROBE.find(candidate => candidate.id === slotId);
        if (item) initial[index][slotId] = item;
      });
    });
    return initial;
  });
  const [confirmed, setConfirmed] = useState<Record<number, boolean>>({});
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!isDemo) return;
    if (!garmentFile) {
      setDemoGarmentUrl("/img/garment.jpg");
      return;
    }
    const url = URL.createObjectURL(garmentFile);
    setDemoGarmentUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [garmentFile, isDemo]);

  const confirmedCount = Object.values(confirmed).filter(Boolean).length;

  const toggleOwned = (id: string) => {
    setOwnedIds(previous => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSwap = (templateIndex: number, slotId: string, item: WardrobeItem) => {
    setSlotSelections(previous => ({
      ...previous,
      [templateIndex]: {
        ...previous[templateIndex],
        [slotId]: item,
      },
    }));
  };

  const handleContinue = () => {
    setConfirmedOutfits(confirmedCount);
    setStep("decision");
  };

  return (
    <div className="animate-slide-up">
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-cobalt">Try-on result</p>
          <span className={isDemo ? "tag-demo" : "tag-live"}>
            {isDemo ? "Demo mode" : "AI result"}
          </span>
        </div>
        <h2 className="mt-2 text-4xl font-serif font-bold text-ink">Would it earn a place?</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
          {isDemo
            ? "Sample fashion photo shown with a separate garment reference. No garment placement or Clothsy result is being simulated."
            : "Generated by Clothsy AI. Appearance may differ from the real garment; this does not confirm fit or size."}
        </p>
      </div>

      <section className="grid gap-8 lg:grid-cols-[minmax(260px,390px)_1fr]">
        <div>
          {tryOnImageUrl ? (
            <div className="relative group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={tryOnImageUrl}
                alt={itemName ? `Try-on preview of ${itemName}` : "Try-on preview"}
                className="aspect-[3/4] w-full rounded-[28px] border border-border bg-cream object-cover shadow-xl"
              />
              {isDemo && (
                <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-2xl border border-white/70 bg-white/95 p-2 shadow-xl backdrop-blur">
                  <img
                    src={demoGarmentUrl}
                    alt="Selected garment reference"
                    className="h-16 w-16 rounded-xl object-cover"
                  />
                  <div className="pr-2">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-ink-muted">Selected garment</p>
                    <p className="max-w-24 text-xs font-semibold text-ink">
                      {itemName || "Sample look"}
                    </p>
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => setZoomed(true)}
                className="absolute right-4 top-4 rounded-lg bg-ink/70 px-3 py-2 text-xs font-semibold text-white opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                aria-label="Zoom try-on image"
              >
                View large
              </button>
            </div>
          ) : (
            <div className="aspect-[3/4] rounded-[28px] border border-border bg-cream" />
          )}
        </div>

        <div>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-cobalt">Three ways to wear it</p>
              <h3 className="mt-1 font-serif text-2xl font-bold text-ink">Build around your closet</h3>
            </div>
            <p className="text-right text-sm font-serif font-bold text-ink">
              {confirmedCount}<span className="text-ink-muted"> / 3 wearable</span>
            </p>
          </div>

          <div className="mb-5 rounded-2xl border border-border bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-ink">Sample wardrobe</p>
                <p className="text-xs text-ink-muted">Confirm which pieces you own.</p>
              </div>
              <button
                type="button"
                onClick={() => setOwnedIds(new Set(SAMPLE_WARDROBE.map(item => item.id)))}
                className="text-xs font-semibold text-cobalt hover:underline"
              >
                Select all
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_WARDROBE.map(item => {
                const owned = ownedIds.has(item.id);
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => toggleOwned(item.id)}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                      owned
                        ? "border-cobalt bg-cobalt-light text-cobalt"
                        : "border-border bg-paper text-ink-muted"
                    }`}
                    aria-pressed={owned}
                  >
                    <img
                      src={item.thumbnail}
                      alt=""
                      className="h-7 w-7 rounded-md border border-black/10 object-cover"
                    />
                    {item.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            {OUTFIT_TEMPLATES.map((template, index) => (
              <OutfitCard
                key={template.name}
                template={template}
                selection={slotSelections[index]}
                confirmed={!!confirmed[index]}
                ownedIds={ownedIds}
                onSwap={(slotId, item) => handleSwap(index, slotId, item)}
                onToggle={() =>
                  setConfirmed(previous => ({ ...previous, [index]: !previous[index] }))
                }
              />
            ))}
          </div>
        </div>
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-muted">
          Try-ons are visual previews and do not guarantee fit or color accuracy.
        </p>
        <div className="flex gap-3">
          <button type="button" className="btn-secondary" onClick={() => setStep("upload")}>
            Change photos
          </button>
          <button type="button" className="btn-primary" onClick={handleContinue}>
            See decision
          </button>
        </div>
      </div>

      {zoomed && tryOnImageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Large try-on preview"
          onClick={() => setZoomed(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={tryOnImageUrl}
            alt="Large try-on preview"
            className="max-h-full max-w-full rounded-2xl object-contain"
            onClick={event => event.stopPropagation()}
          />
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink"
            onClick={() => setZoomed(false)}
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
