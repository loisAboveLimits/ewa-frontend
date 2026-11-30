// Server-side only (reads the httpOnly session cookie).
import { cookies } from "next/headers";
import type { ApplicationStatus } from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/authCookies";

/** One application to a program (Drupal content type "Application", module ewa_trainee_fields). */
export type Application = {
  id: number;
  /** set by administrators in Drupal */
  status: ApplicationStatus;
  /** ISO date-time the application was sent */
  submitted: string;
  /** accepted applications: the trainee confirmed the seat from the dashboard */
  seat_confirmed: boolean;
  /** optional deadline for confirming the seat (YYYY-MM-DD) */
  confirm_by: string | null;
  program: {
    nid: number;
    title: string;
    slug: string;
    type: string;
    duration: string;
    intake: string;
    campus: string;
  } | null;
};

/**
 * The signed-in trainee's applications, newest first (ewa_content_api: GET /api/applications).
 * null = Drupal could not be reached.
 */
export async function getApplications(locale: string): Promise<Application[] | null> {
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  const base = process.env.DRUPAL_BASE_URL;
  if (!session || !base) return null;
  try {
    const res = await fetch(`${base}/api/applications?_format=json&lang=${locale}`, {
      headers: { Cookie: session, Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data?.applications) ? data.applications : [];
  } catch (error) {
    console.error("Drupal applications request failed", error);
    return null;
  }
}
