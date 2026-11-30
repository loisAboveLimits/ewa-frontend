import { notFound } from "next/navigation";
import TraineeDetailView from "@/components/admin/TraineeDetailView";
import { getAdminTrainee, requireAdmin } from "@/lib/admin";
import { getI18n } from "@/lib/i18n/server";

/**
 * One trainee (/portals/admin/trainees/{uid}): contact details, account Status, applied courses
 * with their own Status, and the registration details (components/admin/TraineeDetailView.tsx).
 */
export default async function AdminTrainee({ params }: { params: Promise<{ uid: string }> }) {
  const { locale, t } = await getI18n();
  const access = await requireAdmin(locale);
  if (!access.user) return null; // the layout shows the message

  const { uid } = await params;
  if (!/^\d+$/.test(uid)) notFound();
  const trainee = await getAdminTrainee(locale, Number(uid));
  return <TraineeDetailView trainee={trainee} uid={uid} locale={locale} r={t.registration} />;
}