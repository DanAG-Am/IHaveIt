"use client";

import React, { FormEvent, useMemo, useState } from "react";
import { useApp } from "@/app/page";
import { SAMPLE_WARDROBE } from "@/lib/outfits";
import {
  CLOTHING_CATEGORIES,
  COLOR_OPTIONS,
  OCCASION_OPTIONS,
  ClothingCategory,
  ClosetEntry,
  categoryLabel,
} from "@/lib/personalization";

const STYLE_OPTIONS = [
  "Relaxed",
  "Classic",
  "Minimal",
  "Colorful",
  "Streetwear",
  "Polished",
];

function ToggleChoices({
  label,
  choices,
  selected,
  onToggle,
}: {
  label: string;
  choices: readonly string[];
  selected: string[];
  onToggle: (choice: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {choices.map(choice => (
          <button
            type="button"
            key={choice}
            aria-pressed={selected.includes(choice)}
            onClick={() => onToggle(choice)}
            className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
              selected.includes(choice)
                ? "border-cobalt bg-cobalt-light text-cobalt"
                : "border-border bg-white text-ink-muted hover:border-cobalt"
            }`}
          >
            {choice}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function numberOrNull(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

async function makeLocalThumbnail(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose an image file.");
  }
  if (file.size > 4 * 1024 * 1024) {
    throw new Error("Closet images must be 4 MB or smaller.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 400 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser could not prepare this image.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        result => result ? resolve(result) : reject(new Error("Your browser could not compress this image.")),
        "image/jpeg",
        0.78
      );
    });
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        typeof reader.result === "string"
          ? resolve(reader.result)
          : reject(new Error("Your browser could not save this image."));
      reader.onerror = () => reject(new Error("Your browser could not read this image."));
      reader.readAsDataURL(blob);
    });
  } finally {
    bitmap.close();
  }
}

export default function ClosetDashboard() {
  const {
    profile,
    setProfile,
    wardrobe,
    setWardrobe,
    waitlist,
    setWaitlist,
    storageError,
    setItemName,
    setPrice,
    setExpectedWears,
    setCategory,
    setColor,
    setStep,
  } = useApp();
  const [name, setName] = useState("");
  const [category, setCategoryDraft] = useState<ClothingCategory>("top");
  const [color, setColorDraft] = useState<string>("black");
  const [image, setImage] = useState(SAMPLE_WARDROBE[0].thumbnail);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [purchasePrice, setPurchasePrice] = useState("");
  const [formError, setFormError] = useState("");

  const wardrobeSummary = useMemo(
    () =>
      CLOTHING_CATEGORIES.map(itemCategory => ({
        category: itemCategory,
        count: wardrobe.filter(item => item.category === itemCategory).length,
      })).filter(item => item.count > 0),
    [wardrobe]
  );

  const toggleProfileChoice = (
    key: "occasions" | "favoriteColors" | "avoidColors",
    choice: string
  ) => {
    setProfile(current => ({
      ...current,
      [key]: current[key].includes(choice)
        ? current[key].filter(value => value !== choice)
        : [...current[key], choice],
    }));
  };

  const addClosetItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      setFormError("Give this piece a name before adding it.");
      return;
    }

    const entry: ClosetEntry = {
      id: `closet-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim(),
      category,
      color,
      thumbnail: customImage ?? image,
      purchasePrice: numberOrNull(purchasePrice),
      wearCount: 0,
    };
    setWardrobe(current => [...current, entry]);
    setName("");
    setPurchasePrice("");
    setCustomImage(null);
    setFormError("");
  };

  const chooseCustomImage = async (file: File | undefined) => {
    if (!file) {
      setCustomImage(null);
      return;
    }
    setCustomImage(null);
    try {
      setCustomImage(await makeLocalThumbnail(file));
      setFormError("");
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "The closet image could not be prepared."
      );
    }
  };

  const updateClosetItem = (
    id: string,
    update: Partial<ClosetEntry>
  ) => {
    setWardrobe(current =>
      current.map(item => (item.id === id ? { ...item, ...update } : item))
    );
  };

  const markWorn = (item: ClosetEntry) => {
    updateClosetItem(item.id, { wearCount: item.wearCount + 1 });
  };

  const revisit = (entry: (typeof waitlist)[number]) => {
    setItemName(entry.itemName);
    setPrice(entry.price === null ? "" : String(entry.price));
    setExpectedWears("");
    setCategory(entry.category);
    setColor(entry.color);
    setStep("upload");
  };

  const resetData = () => {
    if (!window.confirm("Delete your saved style profile, closet, and wait list from this browser?")) {
      return;
    }
    window.localStorage.removeItem("i-have-it-personal-data-v1");
    setProfile({
      style: "",
      occasions: ["Everyday", "Weekend"],
      budgetLimit: "",
      favoriteColors: [],
      avoidColors: [],
    });
    setWardrobe([]);
    setWaitlist([]);
  };

  return (
    <div className="animate-slide-up mx-auto max-w-5xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your personal space</p>
          <h1 className="font-serif text-4xl font-bold text-ink">My closet</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted">
            Your profile, closet notes, wear counts, and wait list are saved only
            in this browser.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setStep("upload")}
        >
          Check a new item
        </button>
      </header>
      {storageError && (
        <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
          {storageError}
        </p>
      )}

      <section className="card space-y-6 p-5 sm:p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-cobalt">
            Style profile
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-ink">
            What feels like you?
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-ink-muted">
            Your style
            <select
              value={profile.style}
              onChange={event =>
                setProfile(current => ({ ...current, style: event.target.value }))
              }
              className="mt-1 block w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink"
            >
              <option value="">Choose a style (optional)</option>
              {STYLE_OPTIONS.map(style => (
                <option value={style} key={style}>{style}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-ink-muted">
            Comfortable max price ($)
            <input
              type="number"
              min="0"
              value={profile.budgetLimit}
              onChange={event =>
                setProfile(current => ({
                  ...current,
                  budgetLimit: event.target.value,
                }))
              }
              placeholder="No limit set"
              className="mt-1 block w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink"
            />
          </label>
        </div>
        <ToggleChoices
          label="Where do you want to wear things?"
          choices={OCCASION_OPTIONS}
          selected={profile.occasions}
          onToggle={choice => toggleProfileChoice("occasions", choice)}
        />
        <ToggleChoices
          label="Colors you reach for"
          choices={COLOR_OPTIONS}
          selected={profile.favoriteColors}
          onToggle={choice => toggleProfileChoice("favoriteColors", choice)}
        />
        <ToggleChoices
          label="Colors you usually avoid"
          choices={COLOR_OPTIONS}
          selected={profile.avoidColors}
          onToggle={choice => toggleProfileChoice("avoidColors", choice)}
        />
      </section>

      <section className="card p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cobalt">
              Wardrobe
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-ink">
              Pieces you already own
            </h2>
          </div>
          <p className="max-w-full text-xs leading-5 text-ink-muted sm:text-right">
            {wardrobe.length} pieces · {wardrobeSummary.map(item =>
              `${item.count} ${categoryLabel(item.category)}`
            ).join(" · ")}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {wardrobe.map(item => (
            <article
              className="overflow-hidden rounded-xl border border-border bg-white"
              key={item.id}
            >
              <div className="flex gap-3 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnail}
                  alt={item.name}
                  className="h-24 w-20 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-ink">{item.name}</h3>
                  <p className="mt-1 text-xs capitalize text-ink-muted">
                    {item.color} {categoryLabel(item.category)}
                  </p>
                  <p className="mt-2 text-xs text-ink-muted">
                    Worn {item.wearCount} {item.wearCount === 1 ? "time" : "times"}
                    {item.purchasePrice !== null && item.wearCount > 0
                      ? ` · $${(item.purchasePrice / item.wearCount).toFixed(2)} per wear`
                      : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 border-t border-border px-3 py-2">
                <label className="flex min-w-0 flex-1 items-center gap-1 text-[10px] text-ink-muted">
                  Paid $
                  <input
                    aria-label={`Purchase price for ${item.name}`}
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.purchasePrice ?? ""}
                    onChange={event =>
                      updateClosetItem(item.id, {
                        purchasePrice: numberOrNull(event.target.value),
                      })
                    }
                    className="w-full min-w-0 rounded border border-border px-2 py-1 text-xs text-ink"
                    placeholder="optional"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => markWorn(item)}
                  className="rounded-lg border border-cobalt/30 px-2 py-1.5 text-[10px] font-semibold text-cobalt hover:bg-cobalt-light"
                >
                  Wore it
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setWardrobe(current =>
                      current.filter(candidate => candidate.id !== item.id)
                    )
                  }
                  aria-label={`Remove ${item.name} from closet`}
                  className="rounded-lg px-2 py-1.5 text-[10px] font-semibold text-red-700 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>

        <form
          onSubmit={addClosetItem}
          className="mt-6 rounded-xl border border-dashed border-border bg-paper/70 p-4"
        >
          <h3 className="mb-3 text-sm font-semibold text-ink">Add a closet piece</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <label className="text-xs text-ink-muted">
              Name
              <input
                value={name}
                onChange={event => setName(event.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink"
                placeholder="e.g. Green knit"
              />
            </label>
            <label className="text-xs text-ink-muted">
              Category
              <select
                value={category}
                onChange={event =>
                  setCategoryDraft(event.target.value as ClothingCategory)
                }
                className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink"
              >
                {CLOTHING_CATEGORIES.map(value => (
                  <option key={value} value={value}>{categoryLabel(value)}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-ink-muted">
              Main color
              <select
                value={color}
                onChange={event => setColorDraft(event.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink"
              >
                {COLOR_OPTIONS.map(value => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-ink-muted">
              Demo photo
              <select
                value={image}
                onChange={event => setImage(event.target.value)}
                disabled={!!customImage}
                className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink"
              >
                {SAMPLE_WARDROBE.map(item => (
                  <option key={item.id} value={item.thumbnail}>{item.name}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-ink-muted">
              Or add your photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={event => void chooseCustomImage(event.target.files?.[0])}
                className="mt-1 block w-full text-[10px] text-ink-muted file:mr-2 file:rounded-lg file:border-0 file:bg-white file:px-2 file:py-2 file:text-xs file:font-semibold file:text-cobalt"
              />
              <span className="mt-1 block text-[10px]">Saved as a small image in this browser only.</span>
            </label>
            <label className="text-xs text-ink-muted">
              Paid ($, optional)
              <input
                type="number"
                min="0"
                step="0.01"
                value={purchasePrice}
                onChange={event => setPurchasePrice(event.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink"
                placeholder="0.00"
              />
            </label>
          </div>
          {formError && <p className="mt-2 text-xs text-red-700">{formError}</p>}
          <button type="submit" className="btn-secondary mt-3">
            Add to my closet
          </button>
        </form>
      </section>

      <section className="card p-5 sm:p-6">
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-cobalt">
            Purchase pause
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-ink">
            Wait and revisit
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Saved items stay here until you decide to check them again or remove them.
          </p>
        </div>
        {waitlist.length === 0 ? (
          <p className="rounded-lg bg-paper p-4 text-sm text-ink-muted">
            Nothing on your wait list yet. Add an item from its decision screen to give yourself a pause.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {waitlist.map(entry => {
              const due = new Date(entry.dueAt);
              const isDue = due.getTime() <= Date.now();
              return (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="font-semibold text-ink">{entry.itemName}</p>
                    <p className="mt-1 text-xs text-ink-muted">
                      {entry.occasion} · {entry.color} {categoryLabel(entry.category)}
                      {entry.price !== null ? ` · $${entry.price.toFixed(2)}` : ""}
                    </p>
                    <p className={`mt-1 text-xs ${isDue ? "font-semibold text-cobalt" : "text-ink-muted"}`}>
                      {isDue ? "Ready to revisit" : `Revisit on ${due.toLocaleDateString()}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => revisit(entry)}
                      className="btn-secondary"
                    >
                      Revisit item
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setWaitlist(current =>
                          current.filter(candidate => candidate.id !== entry.id)
                        )
                      }
                      className="rounded-lg px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="max-w-xl text-xs text-ink-muted">
          Your profile and closet are stored in this browser only. Try-on photos are not saved here.
        </p>
        <button
          type="button"
          onClick={resetData}
          className="text-xs font-semibold text-red-700 underline decoration-red-300 underline-offset-2"
        >
          Delete all local data
        </button>
      </div>
    </div>
  );
}
