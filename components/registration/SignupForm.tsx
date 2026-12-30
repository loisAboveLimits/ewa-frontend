"use client";

import { useId, useState, type FormEvent, type InputHTMLAttributes } from "react";
import Link from "@/components/i18n/Link";
import { useI18n } from "@/components/i18n/I18nProvider";
import { fmt } from "@/lib/i18n/config";
import { pagePaths } from "@/lib/pages";
import ConsentFields from "@/components/consent/ConsentFields";
import { consentCopy, consentErrors, noConsents, type ConsentErrors, type ConsentKey, type Consents } from "@/lib/consent";

type Field = "email" | "mobile" | "password" | "passwordConfirm";
type Errors = Partial<Record<Field | "form", string>>;

const MIN_PASSWORD = 8;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Saudi mobile: 5XXXXXXXX (also accepts 05…, 9665…, +966 5…, spaces and Arabic digits) */
const normaliseMobile = (v: string) =>
  v
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/\D+/g, "")
    .replace(/^(?:966|0)(?=5\d{8}$)/, "");

/**
 * "Create an EWA Account" form (Create your Account page, components/registration).
 * Email, mobile (+966), password + confirm password. Sends to /api/auth/signup, which creates
 * the Drupal account (and saves the program when the visitor came from a program's Apply button).
 *   active account  → "log in" — after logging in, the trainee completes the registration
 *                     (multi-step form) before the dashboard opens
 *   pending account → "we'll e-mail you" message
 * Styles: .su-* in app/custom.css.
 */
