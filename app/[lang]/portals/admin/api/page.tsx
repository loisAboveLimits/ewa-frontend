import ApiView from "@/components/admin/ApiView";
import { requireAdmin } from "@/lib/admin";
import { ADMIN_PATH } from "@/lib/authCookies";
import { getI18n } from "@/lib/i18n/server";

/** API reference (/portals/admin/api): every API built for the site (components/admin/ApiView.tsx). */
export default async function AdminApis() {
  const { locale } = await getI18n();
  const access = await requireAdmin(locale, `${ADMIN_PATH}/api`);
  if (!access.user) return null; // the layout shows the message
  return <ApiView locale={locale} />;
}