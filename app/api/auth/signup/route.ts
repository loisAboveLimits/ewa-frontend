import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "@/lib/i18n/config";
import { consentData, parseConsents } from "@/lib/consent";

const MIN_PASSWORD = 8;

/**
 * POST /api/auth/signup  { email, mobile, password, passwordConfirm, program?, consents, lang }
 *   consents: { terms, privacy, marketing } — Terms and Privacy must be ticked; saved on the account
 * "Create your Account" page → creates the Drupal account (ewa_content_api: POST /api/auth/signup).
 *   201 { status: "active" }    the trainee logs in next, then completes the registration
 *   201 { status: "pending" }   waiting for an administrator to approve it
 *   400 { error: "invalid", fields } · 409 { error: "email_taken" } · 403 closed · 429 too_many · 503 unavailable
 * The password only passes through this server, never stored here.
 */
export async function POST(request: NextRequest) {
  const base = process.env.DRUPAL_BASE_URL;
  if (!base) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  const data = await request.json().catch(() => null);
  if (!data || typeof data !== "object") return NextResponse.json({ error: "invalid" }, { status: 400 });

  const email = String(data.email ?? "").trim();
  const mobile = String(data.mobile ?? "").trim();
  const password = String(data.password ?? "");
  const program = String(data.program ?? "").trim();
  const lang = isLocale(data.lang) ? data.lang : "en";

  // the form checks these too — checked again here
  const fields: Record<string, string> = {};
  if (password.length < MIN_PASSWORD) fields.password = "invalid";
  if (password !== String(data.passwordConfirm ?? "")) fields.passwordConfirm = "mismatch";
  const consent = consentData(parseConsents(data.consents), "registration", lang);
  for (const key of consent.missing) fields[key] = "required";
  if (Object.keys(fields).length) return NextResponse.json({ error: "invalid", fields }, { status: 400 });

  let res: Response;
  try {
    res = await fetch(`${base}/api/auth/signup?_format=json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Forwarded-For": request.headers.get("x-forwarded-for") ?? "",
      },
      body: JSON.stringify({
        email,
        mobile,
        password,
        program,
        lang,
        // kept on the Drupal account (user data "ewa_content_api" / "consent")
        consent: { marketing: consent.data.consent_marketing === "1", record: consent.data.consent_record },
      }),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Drupal sign-up request failed", error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }

  const result = await res.json().catch(() => ({}));
  if (!res.ok) {
    if ([400, 403, 409, 429].includes(res.status)) {
      return NextResponse.json({ error: result.error ?? "invalid", fields: result.fields }, { status: res.status });
    }
    console.error("Drupal sign-up failed", res.status, result);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }

  // no automatic sign-in: the trainee logs in, then completes the registration (multi-step form)
  return NextResponse.json({ status: result.status === "active" ? "active" : "pending" }, { status: 201 });
}
