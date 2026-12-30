"use client";

import { useId, type ReactNode } from "react";
import Link from "@/components/i18n/Link";
import { useI18n } from "@/components/i18n/I18nProvider";
import { pagePaths } from "@/lib/pages";
import { consentCopy, type ConsentErrors, type ConsentKey, type Consents } from "@/lib/consent";

/**
 * The three consent checkboxes of every form that collects personal data (contact, sponsors,
 * careers, sign-up): Terms and Conditions and Privacy Policy (required), marketing messages
 * (optional). All unticked at first. "Terms and Conditions" / "Privacy Policy" open the pages
 * in a new tab, so nothing typed in the form is lost. Styles: .consent* in app/custom.css.
 *
 *   variant "light"  teal text on a white / light background (contact forms, sponsors, careers)
 *   variant "card"   dark text on the light-teal sign-up card
 */
export default function ConsentFields({
  value,
  onChange,
  errors = {},
  variant = "light",
  className = "",
}: {
  value: Consents;
  onChange: (key: ConsentKey, checked: boolean) => void;
  errors?: ConsentErrors;
  variant?: "light" | "card";
  className?: string;
}) {
  const { locale } = useI18n();
  const c = consentCopy[locale];
  const base = useId();

  const link = (href: string, label: string) => (
    <Link href={href} target="_blank" rel="noopener noreferrer" className="consent-link">
      {label}
      <span className="sr-only"> {c.newTab}</span>
    </Link>
  );

  return (
    <div className={`consent consent--${variant} ${className}`}>
      <Box id={`${base}-terms`} checked={value.terms} onChange={(v) => onChange("terms", v)} error={errors.terms} required>
        {c.terms[0]}
        {link(pagePaths.terms, c.terms[1])}
        {c.terms[2]}
      </Box>
      <Box id={`${base}-privacy`} checked={value.privacy} onChange={(v) => onChange("privacy", v)} error={errors.privacy} required>
        {c.privacy[0]}
        {link(pagePaths.privacy, c.privacy[1])}
        {c.privacy[2]}
      </Box>
      <Box id={`${base}-marketing`} checked={value.marketing} onChange={(v) => onChange("marketing", v)}>
        {c.marketing} <span className="consent-optional">{c.optional}</span>
      </Box>
    </div>
  );
}

function Box({
  id,
  checked,
  onChange,
  error,
  required = false,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="consent-item">
      <div className="consent-row">
        <span className="consent-box">
          <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            aria-required={required || undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-err` : undefined}
            className={error ? "is-error" : ""}
          />
          <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        {/* the label is the text, so a click on the text ticks the box (the links still open) */}
        <label htmlFor={id} className="consent-text">
          {children}
          {required && <span aria-hidden="true" className="consent-star"> *</span>}
        </label>
      </div>
      {error && (
        <p id={`${id}-err`} role="alert" className="consent-error">
          {error}
        </p>
      )}
    </div>
  );
}
