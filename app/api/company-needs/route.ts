import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "@/lib/i18n/config";
import { consentData, parseConsents } from "@/lib/consent";
import { SECTORS, SPECIALIZATIONS } from "@/lib/companyNeeds";

/**
 * Company Needs form → Drupal webform "ewa_company_needs" (ewa_content_api: POST /api/webform/{id}).
 * Drupal checks the specializations again and works out the totals itself.
 *
 * POST /api/company-needs  { company_name, sector, cr_number, city, contact_name, job_title, email,
 *   mobile (5XXXXXXXX), specializations: [{ key, men, women }], start_date, notes, consent, lang, website }
 *   201 { ok } · 400 { error: "invalid", fields } · 403 closed · 429 too_many · 503 unavailable
 */
const WEBFORM = "ewa_company_needs";
const TEXT_FIELDS = ["company_name", "sector", "cr_number", "city", "contact_name", "job_title", "email", "start_date", "notes"] as const;

export async function POST(request: NextRequest) {
  // only this site's own pages may submit
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const base = process.env.DRUPAL_BASE_URL;
  if (!base) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "invalid" }, { status: 400 });
  // spam trap: the hidden "website" field is only filled in by bots → pretend it worked
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true }, { status: 201 });

  const data: Record<string, string> = {};
  for (const key of TEXT_FIELDS) {
    if (typeof body[key] === "string") data[key] = body[key].trim().slice(0, key === "notes" ? 3000 : 200);
  }
  if (!SECTORS.some((s) => s.key === data.sector)) data.sector = "";
  const mobile = typeof body.mobile === "string" ? body.mobile.replace(/\D/g, "") : "";
  data.mobile = /^5\d{8}$/.test(mobile) ? `0${mobile}` : mobile;
  const keys = new Set(SPECIALIZATIONS.map((s) => s.key));
  const list = Array.isArray(body.specializations) ? body.specializations : [];
  data.specializations_json = JSON.stringify(
    list
      .filter((s: unknown): s is { key: string; men: number; women: number } => !!s && typeof s === "object" && keys.has((s as { key: string }).key))
      .map((s: { key: string; men: number; women: number }) => ({ key: s.key, men: Math.max(0, Math.floor(Number(s.men) || 0)), women: Math.max(0, Math.floor(Number(s.women) || 0)) }))
  );
  data.consent = body.consent === true ? "1" : "";
  // consent checkboxes: Terms + Privacy required; the record is saved with the submission
  const consent = consentData(parseConsents(body.consents), "sponsors", isLocale(body.lang) ? body.lang : "en");
  if (consent.missing.length) {
    return NextResponse.json({ error: "invalid", fields: Object.fromEntries(consent.missing.map((k) => [k, "required"])) }, { status: 400 });
  }
  Object.assign(data, consent.data);

  try {
    const res = await fetch(`${base}/api/webform/${WEBFORM}?_format=json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Forwarded-For": request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "",
      },
      body: JSON.stringify({ lang: isLocale(body.lang) ? body.lang : "en", page: "sponsors", data }),
      cache: "no-store",
    });
    const result = await res.json().catch(() => ({}));
    if (res.ok) return NextResponse.json({ ok: true }, { status: 201 });
    if (res.status === 400) return NextResponse.json({ error: "invalid", fields: result.fields ?? {} }, { status: 400 });
    if (res.status === 403 || res.status === 429) return NextResponse.json({ error: result.error ?? "closed" }, { status: res.status });
    console.error("Drupal company needs webform failed", res.status, result);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  } catch (error) {
    console.error("Drupal company needs webform request failed", error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}