import { NextResponse, type NextRequest } from "next/server";
import { forwardApplicationRequest } from "@/lib/applicationsProxy";

/**
 * POST /api/admin/trainees/{uid}/status  { status: "under_review" | "accepted" | "rejected" }
 * Admin Dashboard: sets a trainee's account Status (ewa_content_api, administrators only).
 *   200 { trainee } · 400 · 403 { error: "forbidden" } · 404 · 401 { error: "signed_out" }
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ uid: string }> }) {
  const { uid } = await params;
  if (!/^\d+$/.test(uid)) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const data = await request.json().catch(() => null);
  return forwardApplicationRequest(request, `/api/admin/trainees/${uid}/status`, {
    status: typeof data?.status === "string" ? data.status : "",
    lang: data?.lang === "ar" ? "ar" : "en",
  });
}