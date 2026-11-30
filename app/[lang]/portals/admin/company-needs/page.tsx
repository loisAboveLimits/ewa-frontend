import SubmissionsView from "@/components/admin/SubmissionsView";
import { getAdminSubmissions, requireAdmin } from "@/lib/admin";
import { SUBMISSION_WEBFORMS } from "@/lib/adminSubmissionsCopy";
import { ADMIN_PATH } from "@/lib/authCookies";
import { getI18n } from "@/lib/i18n/server";

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

/** Admin Dashboard → Company needs (/portals/admin/company-needs): requests from the Company Needs form; ?q= search, ?page=. */
export default async function AdminCompanyNeeds({ searchParams }: { searchParams: Search }) {
  const { locale } = await getI18n();
  const access = await requireAdmin(locale, `${ADMIN_PATH}/company-needs`);
  if (!access.user) return null; // the layout shows the message

  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100);
  const page = Math.max(0, parseInt(one(sp.page), 10) || 0);
  const data = await getAdminSubmissions(locale, SUBMISSION_WEBFORMS.companyNeeds, { q, page });
  return <SubmissionsView webform={SUBMISSION_WEBFORMS.companyNeeds} data={data} q={q} locale={locale} />;
}
