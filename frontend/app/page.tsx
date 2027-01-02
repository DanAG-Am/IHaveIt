"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import PrimaryButton from "@/components/PrimaryButton";
import UploadCard from "@/components/UploadCard";
import TryOnProgress from "@/components/TryOnProgress";
import OutfitPlanner from "@/components/OutfitPlanner";
import DecisionCard from "@/components/DecisionCard";
import ClosetDashboard from "@/components/ClosetDashboard";
import {
  ClothingCategory,
  ClosetEntry,
  DEFAULT_PROFILE,
  PERSONAL_DATA_VERSION,
  PersonalProfile,
  WaitlistEntry,
  createInitialCloset,
  parsePersonalData,
} from "@/lib/personalization";

// ── App-wide state shared across screens ──────────────────────────────────────

export type AppStep = "welcome" | "upload" | "processing" | "result" | "decision" | "error" | "closet";

export type AppState = {
  step: AppStep;
  setStep: (s: AppStep) => void;
  userFile: File | null;
  setUserFile: (f: File | null) => void;
  garmentFile: File | null;
  setGarmentFile: (f: File | null) => void;
  itemName: string;
  setItemName: (v: string) => void;
  price: string;
  setPrice: (v: string) => void;
  expectedWears: string;
  setExpectedWears: (v: string) => void;
  tryOnImageUrl: string | null;
  setTryOnImageUrl: (url: string | null) => void;
  isDemo: boolean;
  setIsDemo: (v: boolean) => void;
  confirmedOutfits: number;
  setConfirmedOutfits: (n: number) => void;
  errorMessage: string | null;
  setErrorMessage: (msg: string | null) => void;
  tryOnLatencyMs: number | null;
  setTryOnLatencyMs: (ms: number | null) => void;
  tryOnId: string | null;
  setTryOnId: (id: string | null) => void;
  profile: PersonalProfile;
  setProfile: React.Dispatch<React.SetStateAction<PersonalProfile>>;
  wardrobe: ClosetEntry[];
  setWardrobe: React.Dispatch<React.SetStateAction<ClosetEntry[]>>;
  waitlist: WaitlistEntry[];
  setWaitlist: React.Dispatch<React.SetStateAction<WaitlistEntry[]>>;
  category: ClothingCategory;
  setCategory: (category: ClothingCategory) => void;
  color: string;
  setColor: (color: string) => void;
  occasion: string;
  setOccasion: (occasion: string) => void;
  storageError: string | null;
};

export const AppContext = createContext<AppState>({} as AppState);
export const useApp = () => useContext(AppContext);

// ── Welcome screen ─────────────────────────────────────────────────────────────

function WelcomeScreen() {
  const { setStep, wardrobe } = useApp();

  return (
    <div className="hero-grid animate-fade-in">
      <div>
        <p className="hero-kicker">Personal wardrobe check</p>
        <h1 className="hero-title">
          Make your next piece <em>work harder.</em>
        </h1>
        <p className="hero-copy">
          Make a thoughtful choice with your style, budget, and the pieces you already own in mind.
        </p>
        <div className="hero-actions">
          <PrimaryButton onClick={() => setStep("upload")}>
            Plan an outfit
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
            </svg>
          </PrimaryButton>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setStep("closet")}
          >
            Personalize my closet
          </button>
        </div>
        <p className="hero-note mt-4">
          Your style profile and closet stay in this browser. Adult consent is required for try-on photos.
        </p>
      </div>
      <div className="hero-visual" aria-hidden="true">
        <div className="hero-orbit hero-orbit-one" />
        <div className="hero-orbit hero-orbit-two" />
        <div className="hero-phone">
          <div className="hero-phone-screen">
            <div className="phone-status">
              <span>9:41</span>
              <span className="phone-status-icons">● ● ●</span>
            </div>
            <div className="phone-notch" />
            <div className="phone-kicker">Wardrobe preview</div>
            <div className="phone-look">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/img/person-full.jpg"
                alt="Fashion portrait preview"
                className="phone-photo"
              />
              <div className="phone-photo-tag">Try-on look</div>
            </div>
            <div className="phone-bottom">
              <div>
                <span>Outfit match</span>
                <strong>3 looks</strong>
              </div>
              <div className="phone-swatches" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>
        </div>
        <div className="hero-floating-card hero-floating-card-left">
          <span>✓</span>
          <div><small>Wardrobe</small><strong>{wardrobe.length} pieces</strong></div>
        </div>
        <div className="hero-floating-card hero-floating-card-right">
          <span>3</span>
          <div><small>Outfits</small><strong>Ready to wear</strong></div>
        </div>
      </div>
    </div>
  );
}

// ── Error screen ───────────────────────────────────────────────────────────────

function ErrorScreen() {
  const { errorMessage, setStep, setErrorMessage, setTryOnImageUrl, setIsDemo } = useApp();

  const retry = () => {
    setErrorMessage(null);
    setStep("processing");
  };

  const demo = () => {
    setErrorMessage(null);
    setTryOnImageUrl("/img/person-full.jpg");
    setIsDemo(true);
    setStep("result");
  };

  return (
    <div className="animate-fade-in max-w-md mx-auto text-center py-16 px-4">
      <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-7 h-7 text-red-600">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <h2 className="text-2xl font-serif font-bold text-ink mb-3">Try-on didn&apos;t complete</h2>
      <p className="text-ink-muted mb-2 leading-relaxed">
        {errorMessage ?? "Something went wrong with the try-on request."}
      </p>
      <p className="text-xs text-ink-muted mb-8">
        No credits were deducted for failed requests.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button className="btn-primary" onClick={retry}>Try again</button>
        <button className="btn-secondary" onClick={demo}>Explore with demo</button>
      </div>
    </div>
  );
}

