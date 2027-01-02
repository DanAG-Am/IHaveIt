"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "@/app/page";

const MESSAGES = [
  "Analysing your photo…",
  "Matching garment proportions…",
  "Rendering the look…",
  "Adding finishing details…",
  "Almost there…",
];

export default function TryOnProgress() {
  const {
    userFile,
    garmentFile,
    itemName,
    setStep,
    setTryOnImageUrl,
    setIsDemo,
    setErrorMessage,
    setTryOnLatencyMs,
    setTryOnId,
  } = useApp();
  const [elapsed, setElapsed] = useState(0);
  const [msgIdx, setMsgIdx] = useState(0);
  const [cancelled, setCancelled] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const calledRef = useRef(false);

  useEffect(() => {
    // Tick elapsed time
    const timer = setInterval(() => setElapsed(s => s + 1), 1000);
    // Cycle status messages
    const msgTimer = setInterval(() => setMsgIdx(i => (i + 1) % MESSAGES.length), 3500);
    return () => { clearInterval(timer); clearInterval(msgTimer); };
  }, []);

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;

    const run = async () => {
      abortRef.current = new AbortController();

      // Demo mode — no files selected (e.g. navigated directly)
      if (!userFile || !garmentFile) {
        await new Promise(r => setTimeout(r, 3000));
        setIsDemo(true);
        setTryOnImageUrl("/img/person-full.jpg");
        setTryOnLatencyMs(null);
        setTryOnId(null);
        setStep("result");
        return;
      }

      try {
        const form = new FormData();
        form.append("userPhoto", userFile);
        form.append("garmentPhoto", garmentFile);
        if (itemName.trim()) form.append("itemName", itemName.trim());

        const res = await fetch("/api/tryon", {
          method: "POST",
          body: form,
          signal: abortRef.current.signal,
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data?.error ?? `Server error ${res.status}`);
        }

        const data = await res.json();

        // If the server returned demo mode (no API key configured)
        if (data.requestId === "demo") {
          setIsDemo(true);
          setTryOnImageUrl(
            userFile.name === "sample-person-full.jpg"
              ? "/img/person-full.jpg"
              : URL.createObjectURL(userFile)
          );
          setTryOnLatencyMs(null);
          setTryOnId(null);
          setStep("result");
        } else {
          setIsDemo(false);
          setTryOnImageUrl(data.imageUrl);
          setTryOnLatencyMs(typeof data.latencyMs === "number" ? data.latencyMs : null);
          setTryOnId(data.requestId ?? null);
          setStep("result");
        }
      } catch (err: any) {
        if (err?.name === "AbortError") return; // user cancelled
        setErrorMessage(err?.message ?? "Try-on failed. Please try again.");
        setStep("error");
      }
    };

    run();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCancel = () => {
    setCancelled(true);
    abortRef.current?.abort();
    setStep("upload");
  };

  const progress = Math.min((elapsed / 24) * 100, 95); // cap at 95 until done

  return (
    <div className="animate-fade-in max-w-md mx-auto text-center py-16 px-4">
      {/* Spinner */}
      <div className="relative w-24 h-24 mx-auto mb-8">
        <svg viewBox="0 0 96 96" className="w-full h-full animate-spin-slow" fill="none">
          <circle cx="48" cy="48" r="40" stroke="#ddd8d0" strokeWidth="6"/>
          <path
            d="M 48 8 A 40 40 0 0 1 88 48"
            stroke="#2347d6"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-semibold text-cobalt">{elapsed}s</span>
        </div>
      </div>

      <h2 className="text-2xl font-serif font-bold text-ink mb-3">Generating your try-on</h2>
      <p className="text-ink-muted mb-2 animate-pulse-soft min-h-[1.5rem]">
        {MESSAGES[msgIdx]}
      </p>
      <p className="text-xs text-ink-muted mb-8">
        Clothsy AI is processing your images. This usually takes 15–30 seconds.
      </p>

      {/* Progress bar */}
      <div className="w-full bg-border rounded-full h-1.5 mb-8 overflow-hidden">
        <div
          className="bg-cobalt h-1.5 rounded-full transition-[width] duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>

      <button
        className="btn-ghost text-sm"
        onClick={handleCancel}
        disabled={cancelled}
      >
        Cancel
      </button>
    </div>
  );
}