export default function SignupForm({ program }: { program?: { slug: string; title: string } | null }) {
  const { t, locale } = useI18n();
  const c = t.registration.signup;
  const [values, setValues] = useState({ email: "", mobile: "", password: "", passwordConfirm: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | "pending" | "ready">(null);
  const [consents, setConsents] = useState<Consents>(noConsents);
  const [consentErrs, setConsentErrs] = useState<ConsentErrors>({});
  const setConsent = (key: ConsentKey, checked: boolean) => {
    setConsents((p) => ({ ...p, [key]: checked }));
    if (key !== "marketing") setConsentErrs((p) => ({ ...p, [key]: undefined }));
  };

  const check = (v = values): Errors => {
    const e: Errors = {};
    if (!v.email.trim()) e.email = c.errRequired;
    else if (!EMAIL.test(v.email.trim())) e.email = c.errEmail;
    if (!v.mobile.trim()) e.mobile = c.errRequired;
    else if (!/^5\d{8}$/.test(normaliseMobile(v.mobile))) e.mobile = c.errMobile;
    if (!v.password) e.password = c.errRequired;
    else if (v.password.length < MIN_PASSWORD) e.password = c.errPassword;
    if (!v.passwordConfirm) e.passwordConfirm = c.errRequired;
    else if (v.password !== v.passwordConfirm) e.passwordConfirm = c.errMismatch;
    return e;
  };

  const set = (field: Field) => (value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    // an error clears as soon as the field is fixed
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: check(next)[field], form: undefined }));
  };
  // check a field when leaving it (not while typing)
  const blur = (field: Field) => () => {
    if (values[field]) setErrors((prev) => ({ ...prev, [field]: check()[field] }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const found = check();
    setErrors(found);
    const missing = consentErrors(consents, consentCopy[locale].required);
    setConsentErrs(missing);
    if (Object.keys(found).length) {
      document.getElementById(`su-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    if (Object.keys(missing).length) return;
    setBusy(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: values.email.trim(),
          mobile: normaliseMobile(values.mobile),
          password: values.password,
          passwordConfirm: values.passwordConfirm,
          program: program?.slug ?? "",
          consents,
          lang: locale,
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (res.ok) {
        setDone(result.status === "active" ? "ready" : "pending");
        return;
      }
      const f = (result.fields ?? {}) as Record<string, string>;
      if (res.status === 400 && Object.keys(f).length) {
        setConsentErrs({
          terms: f.consent_terms ? consentCopy[locale].required : undefined,
          privacy: f.consent_privacy ? consentCopy[locale].required : undefined,
        });
        setErrors({
          email: f.email ? c.errEmail : undefined,
          mobile: f.mobile ? c.errMobile : undefined,
          password: f.password ? c.errPassword : undefined,
          passwordConfirm: f.passwordConfirm ? c.errMismatch : undefined,
          form: f.program ? c.errProgram : undefined,
        });
      } else if (res.status === 409) setErrors({ email: c.errEmailTaken });
      else if (res.status === 403) setErrors({ form: c.errClosed });
      else if (res.status === 429) setErrors({ form: c.errTooMany });
      else setErrors({ form: c.errUnavailable });
    } catch {
      setErrors({ form: c.errUnavailable });
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="su-card su-form su-done" role="status">
        <h2 className="su-title">{done === "pending" ? c.pendingTitle : c.readyTitle}</h2>
        <p className="su-done-text">{done === "pending" ? c.pendingText : c.readyText}</p>
        {done === "pending" && program && <p className="su-done-text">{fmt(c.pendingProgram, { program: program.title })}</p>}
        {/* Log in (pending accounts: once the activation e-mail has arrived) */}
        <Link href={pagePaths.login} className="su-submit su-done-btn">
          {c.logIn}
        </Link>
        {done === "pending" && (
          <Link href="/" className="su-done-home">
            {c.backHome}
          </Link>
        )}
      </div>
    );
  }

  return (
    <form className="su-card su-form" onSubmit={submit} noValidate>
      <h2 className="su-title">{c.title}</h2>

      <Input
        id="su-email"
        label={c.email}
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder={c.emailPlaceholder}
        value={values.email}
        onChange={(e) => set("email")(e.target.value)}
        onBlur={blur("email")}
        error={errors.email}
        dir="ltr"
      />

      <div className="su-field">
        <label htmlFor="su-mobile" className="su-label">{c.mobile}</label>
        <div className="su-phone" dir="ltr">
          <span className="su-input su-prefix" aria-hidden>{c.mobilePrefix}</span>
          <input
            id="su-mobile"
            className="su-input"
            type="tel"
            autoComplete="tel-national"
            inputMode="tel"
            placeholder={c.mobilePlaceholder}
            value={values.mobile}
            onChange={(e) => set("mobile")(e.target.value)}
            onBlur={blur("mobile")}
            aria-invalid={!!errors.mobile || undefined}
            aria-describedby={errors.mobile ? "su-mobile-error" : undefined}
          />
        </div>
        {errors.mobile && <p id="su-mobile-error" className="su-error">{errors.mobile}</p>}
      </div>

      <PasswordField
        id="su-password"
        label={c.password}
        placeholder={c.passwordPlaceholder}
        autoComplete="new-password"
        value={values.password}
        onChange={set("password")}
        onBlur={blur("password")}
        error={errors.password}
        show={c.showPassword}
        hide={c.hidePassword}
      />

      <PasswordField
        id="su-passwordConfirm"
        label={c.passwordConfirm}
        placeholder={c.passwordConfirmPlaceholder}
        autoComplete="new-password"
        value={values.passwordConfirm}
        onChange={set("passwordConfirm")}
        onBlur={blur("passwordConfirm")}
        error={errors.passwordConfirm}
        show={c.showPassword}
        hide={c.hidePassword}
      />

      {/* consent checkboxes (Terms and Privacy required, marketing optional) */}
      <ConsentFields variant="card" className="su-consent" value={consents} onChange={setConsent} errors={consentErrs} />

      {errors.form && <p className="su-error su-form-error" role="alert">{errors.form}</p>}

      <button type="submit" className="su-submit" disabled={busy} aria-busy={busy || undefined}>
        {busy ? c.submitting : program ? c.submitApply : c.submit}
      </button>

      {program && <p className="su-terms su-terms--note">{c.termsAfterApply}</p>}

      <p className="su-login su-login--ruled">
        {c.haveAccount} <Link href={pagePaths.login}>{c.logIn}</Link>
      </p>
    </form>
  );
}

export function Input({ id, label, error, ...rest }: { id: string; label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="su-field">
      <label htmlFor={id} className="su-label">{label}</label>
      <input
        id={id}
        className="su-input"
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...rest}
      />
      {error && <p id={`${id}-error`} className="su-error">{error}</p>}
    </div>
  );
}

export function PasswordField({
  id,
  label,
  error,
  show,
  hide,
  onChange,
  ...rest
}: {
  id: string;
  label: string;
  error?: string;
  show: string;
  hide: string;
  onChange: (value: string) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange">) {
  const [visible, setVisible] = useState(false);
  const hint = useId();
  return (
    <div className="su-field">
      <label htmlFor={id} className="su-label">{label}</label>
      <div className="su-password">
        <input
          id={id}
          className="su-input"
          type={visible ? "text" : "password"}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-error` : hint}
          onChange={(e) => onChange(e.target.value)}
          {...rest}
        />
        <button
          type="button"
          className="su-eye"
          aria-label={visible ? hide : show}
          aria-pressed={visible}
          aria-controls={id}
          onClick={() => setVisible((v) => !v)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="M3 3l18 18" />}
          </svg>
        </button>
      </div>
      {error && <p id={`${id}-error`} className="su-error">{error}</p>}
      <span id={hint} hidden />
    </div>
  );
}
