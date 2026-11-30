import type { NextRequest } from "next/server";
import { forwardApplicationRequest } from "@/lib/applicationsProxy";

/**
 * POST /api/applications  { program: "<program slug>", lang }
 * The signed-in trainee applies to a program (ewa_content_api: POST /api/applications).
 *   201 { application } · 400 { error: "invalid" } · 401 { error: "signed_out" }
 */
export async function POST(request: NextRequest) {
  const data = await request.json().catch(() => null);
  const program = typeof data?.program === "string" ? data.program : "";
  const lang = data?.lang === "ar" ? "ar" : "en";
  return forwardApplicationRequest(request, "/api/applications", { program, lang });
}
