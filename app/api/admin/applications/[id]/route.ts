import { NextResponse, type NextRequest } from "next/server";
import { forwardApplicationRequest } from "@/lib/applicationsProxy";

/**
 * POST /api/admin/applications/{id}  { status?, confirm_by?: "YYYY-MM-DD" | "" }
 * Admin Dashboard: changes an application's Status and/or its "Confirm seat by" date
 * (ewa_content_api, administrators only).
 *   200 { application } · 400 · 403 { error: "forbidden" } · 404 · 401 { error: "signed_out" }
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const data = await request.json().catch(() => null);
  const body: Record<string, unknown> = { lang: data?.lang === "ar" ? "ar" : "en" };
  if (typeof data?.status === "string") body.status = data.status;
  if (typeof data?.confirm_by === "string") body.confirm_by = data.confirm_by;
  return forwardApplicationRequest(request, `/api/admin/applications/${id}`, body);
}