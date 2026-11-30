import TraineesView from "@/components/admin/TraineesView";
import { getAdminTrainees, requireAdmin } from "@/lib/admin";
import { ADMIN_STATUSES } from "@/lib/adminCopy";
import { getI18n } from "@/lib/i18n/server";

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

/**
 * Admin Dashboard home (/portals/admin): every trainee with their account Status and applied
 * courses; ?q= search, ?status= filter, ?applications=under_review, ?page= (components/admin/TraineesView.tsx).
 */
export default async function AdminTrainees({ searchParams }: { searchParams: Search }) {
  const { locale } = await getI18n();
  const access = await requireAdmin(locale);
  if (!access.user) return null; // the layout shows the message

  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100);
  const status = ADMIN_STATUSES.includes(one(sp.status) as never) ? one(sp.status) : "";
  const applications = one(sp.applications) === "under_review" ? "under_review" : "";
  const page = Math.max(0, parseInt(one(sp.page), 10) || 0);
  const data = await getAdminTrainees(locale, { q, status, applications, page });
  return <TraineesView data={data} q={q} status={status} applications={applications} locale={locale} />;
}