/** Ad click IDs + UTM params captured on landing, kept 30 days in localStorage (newest wins). */
export const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
  "gclid",
  "ttclid",
] as const;

/** The subset that is also appended to the checkout URL. */
export const CHECKOUT_URL_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
  "gclid",
] as const;

const LANDING_PAGE = "landing_page";
const LANDING_REFERRER = "landing_referrer";

const STORAGE_KEY = "layngo_attribution_params";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

type Stored = { params: Record<string, string>; savedAt: number };

function readStored(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Stored;
    if (!parsed?.params || typeof parsed.savedAt !== "number" || Date.now() - parsed.savedAt > TTL_MS) {
      localStorage.removeItem(STORAGE_KEY);
      return {};
    }
    return parsed.params;
  } catch {
    return {};
  }
}

/**
 * Save attribution from the landing page: UTM values, click IDs, the landing URL and its referrer.
 * A landing that carries UTM values replaces the whole earlier UTM set; each click ID is replaced by a
 * newer one of its kind. The landing page and referrer are saved once, from the first visit, and kept.
 */
export function captureAttributionParams(
  href: string = window.location.href,
  referrer: string = document.referrer,
): void {
  try {
    const current = new URL(href).searchParams;
    const found: Record<string, string> = {};
    for (const key of ATTRIBUTION_KEYS) {
      const value = current.get(key);
      if (value) found[key] = value;
    }
    const stored = readStored();
    const hasNew = Object.keys(found).length > 0;
    if (!hasNew && stored[LANDING_PAGE]) return;

    const params = { ...stored };
    if (Object.keys(found).some((key) => key.startsWith("utm_"))) {
      for (const key of Object.keys(params)) {
        if (key.startsWith("utm_")) delete params[key];
      }
    }
    Object.assign(params, found);
    if (!params[LANDING_PAGE]) {
      params[LANDING_PAGE] = href;
      if (referrer) params[LANDING_REFERRER] = referrer;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ params, savedAt: Date.now() } satisfies Stored));
  } catch {
    /* storage unavailable */
  }
}

export function getAttributionParams(): Record<string, string> {
  const params = readStored();
  try {
    const current = new URLSearchParams(window.location.search);
    for (const key of ATTRIBUTION_KEYS) {
      const value = current.get(key);
      if (value) params[key] = value;
    }
  } catch {
    /* ignore */
  }
  return params;
}

function readCookie(name: string): string | null {
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
}

/** Attribution params plus Meta _fbp/_fbc cookies, as Shopify cart attributes. */
export function getAttributionAttributes(): Array<{ key: string; value: string }> {
  const attrs = Object.entries(getAttributionParams())
    .filter(([, v]) => !!v)
    .map(([key, value]) => ({ key, value }));
  for (const name of ["_fbp", "_fbc"]) {
    const value = readCookie(name);
    if (value) attrs.push({ key: name, value });
  }
  return attrs;
}
