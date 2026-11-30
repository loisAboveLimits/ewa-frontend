import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/authCookies";

/** What the "complete your registration" form may send (Drupal checks the same list). */
const KEYS = [
  "nationalId", "firstName", "fatherName", "grandfatherName", "lastName", "gender", "dob", "height", "weight",
  "mobile", "altMobile", "relation", "healthDeclaration",
  "qualification", "major", "graduationYear", "englishLevel", "stepGrade", "gpa", "university",
  "employed", "socialInsurance", "qiwa", "commercialReg", "hrdf", "referral", "dataConfirm",
] as const;

/**
 * POST /api/auth/complete  { nationalId, firstName, …, dataConfirm }
 * The signed-in trainee completes the registration (ewa_content_api: POST /api/auth/complete),
 * sending the Drupal session kept in the httpOnly cookie.
 *   { ok: true } · 400 { error: "invalid", fields } · 409 { error: "nationalId_taken" }
 *   401 { error: "signed_out" } · 503 { error: "unavailable" }
 */
export async function POST(request: NextRequest) {
  // only this site's own pages may save (the session cookie is sent automatically)
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const session = request.cookies.get(SESSION_COOKIE)?.value;
  if (!session) return NextResponse.json({ error: "signed_out" }, { status: 401 });
  const base = process.env.DRUPAL_BASE_URL;
  if (!base) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  const data = await request.json().catch(() => null);
  if (!data || typeof data !== "object") return NextResponse.json({ error: "invalid" }, { status: 400 });
  const body = Object.fromEntries(KEYS.filter((k) => k in data).map((k) => [k, data[k]]));

  try {
    const res = await fetch(`${base}/api/auth/complete?_format=json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Cookie: session },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const result = await res.json().catch(() => ({}));
    if (res.ok) return NextResponse.json({ ok: true });
    if (res.status === 401 || res.status === 403) return NextResponse.json({ error: "signed_out" }, { status: 401 });
    if (res.status === 400 || res.status === 409) {
      return NextResponse.json({ error: result.error ?? "invalid", fields: result.fields }, { status: res.status });
    }
    console.error("Drupal registration completion failed", res.status, result);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  } catch (error) {
    console.error("Drupal registration completion request failed", error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
