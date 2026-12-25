"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { categories } from "@/lib/mock-data";

type ExperienceContextValue = { interests: string[]; preferencesPersisted: boolean; editInterests: () => void };
type ExperienceStage = "intro" | "onboarding" | "closed";

const preferenceStorageKey = "8gmart-marketplace-preferences";
const preferenceChangeEvent = "8gmart-preferences-changed";
const ExperienceContext = createContext<ExperienceContextValue | null>(null);

function subscribeToPreferences(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(preferenceChangeEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(preferenceChangeEvent, callback);
  };
}

function readPreferenceSnapshot(): string | null {
  try {
    return window.localStorage.getItem(preferenceStorageKey);
  } catch (error) {
    console.error("Unable to read saved marketplace preferences.", error);
    return null;
  }
}

function parseInterests(snapshot: string | null): string[] {
  if (!snapshot) return [];
  let value: { version?: number; interests?: unknown };
  try {
    value = JSON.parse(snapshot) as { version?: number; interests?: unknown };
  } catch (error) {
    console.error("Saved marketplace preferences are invalid JSON.", error);
    return [];
  }
  if (value.version !== 1 || !Array.isArray(value.interests)) return [];
  return value.interests.filter(
    (interest): interest is string =>
      typeof interest === "string" && categories.some((category) => category.slug === interest),
  );
}

export function MarketplaceExperience({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = useState<ExperienceStage>("intro");
  const [sessionInterests, setSessionInterests] = useState<string[] | null>(null);
  const [preferencesPersisted, setPreferencesPersisted] = useState(true);
  const preferenceSnapshot = useSyncExternalStore(subscribeToPreferences, readPreferenceSnapshot, () => null);
  const savedInterests = useMemo(() => parseInterests(preferenceSnapshot), [preferenceSnapshot]);
  const interests = sessionInterests ?? savedInterests;

  useEffect(() => {
    if (stage === "closed") return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [stage]);

  useEffect(() => {
    if (stage !== "intro") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeout = window.setTimeout(
      () => setStage(preferenceSnapshot ? "closed" : "onboarding"),
      reducedMotion ? 100 : 2150,
    );
    return () => window.clearTimeout(timeout);
  }, [preferenceSnapshot, stage]);

  const finishIntro = () => {
    setStage(preferenceSnapshot ? "closed" : "onboarding");
  };

  const editInterests = useCallback(() => setStage("onboarding"), []);

  function completeOnboarding(selectedInterests: string[]) {
    const preferences = { version: 1, interests: selectedInterests };
    setSessionInterests(selectedInterests);
    try {
      window.localStorage.setItem(preferenceStorageKey, JSON.stringify(preferences));
      window.dispatchEvent(new Event(preferenceChangeEvent));
      setPreferencesPersisted(true);
    } catch (error) {
      console.error("Unable to save marketplace preferences.", error);
      setPreferencesPersisted(false);
    }
    setStage("closed");
  }

  const contextValue = useMemo(
    () => ({ interests, preferencesPersisted, editInterests }),
    [editInterests, interests, preferencesPersisted],
  );

  return (
    <ExperienceContext.Provider value={contextValue}>
      <div className="site-shell" inert={stage !== "closed"}>
        {children}
      </div>
      {stage === "intro" && (
        <section className="welcome-screen welcome-intro" role="dialog" aria-modal="true" aria-labelledby="intro-title">
          <div className="intro-orbit intro-orbit-one" />
          <div className="intro-orbit intro-orbit-two" />
          <div className="intro-lockup">
            <div className="intro-logo-surface">
              <BrandLogo className="intro-logo" sizes="(max-width: 520px) 172px, 186px" />
            </div>
            <span className="intro-wordmark">Mart</span>
            <span className="intro-tagline">Make everyday feel easier.</span>
          </div>
          <h1 id="intro-title" className="visually-hidden">Welcome to 8G Mart</h1>
          <div className="intro-progress" aria-hidden="true"><span /></div>
          <button className="welcome-skip intro-skip" onClick={finishIntro} type="button">Skip intro</button>
        </section>
      )}
      {stage === "onboarding" && (
        <OnboardingStep interests={interests} onContinue={completeOnboarding} />
      )}
    </ExperienceContext.Provider>
  );
}

function OnboardingStep({ interests, onContinue }: { interests: string[]; onContinue: (interests: string[]) => void }) {
  const [selected, setSelected] = useState(interests);

  function toggleInterest(slug: string) {
    setSelected((current) => current.includes(slug)
      ? current.filter((interest) => interest !== slug)
      : [...current, slug]);
  }

  return (
    <section className="welcome-screen welcome-onboarding" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
      <div className="onboarding-panel">
        <span className="eyebrow">A more personal 8G</span>
        <h1 id="onboarding-title">What makes your everyday easier?</h1>
        <p>Choose what you enjoy browsing. We’ll bring those categories closer to the top of your collection.</p>
        <div className="welcome-options" aria-label="Choose your interests">
          {categories.map((category) => {
            const active = selected.includes(category.slug);
            return (
              <button
                aria-pressed={active}
                className={`welcome-option${active ? " is-selected" : ""}`}
                key={category.slug}
                onClick={() => toggleInterest(category.slug)}
                type="button"
              >
                <span>{category.name}</span>
                <span className="welcome-option-indicator" aria-hidden="true">{active ? "✓" : "+"}</span>
              </button>
            );
          })}
        </div>
        <div className="onboarding-actions">
          <button className="button button-dark" onClick={() => onContinue(selected)} type="button">
            Explore my collection <span aria-hidden="true">→</span>
          </button>
          <button className="welcome-skip" onClick={() => onContinue([])} type="button">Skip for now</button>
        </div>
        <span className="onboarding-privacy">Your preferences stay on this device and can be changed by clearing your browser data.</span>
      </div>
    </section>
  );
}

export function useMarketplacePreferences() {
  const value = useContext(ExperienceContext);
  if (!value) throw new Error("useMarketplacePreferences must be used within MarketplaceExperience");
  return value;
}
