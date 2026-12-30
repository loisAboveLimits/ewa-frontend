// Cookie consent (cookie banner: components/CookieBanner.tsx) — browser-only helpers.
// The visitor's choice is kept in the strictly necessary cookie "ewa_cookie_consent" for 12 months.

export const CONSENT_COOKIE = "ewa_cookie_consent";
/** bump when the cookie categories change, so everyone is asked again */
export const CONSENT_VERSION = 1;
const MAX_AGE = 60 * 60 * 24 * 365; // 12 months

/** fired on window when the choice is saved */
export const CONSENT_EVENT = "ewa:cookie-consent";
/** fire on window to open the banner's settings again, e.g. from a "Cookie settings" link:
 *  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT)) */
export const OPEN_SETTINGS_EVENT = "ewa:open-cookie-settings";

export type Consent = {
  v: number;
  /** always true: needed for the site to work */
  necessary: true;
  performance: boolean;
  functional: boolean;
  /** ISO date of the choice */
  date: string;
};

/** The saved choice, or null when the visitor hasn't chosen yet (or chose under an older version). */
export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`))?.[1];
  if (!raw) return null;
  try {
    const c = JSON.parse(decodeURIComponent(raw)) as Consent;
    return c?.v === CONSENT_VERSION ? c : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice: { performance: boolean; functional: boolean }): Consent {
  const consent: Consent = { v: CONSENT_VERSION, necessary: true, ...choice, date: new Date().toISOString() };
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(consent))}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: consent }));
  return consent;
}

/** true when the visitor allowed this category (use before loading analytics etc.) */
export const hasConsent = (category: "performance" | "functional") => readConsent()?.[category] === true;
