import { NextResponse, type NextRequest } from "next/server";
import { forwardApplicationRequest } from "@/lib/applicationsProxy";

/**
 * POST /api/applications/{id}/confirm  { lang }
 * The signed-in trainee confirms the seat of an accepted application
 * (ewa_content_api: POST /api/applications/{id}/confirm).
 *   200 { application } · 404 · 409 { error: "not_accepted" } · 401 { error: "signed_out" }
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const data = await request.json().catch(() => null);
  return forwardApplicationRequest(request, `/api/applications/${id}/confirm`, { lang: data?.lang === "ar" ? "ar" : "en" });
}