// ── Layout wrapper ─────────────────────────────────────────────────────────────

function StepIndicator({ step }: { step: AppStep }) {
  const steps: AppStep[] = ["upload", "processing", "result", "decision"];
  const labels = ["Upload", "Processing", "Try-on", "Decision"];
  const current = steps.indexOf(step);

  if (step === "welcome" || step === "error" || step === "closet") return null;

  return (
    <nav aria-label="Progress" className="step-progress flex items-center justify-center gap-1 mb-10 mx-auto w-fit">
      {steps.map((s, i) => (
        <React.Fragment key={s}>
          <div className="flex flex-col items-center gap-1">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors duration-200 ${
                i < current
                  ? "bg-cobalt text-white"
                  : i === current
                  ? "bg-cobalt text-white ring-4 ring-cobalt-light"
                  : "bg-border text-ink-muted"
              }`}
            >
              {i < current ? (
                <svg viewBox="0 0 12 12" fill="currentColor" className="w-3.5 h-3.5">
                  <path d="M10 3L5 9 2 6" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              ) : (
                i + 1
              )}
            </div>
            <span className={`text-[10px] font-medium hidden sm:block ${i === current ? "text-cobalt" : "text-ink-muted"}`}>
              {labels[i]}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`h-px w-8 mx-1 transition-colors duration-300 ${i < current ? "bg-cobalt" : "bg-border"}`} />
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

// ── Root component ─────────────────────────────────────────────────────────────

export default function Home() {
  const [step, setStep] = useState<AppStep>("welcome");
  const [userFile, setUserFile] = useState<File | null>(null);
  const [garmentFile, setGarmentFile] = useState<File | null>(null);
  const [itemName, setItemName] = useState("");
  const [price, setPrice] = useState("");
  const [expectedWears, setExpectedWears] = useState("");
  const [tryOnImageUrl, setTryOnImageUrl] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [confirmedOutfits, setConfirmedOutfits] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [tryOnLatencyMs, setTryOnLatencyMs] = useState<number | null>(null);
  const [tryOnId, setTryOnId] = useState<string | null>(null);
  const [profile, setProfile] = useState<PersonalProfile>(DEFAULT_PROFILE);
  const [wardrobe, setWardrobe] = useState<ClosetEntry[]>(() => createInitialCloset());
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [category, setCategory] = useState<ClothingCategory>("top");
  const [color, setColor] = useState("black");
  const [occasion, setOccasion] = useState("Everyday");
  const [storageReady, setStorageReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("i-have-it-personal-data-v1");
      const data = saved ? parsePersonalData(saved) : null;
      if (data) {
        setProfile(data.profile);
        setWardrobe(data.wardrobe);
        setWaitlist(data.waitlist);
      }
    } catch {
      setStorageError("Browser storage is unavailable. Your changes may not persist after this visit.");
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady || storageError) return;
    try {
      window.localStorage.setItem(
        "i-have-it-personal-data-v1",
        JSON.stringify({
          version: PERSONAL_DATA_VERSION,
          profile,
          wardrobe,
          waitlist,
        })
      );
    } catch {
      setStorageError("Your browser could not save this data. Remove some saved closet photos or free up browser storage.");
    }
  }, [profile, wardrobe, waitlist, storageReady, storageError]);

  const ctx: AppState = {
    step, setStep,
    userFile, setUserFile,
    garmentFile, setGarmentFile,
    itemName, setItemName,
    price, setPrice,
    expectedWears, setExpectedWears,
    tryOnImageUrl, setTryOnImageUrl,
    isDemo, setIsDemo,
    confirmedOutfits, setConfirmedOutfits,
    errorMessage, setErrorMessage,
    tryOnLatencyMs, setTryOnLatencyMs,
    tryOnId, setTryOnId,
    profile, setProfile,
    wardrobe, setWardrobe,
    waitlist, setWaitlist,
    category, setCategory,
    color, setColor,
    occasion, setOccasion,
    storageError,
  };

  return (
    <AppContext.Provider value={ctx}>
      <div className="app-shell">
        {/* Top nav */}
        <header className="app-header">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
            <button
              onClick={() => setStep("welcome")}
              className="brand-button flex items-center gap-2 group"
              aria-label="Go to home"
            >
              <div className="brand-mark">
                <svg viewBox="0 0 32 32" fill="none" className="w-4 h-4">
                  <path d="M8 24 L16 8 L24 24" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M10.5 18 h11" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <span className="brand-wordmark group-hover:text-cobalt transition-colors">
                I Have It
              </span>
            </button>
            <button
              type="button"
              onClick={() => setStep(step === "closet" ? "welcome" : "closet")}
              className="btn-secondary header-action"
            >
              {step === "closet" ? "Back to I Have It" : "My closet"}
            </button>
          </div>
        </header>

        {/* Main content */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <StepIndicator step={step} />

          {step === "welcome" && <WelcomeScreen />}
          {step === "upload" && <UploadCard />}
          {step === "processing" && <TryOnProgress />}
          {step === "result" && <OutfitPlanner />}
          {step === "decision" && <DecisionCard />}
          {step === "closet" && <ClosetDashboard />}
          {step === "error" && <ErrorScreen />}
        </main>

        {/* Footer */}
        {step === "welcome" && (
          <footer className="text-center py-8 text-xs text-ink-muted border-t border-border mt-auto">
            <p>I Have It · HackTheFashion Global &apos;26 · Styling &amp; Wardrobe track</p>
            <p className="mt-1">Virtual try-on powered by <span className="font-medium">Clothsy AI</span></p>
          </footer>
        )}
      </div>
    </AppContext.Provider>
  );
}
