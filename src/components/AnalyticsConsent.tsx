import { useEffect, useState } from "react";
import { ShieldCheck, X } from "lucide-react";
import { useRouterState } from "@tanstack/react-router";
import {
  getStoredConsent,
  initGA4,
  onOpenPrivacyNotice,
  setAnalyticsConsent,
  trackEvent,
  trackPageView,
  type AnalyticsConsentState,
} from "@/lib/analytics";

const OBSERVED_SECTIONS = [
  "about",
  "skills",
  "projects",
  "experience",
  "awards",
  "resume",
  "contact",
];

/**
 * Coordinates GA4 initialization, deduplicated SPA page views, once-per-section
 * visibility events, and non-blocking privacy consent controls.
 * Renders zero layout shift (fixed overlay only).
 */
export function AnalyticsConsent() {
  const [consent, setConsent] = useState<AnalyticsConsentState>("unset");
  const [bannerVisible, setBannerVisible] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);

  const routerState = useRouterState();
  const pathname = routerState.location.pathname;

  // Initialize consent state & GA4 after mount (never blocks initial render or intro)
  useEffect(() => {
    const stored = getStoredConsent();
    setConsent(stored);
    initGA4();

    if (stored === "unset") {
      // Delay slightly so SP intro finishes cleanly before displaying subtle consent pill
      const timer = setTimeout(() => setBannerVisible(true), 2200);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, []);

  // Listen for footer "Privacy" button trigger
  useEffect(() => {
    return onOpenPrivacyNotice(() => setNoticeOpen(true));
  }, []);

  // Close privacy notice modal on Escape
  useEffect(() => {
    if (!noticeOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNoticeOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [noticeOpen]);

  // Track client-side route page views (deduplicated inside analytics.ts)
  useEffect(() => {
    if (consent !== "granted") return;
    const timer = setTimeout(() => {
      trackPageView(pathname, document.title);
    }, 60);
    return () => clearTimeout(timer);
  }, [pathname, consent]);

  // Track section_view once per section per homepage visit
  useEffect(() => {
    if (pathname !== "/" || consent !== "granted") return;
    if (typeof IntersectionObserver === "undefined") return;

    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          if (!id || seen.has(id)) continue;
          seen.add(id);
          trackEvent("section_view", { section_name: id });
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.35 },
    );

    const targets: Element[] = [];
    for (const id of OBSERVED_SECTIONS) {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
        targets.push(el);
      }
    }

    return () => {
      for (const el of targets) observer.unobserve(el);
      observer.disconnect();
    };
  }, [pathname, consent]);

  const handleChoice = (next: "granted" | "denied") => {
    setConsent(next);
    setBannerVisible(false);
    setNoticeOpen(false);
    setAnalyticsConsent(next);
  };

  return (
    <>
      {/* Subtle non-blocking bottom-left consent bar (no layout shift, stays clear of chatbot) */}
      {bannerVisible && consent === "unset" && !noticeOpen ? (
        <div
          role="region"
          aria-label="Analytics consent"
          className="fixed bottom-4 left-4 z-40 max-w-[320px] rounded-2xl border border-border bg-surface/92 p-3.5 shadow-lg backdrop-blur-xl"
        >
          <p className="text-xs leading-[1.55] text-body">
            This site uses privacy-first analytics (GA4) to understand visits and interactions. No
            personal data is collected.{" "}
            <button
              type="button"
              onClick={() => setNoticeOpen(true)}
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              Privacy notice
            </button>
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleChoice("granted")}
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-bright"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => handleChoice("denied")}
              className="rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
            >
              Decline
            </button>
          </div>
        </div>
      ) : null}

      {/* Privacy Notice & Consent Settings Modal */}
      {noticeOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-notice-title"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          onClick={() => setNoticeOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setNoticeOpen(false)}
              aria-label="Close privacy notice"
              className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-lg border border-border bg-surface-2 text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-xl border border-border bg-surface-2 text-primary">
                <ShieldCheck className="size-4" aria-hidden="true" />
              </div>
              <h2 id="privacy-notice-title" className="font-display text-lg font-semibold text-foreground">
                Privacy &amp; Analytics
              </h2>
            </div>

            <div className="mt-4 space-y-3 text-xs leading-[1.65] text-body sm:text-[13px]">
              <p>
                When you accept, this portfolio uses{" "}
                <strong className="text-foreground">Google Analytics 4</strong> (with IP
                anonymization enabled and advertising signals disabled) to measure aggregate page
                views and non-personal interactions such as project clicks, theme changes, and
                resume downloads.
              </p>
              <p>
                <strong className="text-foreground">Never collected:</strong> visitor names, email
                addresses, phone numbers, or contact form message contents. Analytics stays disabled
                in local development and whenever you decline.
              </p>
              <p className="text-meta">
                Current preference:{" "}
                <span className="font-medium text-foreground">
                  {consent === "granted"
                    ? "Accepted"
                    : consent === "denied"
                      ? "Declined"
                      : "Not set"}
                </span>
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => handleChoice("denied")}
                className="rounded-lg border border-border bg-surface-2 px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
              >
                Decline Analytics
              </button>
              <button
                type="button"
                onClick={() => handleChoice("granted")}
                className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-bright"
              >
                Accept Analytics
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
