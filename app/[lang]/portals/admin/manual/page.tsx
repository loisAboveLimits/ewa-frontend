import ManualView from "@/components/admin/ManualView";
import { requireAdmin } from "@/lib/admin";
import { ADMIN_PATH } from "@/lib/authCookies";
import { getI18n } from "@/lib/i18n/server";

/** Backend manual (/portals/admin/manual): how to use the EWA Drupal backend (components/admin/ManualView.tsx). */
export default async function AdminManual() {
  const { locale } = await getI18n();
  const access = await requireAdmin(locale, `${ADMIN_PATH}/manual`);
  if (!access.user) return null; // the layout shows the message
  return <ManualView locale={locale} />;
}