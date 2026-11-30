import { NextResponse, type NextRequest } from "next/server";
import { drupalSessionFrom } from "@/lib/auth";
import { ADMIN_COOKIE, LOGOUT_COOKIE, SESSION_COOKIE, USER_COOKIE } from "@/lib/authCookies";

/**
 * POST /api/auth/login  { identifier, password, remember }
 * Signs in with Drupal (ewa_content_api: POST /api/auth/login) and keeps Drupal's session in
 * httpOnly cookies on this site. The password only passes through this server, never stored.
 */
export async function POST(request: NextRequest) {
  const base = process.env.DRUPAL_BASE_URL;
  if (!base) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  let body: { identifier?: string; password?: string; remember?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const identifier = String(body.identifier ?? "").trim();
  const password = String(body.password ?? "");
  if (!identifier || !password) return NextResponse.json({ error: "invalid" }, { status: 400 });

  let res: Response;
  try {
    res = await fetch(`${base}/api/auth/login?_format=json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        // the visitor's IP for Drupal's flood control (used when Drupal trusts this server as a reverse proxy)
        "X-Forwarded-For": request.headers.get("x-forwarded-for") ?? "",
      },
      body: JSON.stringify({ identifier, password }),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Drupal login request failed", error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }

  if (res.status === 429) return NextResponse.json({ error: "too_many" }, { status: 429 });
  // right password, but the account is waiting for approval ("pending") or blocked
  if (res.status === 403) {
    const { error } = await res.json().catch(() => ({ error: "" }));
    if (error === "pending" || error === "blocked") return NextResponse.json({ error }, { status: 403 });
  }
  if (!res.ok) return NextResponse.json({ error: "failed" }, { status: 401 });

  const session = drupalSessionFrom(res);
  const user: { display_name?: string; name?: string; first_name?: string; logout_token?: string; is_admin?: boolean } = await res.json().catch(() => ({}));
  if (!session) {
    console.error("Drupal login returned no session cookie");
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }

  const response = NextResponse.json({ ok: true, name: user.first_name || user.display_name || user.name || "", admin: !!user.is_admin });
  // "Secure" cookies are only kept by browsers on https. Decide from the actual request
  // (or a proxy's X-Forwarded-Proto), not from production mode — a production build served
  // over plain http (e.g. http://<server-ip>:3000) would otherwise lose the sign-in cookie
  // and every sign-in would land back on /login. AUTH_COOKIE_SECURE=true|false overrides.
  const forced = process.env.AUTH_COOKIE_SECURE;
  const secure =
    forced === "true" ||
    (forced !== "false" &&
      (request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() === "https"));
  // "remember me" → keep for 30 days, otherwise until the browser closes
  const maxAge = body.remember ? 60 * 60 * 24 * 30 : undefined;
  const base_ = { path: "/", sameSite: "lax" as const, secure, maxAge };

  response.cookies.set(SESSION_COOKIE, session, { ...base_, httpOnly: true });
  if (user.logout_token) response.cookies.set(LOGOUT_COOKIE, user.logout_token, { ...base_, httpOnly: true });
  // header greeting: the first name from registration, else the Drupal display name
  response.cookies.set(USER_COOKIE, encodeURIComponent(user.first_name || user.display_name || user.name || ""), { ...base_, httpOnly: false });
  // administrators: the header and sign-in open the Admin Dashboard (navigation only, checked with Drupal)
  if (user.is_admin) response.cookies.set(ADMIN_COOKIE, "1", { ...base_, httpOnly: false });
  else response.cookies.delete(ADMIN_COOKIE);
  return response;
}
