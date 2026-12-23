/**
 * Privacy-first Google Analytics 4 (GA4) utility.
 * - Loads asynchronously only in production on non-local hostnames.
 * - Prevents duplicate scripts and duplicate page views.
 * - Uses Consent Mode v2 (defaults to denied until user opts in).
 * - Never sends personally identifiable information (names, emails, form text).
 */

export const GA_MEASUREMENT_ID = "G-1K5HSPR713";
export const CONSENT_STORAGE_KEY = "sp-analytics-consent";

export type AnalyticsConsentState = "granted" | "denied" | "unset";

export type GAEventMap = {
  resume_download: { source: string };
  resume_view: { source: string };
  github_click: { location: string };
  linkedin_click: { location: string };
  project_view: { project_name: string; project_slug: string; project_category: string };
  project_demo_click: { project_name: string; project_slug: string; location: string };
  project_source_click: { project_name: string; project_slug: string; location: string };
  contact_submit: { method: "form" };
  email_click: { location: string };
  certificate_view: { certificate_title: string; organization: string; domain: string };
  social_click: { platform: string; location: string };
  theme_change: { theme: "dark" | "light" };
  section_view: { section_name: string };
};

export type GAEventName = keyof GAEventMap;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __spGaInitialized?: boolean;
    __spLastPagePath?: string;
  }
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "0.0.0.0"]);

export function isAnalyticsEnvironment(): boolean {
  if (typeof window === "undefined") return false;
  if (!import.meta.env.PROD) return false;
  const host = window.location.hostname.toLowerCase();
  if (LOCAL_HOSTS.has(host) || host.endsWith(".local")) return false;
  return true;
}

export function getStoredConsent(): AnalyticsConsentState {
  if (typeof window === "undefined") return "unset";
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (raw === "granted" || raw === "denied") return raw;
  } catch {
    // Storage blocked or unavailable
  }
  return "unset";
}

function ensureGtagStub(): void {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
  }
}

export function initGA4(): void {
  if (!isAnalyticsEnvironment()) return;
  if (window.__spGaInitialized) return;

  ensureGtagStub();
  const consent = getStoredConsent();

  // Configure Consent Mode v2 BEFORE loading gtag.js
  window.gtag?.("consent", "default", {
    analytics_storage: consent === "granted" ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    wait_for_update: 500,
  });

  window.gtag?.("js", new Date());
  // Disable automatic page_view so route listener owns 100% of page_views (prevents duplicates)
  window.gtag?.("config", GA_MEASUREMENT_ID, {
    send_page_view: false,
    anonymize_ip: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  if (!document.getElementById("ga4-gtag-script")) {
    const script = document.createElement("script");
    script.id = "ga4-gtag-script";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
    document.head.appendChild(script);
  }

  window.__spGaInitialized = true;
}

export function setAnalyticsConsent(state: "granted" | "denied"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, state);
  } catch {
    // Ignore storage errors
  }

  if (!isAnalyticsEnvironment()) return;

  initGA4();
  window.gtag?.("consent", "update", {
    analytics_storage: state,
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });

  if (state === "granted") {
    // Send current page view once right after opt-in
    delete window.__spLastPagePath;
    trackPageView(window.location.pathname, document.title);
  }
}

export function trackPageView(path: string, title?: string): void {
  if (!isAnalyticsEnvironment()) return;
  if (getStoredConsent() !== "granted") return;

  const cleanPath = path.split("#")[0]?.split("?")[0] || "/";
  if (window.__spLastPagePath === cleanPath) return;

  initGA4();
  window.__spLastPagePath = cleanPath;
  window.gtag?.("event", "page_view", {
    page_path: cleanPath,
    page_location: `${window.location.origin}${cleanPath}`,
    page_title: title ?? document.title,
  });
}

export function trackEvent<K extends GAEventName>(name: K, params: GAEventMap[K]): void {
  if (!isAnalyticsEnvironment()) return;
  if (getStoredConsent() !== "granted") return;

  initGA4();
  window.gtag?.("event", name, params);
}

const PRIVACY_EVENT = "sp:open-privacy-notice";

export function openPrivacyNotice(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(PRIVACY_EVENT));
}

export function onOpenPrivacyNotice(handler: () => void): () => void {
  window.addEventListener(PRIVACY_EVENT, handler);
  return () => window.removeEventListener(PRIVACY_EVENT, handler);
}
