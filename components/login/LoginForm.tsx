"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "@/components/i18n/Link";
import { useI18n } from "@/components/i18n/I18nProvider";
import { localizeHref } from "@/lib/i18n/config";
import { ADMIN_PATH, DASHBOARD_PATH } from "@/lib/authCookies";
import { Input, PasswordField } from "@/components/registration/SignupForm";

type LoginData = { identifier: string; password: string; remember: boolean };
type LoginErrors = Partial<Record<"identifier" | "password" | "form", string>>;

/**
 * Sign-in form — the same card, fields and button as "Create an EWA Account"
 * (components/registration/SignupForm.tsx, styles .su-* in app/custom.css).
 * Signs in with Drupal through this site's /api/auth/login (username or e-mail + password).
 */
export default function LoginForm({
  registerHref = "/join/registration",
  forgotHref = "/forgot-password",
  redirectTo = DASHBOARD_PATH,
}: {
  registerHref?: string;
  forgotHref?: string;
  /** where to go after a successful sign-in */
  redirectTo?: string;
}) {
  const { locale, t } = useI18n();
  const l = t.login;
  const [data, setData] = useState<LoginData>({ identifier: "", password: "", remember: false });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const update = <K extends keyof LoginData>(key: K, value: LoginData[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const found: LoginErrors = {};
    if (!data.identifier.trim()) found.identifier = l.errors.identifier;
    if (!data.password) found.password = l.errors.password;
    if (Object.keys(found).length) {
      setErrors(found);
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }

    setSubmitting(true);
    try {
      const { admin } = await submitLogin(data);
      // administrators open the Admin Dashboard (unless the sign-in was asked for by another page)
      const target = admin && redirectTo === DASHBOARD_PATH ? ADMIN_PATH : redirectTo;
      // full page load so the header and the signed-in pages see the new session
      window.location.assign(localizeHref(target, locale));
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      setErrors({
        form:
          code === "too_many" ? l.errors.tooMany
          : code === "unavailable" ? l.errors.unavailable
          : code === "pending" ? l.errors.pending
          : code === "blocked" ? l.errors.blocked
          : l.errors.failed,
      });
      setSubmitting(false);
    }
  };

  return (
    <form ref={formRef} className="su-card su-form" noValidate onSubmit={handleSubmit}>
      <h2 className="su-title su-title--tight">{l.heading}</h2>
      <p className="su-subtitle">{l.subheading}</p>

      <Input
        id="li-identifier"
        label={l.identifier}
        autoComplete="username"
        value={data.identifier}
        onChange={(e) => update("identifier", e.target.value)}
        error={errors.identifier}
      />

      <PasswordField
        id="li-password"
        label={l.password}
        autoComplete="current-password"
        value={data.password}
        onChange={(v) => update("password", v)}
        error={errors.password}
        show={l.showPassword}
        hide={l.hidePassword}
      />

      <div className="su-row">
        <label className="su-check">
          <input type="checkbox" checked={data.remember} onChange={(e) => update("remember", e.target.checked)} />
          <span>{l.remember}</span>
        </label>
        <Link href={forgotHref} className="su-link">
          {l.forgot}
        </Link>
      </div>

      {errors.form && <p className="su-error su-form-error" role="alert">{errors.form}</p>}

      <button type="submit" className="su-submit" disabled={submitting} aria-busy={submitting || undefined}>
        {submitting ? l.submitting : l.submit}
      </button>

      <p className="su-login su-login--ruled">
        {l.noAccount} <Link href={registerHref}>{l.register}</Link>
      </p>
    </form>
  );
}

/** Signs in with Drupal via app/api/auth/login/route.ts; throws "failed" | "too_many" | "unavailable" | "pending" | "blocked". */
async function submitLogin(data: LoginData): Promise<{ admin: boolean }> {
  let res: Response;
  try {
    res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: data.identifier.trim(), password: data.password, remember: data.remember }),
    });
  } catch {
    throw new Error("unavailable");
  }
  if (res.ok) {
    const result = await res.json().catch(() => ({}));
    return { admin: result?.admin === true };
  }
  const { error } = await res.json().catch(() => ({ error: "failed" }));
  throw new Error(["too_many", "unavailable", "pending", "blocked"].includes(error) ? error : "failed");
}
