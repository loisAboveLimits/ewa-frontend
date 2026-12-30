"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { Localized } from "@/lib/i18n/config";
import { consentCopy, consentErrors, noConsents, type ConsentErrors, type ConsentKey, type Consents } from "@/lib/consent";

/*
 * Shared logic of the contact forms (home page and Contact page): submission through
 * /api/contact → Drupal webform "ewa_contact_us". (No Sponsorship select: sponsors use /sponsors.)
 * The consent checkboxes (components/consent/ConsentFields.tsx) are sent with the message; when it
 * has been sent, the form shows the "thank you" pop-up (components/ui/ThankYouDialog.tsx).
 */

export type ContactValues = { name: string; email: string; phone: string; subject: string; message: string };
type Field = keyof ContactValues;

const empty: ContactValues = { name: "", email: "", phone: "", subject: "", message: "" };

const copy: Localized<{ sending: string; sent: string; invalid: string; closed: string; tooMany: string; unavailable: string }> = {
  en: {
    sending: "Sending…",
    sent: "Thank you for contacting Energy & Water Academy. We have received your message, and our team will get back to you shortly.",
    invalid: "Please check the highlighted fields.",
    closed: "This form is not accepting messages right now. Please contact us by phone or e-mail.",
    tooMany: "You've sent several messages already. Please wait a while and try again.",
    unavailable: "We couldn't send your message right now. Please try again later.",
  },
  ar: {
    sending: "جارٍ الإرسال…",
    sent: "شكرًا لتواصلك مع أكاديمية الطاقة والمياه. لقد استلمنا رسالتك، وسيتواصل معك فريقنا قريبًا.",
    invalid: "يرجى مراجعة الحقول المحددة.",
    closed: "لا يستقبل هذا النموذج الرسائل حاليًا. يرجى التواصل معنا عبر الهاتف أو البريد الإلكتروني.",
    tooMany: "لقد أرسلت عدة رسائل بالفعل. يرجى الانتظار قليلًا ثم المحاولة مرة أخرى.",
    unavailable: "تعذّر إرسال رسالتك حاليًا. يرجى المحاولة لاحقًا.",
  },
};

export type ContactStatus = { kind: "idle" | "sending" | "sent" | "error"; message?: string };

export function useContactForm() {
  const { locale } = useI18n();
  const c = copy[locale];
  const pathname = usePathname();

  const [values, setValues] = useState<ContactValues>(empty);
  const [consents, setConsents] = useState<Consents>(noConsents);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [consentErrs, setConsentErrs] = useState<ConsentErrors>({});
  const [status, setStatus] = useState<ContactStatus>({ kind: "idle" });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (status.kind === "error") setStatus({ kind: "idle" });
  };

  const setConsent = (key: ConsentKey, checked: boolean) => {
    setConsents((prev) => ({ ...prev, [key]: checked }));
    if (key !== "marketing") setConsentErrs((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status.kind === "sending") return;
    setErrors({});

    // the two required consent boxes
    const missing = consentErrors(consents, consentCopy[locale].required);
    setConsentErrs(missing);
    if (Object.keys(missing).length) {
      setStatus({ kind: "error", message: c.invalid });
      return;
    }

    setStatus({ kind: "sending", message: c.sending });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, consents, lang: locale, page: pathname, website: honeypot }),
      });
      const result: { error?: string; fields?: Partial<Record<Field | "consent_terms" | "consent_privacy", string>> } = await res
        .json()
        .catch(() => ({}));
      if (res.ok) {
        setValues(empty);
        setConsents(noConsents);
        setStatus({ kind: "sent", message: c.sent });
        return;
      }
      if (result.error === "invalid" && result.fields) {
        const { consent_terms, consent_privacy, ...fields } = result.fields;
        setErrors(fields);
        setConsentErrs({
          terms: consent_terms ? consentCopy[locale].required : undefined,
          privacy: consent_privacy ? consentCopy[locale].required : undefined,
        });
        setStatus({ kind: "error", message: c.invalid });
        return;
      }
      setStatus({
        kind: "error",
        message: res.status === 429 ? c.tooMany : res.status === 403 ? c.closed : c.unavailable,
      });
    } catch {
      setStatus({ kind: "error", message: c.unavailable });
    }
  };

  return {
    values,
    errors,
    status,
    sending: status.kind === "sending",
    handleChange,
    handleSubmit,
    consents,
    consentErrors: consentErrs,
    setConsent,
    /** the "thank you" pop-up is open after a message was sent */
    thanks: status.kind === "sent",
    thanksMessage: c.sent,
    closeThanks: () => setStatus({ kind: "idle" }),
    /** props for the hidden spam-trap field */
    honeypotProps: {
      name: "website",
      value: honeypot,
      onChange: (e: ChangeEvent<HTMLInputElement>) => setHoneypot(e.target.value),
      tabIndex: -1,
      autoComplete: "off",
      "aria-hidden": true,
    } as const,
  };
}
