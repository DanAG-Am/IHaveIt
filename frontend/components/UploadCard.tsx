"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { validateImage } from "@/lib/validation";
import { useApp } from "@/app/page";
import {
  CLOTHING_CATEGORIES,
  COLOR_OPTIONS,
  ClothingCategory,
  categoryLabel,
  findPotentialDuplicates,
} from "@/lib/personalization";

function ImageDropzone({
  label,
  hint,
  file,
  preview,
  onFile,
  onRemove,
  error,
}: {
  label: string;
  hint: string;
  file: File | null;
  preview: string | null;
  onFile: (f: File) => void;
  onRemove: () => void;
  error: string | null;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) onFile(dropped);
    },
    [onFile]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) onFile(f);
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-ink">{label}</label>
      <p className="text-xs text-ink-muted -mt-1">{hint}</p>

      {preview ? (
        <div className="relative rounded-xl overflow-hidden border border-border bg-white group" style={{ aspectRatio: "3/4" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt={label}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="bg-white text-ink text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-cobalt hover:text-white transition-colors"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={onRemove}
              className="bg-white text-red-600 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-red-600 hover:text-white transition-colors"
            >
              Remove
            </button>
          </div>
          <div className="absolute bottom-2 left-2">
            <span className="text-[10px] bg-black/60 text-white px-2 py-0.5 rounded-full">
              {file?.name}
            </span>
          </div>
        </div>
      ) : (
        <div
          className={`upload-zone min-h-[220px] ${dragging ? "upload-zone-active" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
          aria-label={`Upload ${label}`}
        >
          <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${dragging ? "bg-cobalt" : "bg-cobalt-light"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`w-5 h-5 ${dragging ? "text-white" : "text-cobalt"}`}>
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" strokeLinecap="round" strokeLinejoin="round"/>
              <polyline points="17 8 12 3 7 8" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="12" y1="3" x2="12" y2="15" strokeLinecap="round"/>
            </svg>
          </div>
          <p className="text-sm font-medium text-ink text-center px-4">
            {dragging ? "Drop it here" : "Drag & drop or click to select"}
          </p>
          <p className="text-xs text-ink-muted">JPEG or PNG · max 4 MB</p>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="sr-only"
        onChange={handleChange}
        aria-label={label}
      />

      {error && (
        <p className="text-xs text-red-600 flex items-center gap-1.5">
          <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0">
            <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm-.75 4a.75.75 0 011.5 0v3.5a.75.75 0 01-1.5 0V5zm.75 7a.875.875 0 110-1.75A.875.875 0 018 12z"/>
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}

export default function UploadCard() {
  const {
    userFile, setUserFile,
    garmentFile, setGarmentFile,
    itemName, setItemName,
    price, setPrice,
    expectedWears, setExpectedWears,
    category, setCategory,
    color, setColor,
    wardrobe,
    setStep,
  } = useApp();

  const [userPreview, setUserPreview] = useState<string | null>(null);
  const [garmentPreview, setGarmentPreview] = useState<string | null>(null);
  const [userError, setUserError] = useState<string | null>(null);
  const [garmentError, setGarmentError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [clothsyConfigured, setClothsyConfigured] = useState(false);
  const priceNumber = Number(price);
  const wearsNumber = Number(expectedWears);
  const priceError = price !== "" && (!Number.isFinite(priceNumber) || priceNumber <= 0 || priceNumber > 100000);
  const wearsError =
    expectedWears !== "" &&
    (!Number.isInteger(wearsNumber) || wearsNumber <= 0 || wearsNumber > 1000);
  useEffect(() => {
    return () => {
      if (userPreview) URL.revokeObjectURL(userPreview);
      if (garmentPreview) URL.revokeObjectURL(garmentPreview);
    };
  }, [userPreview, garmentPreview]);

  useEffect(() => {
    fetch("/api/status")
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (data?.clothsyConfigured) setClothsyConfigured(true);
      })
      .catch(() => setClothsyConfigured(false));
  }, []);

  const canProceed =
    userFile &&
    garmentFile &&
    consent &&
    !userError &&
    !garmentError &&
    !priceError &&
    !wearsError;
  const possibleDuplicates = findPotentialDuplicates(category, color, wardrobe);

  const loadSampleImages = async () => {
    try {
      const [personResponse, garmentResponse] = await Promise.all([
        fetch("/img/person-full.jpg"),
        fetch("/img/garment.jpg"),
      ]);
      if (!personResponse.ok || !garmentResponse.ok) return;

      const [personBlob, garmentBlob] = await Promise.all([
        personResponse.blob(),
        garmentResponse.blob(),
      ]);
      const personFile = new File([personBlob], "sample-person-full.jpg", {
        type: "image/jpeg",
      });
      const garmentFile = new File([garmentBlob], "sample-garment.jpg", {
        type: "image/jpeg",
      });

      if (userPreview) URL.revokeObjectURL(userPreview);
      if (garmentPreview) URL.revokeObjectURL(garmentPreview);

      setUserFile(personFile);
      setGarmentFile(garmentFile);
      setUserPreview(URL.createObjectURL(personFile));
      setGarmentPreview(URL.createObjectURL(garmentFile));
      setCategory("top");
      setColor("green");
      if (!itemName.trim()) setItemName("Sample green tee");
      setUserError(null);
      setGarmentError(null);
      setConsent(true);
    } catch {
      setUserError("Sample images could not be loaded.");
    }
  };

  const handleUserFile = (f: File) => {
    const err = validateImage(f);
    setUserError(err);
    if (!err) {
      if (userPreview) URL.revokeObjectURL(userPreview);
      setUserFile(f);
      setUserPreview(URL.createObjectURL(f));
    }
  };

  const handleGarmentFile = (f: File) => {
    const err = validateImage(f);
    setGarmentError(err);
    if (!err) {
      if (garmentPreview) URL.revokeObjectURL(garmentPreview);
      setGarmentFile(f);
      setGarmentPreview(URL.createObjectURL(f));
    }
  };

  const handleSubmit = async () => {
    if (!canProceed) return;
    setStep("processing");
    // Simulate loading state; actual processing handled elsewhere
  };

  return (
    <div className="animate-slide-up max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-serif font-bold text-ink mb-2">Upload your photos</h2>
        <p className="text-ink-muted">
          A photo of yourself and the garment you&apos;re considering. We&apos;ll generate a visual try-on.
        </p>
      </div>

      {/* Privacy note */}
      <div className="bg-cobalt-light border border-cobalt/20 rounded-xl p-4 mb-6 flex flex-col gap-3 sm:flex-row sm:items-start">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5 text-cobalt shrink-0 mt-0.5">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <p className="min-w-0 flex-1 text-sm leading-relaxed text-ink">
          Use only a photo of an adult who has agreed to this try-on. Your images are sent to
          Clothsy AI to generate the preview. Images are not stored by the demo UI. The preview is for
          style inspiration and cannot verify fit or size.
        </p>
        <span className={clothsyConfigured ? "tag-live ml-auto" : "tag-demo ml-auto"}>
          {clothsyConfigured ? "Clothsy ready" : "Demo mode"}
        </span>
      </div>

      <button
        type="button"
        onClick={loadSampleImages}
        className="btn-secondary mb-6"
      >
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4">
          <rect x="2.5" y="2.5" width="15" height="15" rx="3" />
          <circle cx="7" cy="7" r="1.5" />
          <path d="M4.5 15l4-4 2.5 2.5 2-2 2.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Use sample images
      </button>

      {/* Upload zones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
        <ImageDropzone
          label="Your photo"
          hint="Adult · front-facing · full or three-quarter body"
          file={userFile}
          preview={userPreview}
          onFile={handleUserFile}
          onRemove={() => { setUserFile(null); setUserPreview(null); setUserError(null); }}
          error={userError}
        />
        <ImageDropzone
          label="Garment photo"
          hint="One item · plain background or model · front-facing"
          file={garmentFile}
          preview={garmentPreview}
          onFile={handleGarmentFile}
          onRemove={() => { setGarmentFile(null); setGarmentPreview(null); setGarmentError(null); }}
          error={garmentError}
        />
      </div>

      {/* Optional item details */}
      <div className="card mb-6 p-5 sm:p-6">
        <h3 className="text-sm font-semibold text-ink mb-4">Item details <span className="font-normal text-ink-muted">(helps personalize your recommendation)</span></h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label className="block text-xs font-medium text-ink-muted mb-1">Item name</label>
            <input
              type="text"
              value={itemName}
              onChange={e => setItemName(e.target.value)}
              placeholder="e.g. Blue linen jacket"
              className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cobalt focus:border-transparent"
            />
          </div>
          <div>
            <label htmlFor="garment-category" className="block text-xs font-medium text-ink-muted mb-1">Category</label>
            <select
              id="garment-category"
              value={category}
              onChange={event => setCategory(event.target.value as ClothingCategory)}
              className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cobalt focus:border-transparent"
            >
              {CLOTHING_CATEGORIES.map(value => (
                <option key={value} value={value}>{categoryLabel(value)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="garment-color" className="block text-xs font-medium text-ink-muted mb-1">Main color</label>
            <select
              id="garment-color"
              value={color}
              onChange={event => setColor(event.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cobalt focus:border-transparent"
            >
              {COLOR_OPTIONS.map(value => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1">Price ($)</label>
            <input
              type="number"
              min="0"
              max="100000"
              value={price}
              onChange={e => setPrice(e.target.value)}
              placeholder="e.g. 60"
              className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cobalt focus:border-transparent"
            />
            {priceError && <p className="text-xs text-red-600 mt-1">Enter a price above $0.</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1">Expected wears</label>
            <input
              type="number"
              min="1"
              max="1000"
              value={expectedWears}
              onChange={e => setExpectedWears(e.target.value)}
              placeholder="e.g. 20"
              className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cobalt focus:border-transparent"
            />
            {wearsError && <p className="text-xs text-red-600 mt-1">Enter 1–1000 whole wears.</p>}
          </div>
        </div>
        {possibleDuplicates.length > 0 && (
          <div role="status" className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
            <strong>Possible closet overlap:</strong>{" "}
            {possibleDuplicates.map(item => item.name).join(", ")}{" "}
            {possibleDuplicates.length === 1 ? "is" : "are"} also tagged as{" "}
            {color} {categoryLabel(category)}. This is a category-and-color hint, not image recognition.
          </div>
        )}
      </div>

      {/* Consent */}
      <label className="flex items-start gap-3 cursor-pointer mb-6 group">
        <div className="relative mt-0.5 shrink-0">
          <input
            type="checkbox"
            checked={consent}
            onChange={e => setConsent(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-5 h-5 border-2 border-border rounded peer-checked:bg-cobalt peer-checked:border-cobalt transition-colors group-hover:border-cobalt flex items-center justify-center">
            {consent && (
              <svg viewBox="0 0 12 12" fill="none" className="w-3 h-3">
                <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </div>
        </div>
        <span className="text-sm text-ink leading-snug">
          I confirm that all people shown in the photos are adults and have given consent for
          use in this virtual try-on.
        </span>
      </label>

        <button
          className="btn-primary w-full sm:w-auto"
          disabled={!canProceed}
          onClick={handleSubmit}
        >
          Create my try-on
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
          </svg>
        </button>
    </div>
  );
}
