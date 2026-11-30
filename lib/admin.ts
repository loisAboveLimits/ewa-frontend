// Server-side only (reads the httpOnly session cookie).
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Application } from "@/lib/applications";
import { getSession, type ApplicationStatus, type DrupalUser, type TraineeProfile } from "@/lib/auth";
import { ADMIN_PATH, SESSION_COOKIE } from "@/lib/authCookies";
import type { SubmissionWebform } from "@/lib/adminSubmissionsCopy";

/** One trainee in the Admin Dashboard list (ewa_content_api: GET /api/admin/trainees). */
export type AdminTrainee = {
  uid: number;
  name: string;
  email: string;
  mobile: string;
  national_id: string;
  created: string;
  last_login: string | null;
  active: boolean;
  registration_complete: boolean;
  /** account Status: decides whether the trainee can use their dashboard */
  status: ApplicationStatus;
  applications: { id: number; status: ApplicationStatus; submitted: string; seat_confirmed: boolean; program: string }[];
};

export type AdminTraineeDetail = Omit<AdminTrainee, "applications"> & {
  profile: TraineeProfile & { applied?: { nid: number; title: string; slug: string }[] };
  applications: Application[];
};

export type AdminCounts = { all: number; under_review: number; accepted: number; rejected: number; applications_under_review: number };

export type AdminTraineeList = {
  items: AdminTrainee[];
  total: number;
  page: number;
  pages: number;
  per_page: number;
  counts: AdminCounts;
};

/**
 * For the admin pages: the signed-in administrator.
 *   signed out → sign in, then back to `next`
 *   signed in, not an administrator → "forbidden" (the page shows a message)
 *   Drupal unreachable → "unavailable"
 */
export async function requireAdmin(locale: string, next = ADMIN_PATH): Promise<{ user: DrupalUser } | { user: null; reason: "forbidden" | "unavailable" }> {
  const { user, reason } = await getSession();
  if (!user) {
    if (reason === "signed_out") redirect(`/api/auth/logout?lang=${locale}&next=${encodeURIComponent(next)}`);
    return { user: null, reason: "unavailable" };
  }
  return user.is_admin ? { user } : { user: null, reason: "forbidden" };
}

async function adminFetch<T>(path: string): Promise<T | null> {
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  const base = process.env.DRUPAL_BASE_URL;
  if (!session || !base) return null;
  try {
    const res = await fetch(`${base}${path}`, { headers: { Cookie: session, Accept: "application/json" }, cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch (error) {
    console.error("Drupal admin request failed", path, error);
    return null;
  }
}

/** Trainees, newest first, 20 per page. null = Drupal could not be reached. */
export function getAdminTrainees(locale: string, opts: { q?: string; status?: string; applications?: string; page?: number }) {
  const params = new URLSearchParams({ _format: "json", lang: locale });
  if (opts.q) params.set("q", opts.q);
  if (opts.status) params.set("status", opts.status);
  if (opts.applications) params.set("applications", opts.applications);
  if (opts.page) params.set("page", String(opts.page));
  return adminFetch<AdminTraineeList>(`/api/admin/trainees?${params}`);
}

/** One trainee with all registration details and applications. null = not found / unreachable. */
export async function getAdminTrainee(locale: string, uid: number) {
  const data = await adminFetch<{ trainee: AdminTraineeDetail }>(`/api/admin/trainees/${uid}?_format=json&lang=${locale}`);
  return data?.trainee ?? null;
}

/** The Drupal backend's public address, for links in the Admin Dashboard and the manual. */
export const drupalAdminUrl = () => (process.env.DRUPAL_PUBLIC_URL || process.env.DRUPAL_BASE_URL || "").replace(/\/+$/, "");

export type AdminSubmission = {
  sid: number;
  created: string;
  langcode: string;
  /** element key → value as saved in Drupal */
  data: Record<string, string>;
  /** element key → option label (select elements: sector, sponsorship…) */
  labels: Record<string, string>;
  /** Company Needs only */
  specializations?: { key: string; name: string; men: number; women: number }[];
};

export type AdminSubmissionList = {
  items: AdminSubmission[];
  total: number;
  page: number;
  pages: number;
  per_page: number;
  counts: Record<SubmissionWebform, number>;
};

/** Submissions of a webform, newest first, 20 per page; ?q= searches every field. null = Drupal could not be reached. */
export function getAdminSubmissions(locale: string, webform: SubmissionWebform, opts: { q?: string; page?: number }) {
  const params = new URLSearchParams({ _format: "json", lang: locale });
  if (opts.q) params.set("q", opts.q);
  if (opts.page) params.set("page", String(opts.page));
  return adminFetch<AdminSubmissionList>(`/api/admin/submissions/${webform}?${params}`);
}
