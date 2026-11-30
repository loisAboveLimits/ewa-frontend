import type { Metadata } from "next";
import DashboardHome from "@/components/trainee/DashboardHome";
import { getApplications } from "@/lib/applications";
import { requireTrainee } from "@/lib/auth";
import { getI18n, pageMetadata } from "@/lib/i18n/server";

// personal page: never indexed
export async function generateMetadata(): Promise<Metadata> {
  return { ...(await pageMetadata("dashboard")), robots: { index: false, follow: false } };
}

/**
 * Trainee Dashboard home (/portals/dashboard): the trainee's applications, each with the Status
 * an administrator set in Drupal, and their account (components/trainee/DashboardHome.tsx).
 * Banner and breadcrumbs: layout.tsx.
 */
export default async function TraineeDashboard() {
  const { locale } = await getI18n();
  const user = await requireTrainee(locale);
  if (!user) return null; // Drupal unreachable — the layout shows the notice

  return <DashboardHome user={user} apps={await getApplications(locale)} locale={locale} />;
}
