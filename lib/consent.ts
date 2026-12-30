// Consent checkboxes of the site's forms (PDPL — Cybersecurity content A5 / B1):
//   1. Terms and Conditions (required)   2. Privacy Policy (required)   3. marketing messages (optional)
// The form shows them (components/consent/ConsentFields.tsx); the site's API routes check the two
// required ones again and send a consent record with every submission (consentData below).
import type { Localized } from "@/lib/i18n/config";
import { pagePaths } from "@/lib/pages";

export type Consents = { terms: boolean; privacy: boolean; marketing: boolean };
export type ConsentKey = keyof Consents;
export type ConsentErrors = Partial<Record<"terms" | "privacy", string>>;

export const noConsents: Consents = { terms: false, privacy: false, marketing: false };

/** date of the consent wording / policy pages shown — change it when the texts change */
export const CONSENT_VERSION = "2026-12-30";

export const consentCopy: Localized<{
  terms: [string, string, string];
  privacy: [string, string, string];
  marketing: string;
  optional: string;
  required: string;
  newTab: string;
}> = {
  en: {
    terms: ["I have read and agree to the ", "Terms and Conditions", "."],
    privacy: ["I have read the ", "Privacy Policy", " and agree to the processing of my personal data as described in it."],
    marketing:
      "I agree to receive emails, SMS or WhatsApp messages from EWA about courses, events, partnership opportunities and news. I can unsubscribe at any time.",
    optional: "(optional)",
    required: "Please tick this box to continue.",
    newTab: "(opens in a new tab)",
  },
  ar: {
    terms: ["قرأت ", "الشروط والأحكام", " وأوافق عليها."],
    privacy: ["قرأت ", "سياسة الخصوصية", " وأوافق على معالجة بياناتي الشخصية وفقًا لها."],
    marketing:
      "أوافق على استلام رسائل البريد الإلكتروني أو الرسائل النصية أو واتساب من الأكاديمية بشأن الدورات والفعاليات وفرص الشراكة والأخبار، ويمكنني إلغاء الاشتراك في أي وقت.",
    optional: "(اختياري)",
    required: "يرجى تحديد هذا المربع للمتابعة.",
    newTab: "(يفتح في علامة تبويب جديدة)",
  },
};

/** the two required boxes that aren't ticked, with the message to show under each */
export function consentErrors(consents: Consents, message: string): ConsentErrors {
  const errors: ConsentErrors = {};
  if (!consents.terms) errors.terms = message;
  if (!consents.privacy) errors.privacy = message;
  return errors;
}

/** Reads the consents sent by a form ({ terms, privacy, marketing } booleans, or "1"/"true" strings). */
export function parseConsents(raw: unknown): Consents {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const yes = (v: unknown) => v === true || v === "1" || v === "true" || v === "on";
  return { terms: yes(r.terms), privacy: yes(r.privacy), marketing: yes(r.marketing) };
}

/**
 * Server side (API routes): the webform / account fields for the consents, or the missing required
 * ones. consent_record keeps when and where they were given (B1: date and time, boxes ticked, policy
 * version, form name).
 */
export function consentData(consents: Consents, form: string, lang: string): { data: Record<string, string>; missing: string[] } {
  const missing = (["terms", "privacy"] as const).filter((k) => !consents[k]).map((k) => `consent_${k}`);
  const record = {
    at: new Date().toISOString(),
    form,
    lang,
    terms: consents.terms,
    privacy: consents.privacy,
    marketing: consents.marketing,
    version: CONSENT_VERSION,
    pages: { terms: pagePaths.terms, privacy: pagePaths.privacy },
  };
  return {
    missing,
    data: {
      consent_terms: consents.terms ? "1" : "",
      consent_privacy: consents.privacy ? "1" : "",
      consent_marketing: consents.marketing ? "1" : "",
      consent_record: JSON.stringify(record),
    },
  };
}
