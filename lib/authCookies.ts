// Cookie names for the Drupal sign-in — no server-only imports, so proxy.ts can use it too.

/** httpOnly: the Drupal session cookie as "NAME=value" (sent to Drupal by the Next.js server) */
export const SESSION_COOKIE = "ewa_session";
/** httpOnly: Drupal's logout token (core POST /user/logout?token=…) */
export const LOGOUT_COOKIE = "ewa_logout";
/** readable by the browser: the signed-in user's display name, for the header greeting only */
export const USER_COOKIE = "ewa_user";
/** readable by the browser: "1" for administrators, so the header and sign-in open the Admin Dashboard
 *  (navigation only: every admin page and API call is checked with Drupal) */
export const ADMIN_COOKIE = "ewa_admin";

/** Pages that need a signed-in user (paths without the language prefix). */
export const PROTECTED_PATHS = ["/portals/dashboard", "/portals/complete-registration", "/portals/admin"];
export const DASHBOARD_PATH = "/portals/dashboard";
/** Admin Dashboard: trainees, their statuses and the backend manual (administrators only). */
export const ADMIN_PATH = "/portals/admin";
/** Apply for a course (signed in) — where registration sends trainees who already have an account. */
export const APPLY_PATH = "/portals/dashboard/apply";
/** After "Create your Account" and signing in: the multi-step registration, before the dashboard opens. */
export const COMPLETE_PATH = "/portals/complete-registration";
/** New-trainee registration (signed-out visitors only). */
export const REGISTRATION_PATH = "/join/registration";

export const isProtectedPath = (path: string) =>
  PROTECTED_PATHS.some((p) => path === p || path.startsWith(p + "/"));

/** Only same-site paths are allowed after sign-in (no "//evil.com" or "https://…"). */
export const safeNext = (next: string | null | undefined, fallback = DASHBOARD_PATH) =>
  next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : fallback;
