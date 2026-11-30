import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/authCookies";

/**
 * Sends a trainee's request to Drupal (ewa_content_api /api/applications…) with the Drupal
 * session kept in the httpOnly cookie. Only this site's own pages may call it.
 *   Drupal's JSON and status · 401 { error: "signed_out" } · 503 { error: "unavailable" }
 */
export async function forwardApplicationRequest(request: NextRequest, path: string, body: Record<string, unknown>) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const session = request.cookies.get(SESSION_COOKIE)?.value;
  if (!session) return NextResponse.json({ error: "signed_out" }, { status: 401 });
  const base = process.env.DRUPAL_BASE_URL;
  if (!base) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  try {
    const res = await fetch(`${base}${path}?_format=json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Cookie: session },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const result = await res.json().catch(() => ({}));
    if (res.status === 401) return NextResponse.json({ error: "signed_out" }, { status: 401 });
    if (res.status === 403) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    if (res.ok || res.status === 400 || res.status === 404 || res.status === 409) return NextResponse.json(result, { status: res.status });
    console.error("Drupal application request failed", path, res.status, result);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  } catch (error) {
    console.error("Drupal application request failed", path, error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
