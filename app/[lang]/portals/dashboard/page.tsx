import type { Metadata } from "next";
import Link from "@/components/i18n/Link";
import { isDashboardLocked, requireTrainee } from "@/lib/auth";
import { getI18n, pageMetadata } from "@/lib/i18n/server";
import type { Localized } from "@/lib/i18n/config";
import { pagePaths } from "@/lib/pages";

// personal page: never indexed
export async function generateMetadata(): Promise<Metadata> {
  return { ...(await pageMetadata("dashboard")), robots: { index: false, follow: false } };
}

const copy: Localized<{
  /** application status (Drupal "Status", set by administrators) */
  reviewTitle: string;
  reviewText: string;
  rejectedTitle: string;
  rejectedText: string;
  contactSupport: string;
}> = {
  en: {
    reviewTitle: "Your application is under review",
    reviewText: "Thank you for completing your registration. Our team is reviewing your application — you'll be able to use your dashboard as soon as it's approved.",
    rejectedTitle: "Your application was not accepted",
    rejectedText: "Unfortunately your application wasn't accepted. If you have any questions, please contact our support team.",
    contactSupport: "Contact Support",
  },
  ar: {
    reviewTitle: "طلبك قيد المراجعة",
    reviewText: "شكرًا لإكمال تسجيلك. يراجع فريقنا طلبك، وستتمكن من استخدام لوحة التحكم فور قبوله.",
    rejectedTitle: "لم يتم قبول طلبك",
    rejectedText: "نأسف، لم يتم قبول طلبك. إذا كانت لديك أي استفسارات، يرجى التواصل مع فريق الدعم.",
    contactSupport: "تواصل مع الدعم",
  },
};

/** Trainee Dashboard home (/portals/dashboard). Banner, breadcrumbs and the trainee menu: layout.tsx. */
export default async function TraineeDashboard() {
  const { locale } = await getI18n();
  const user = await requireTrainee(locale);
  if (!user) return null; // Drupal unreachable — the layout shows the notice

  const c = copy[locale];
  // until an administrator approves the application: status card, and the links stay locked
  const locked = isDashboardLocked(user);
  const rejected = locked && user.application_status === "rejected";

  return (
    <div className="flex flex-col gap-12 md:gap-14">

      {/* application status (Drupal "Status" on the account, set by administrators) */}
      {locked && (
        <section
          role="status"
          aria-labelledby="status-title"
          className={`rounded-[1.5rem] border-2 p-6 md:p-8 ${rejected ? "border-[#EE7A52] bg-[#FDEDE6]" : "border-[#14989A] bg-[#E7F5F4]"}`}
        >
          <div className="flex items-start gap-4">
            <span aria-hidden className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${rejected ? "bg-[#EE7A52]" : "bg-[#14989A]"}`}>
              {rejected ? (
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 7v6M12 16.5v.5" /><circle cx="12" cy="12" r="9.5" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9.5" /><path d="M12 7v5l3 2" /></svg>
              )}
            </span>
            <div className="min-w-0">
              <h2 id="status-title" className={`text-xl md:text-2xl font-bold leading-snug ${rejected ? "text-[#C9532C]" : "text-[#14989A]"}`}>
                {rejected ? c.rejectedTitle : c.reviewTitle}
              </h2>
              <p className={`mt-2 text-base md:text-lg leading-relaxed ${rejected ? "text-[#8A3A1F]" : "text-[#14989A]"}`}>
                {rejected ? c.rejectedText : c.reviewText}
              </p>
              {rejected && (
                <Link
                  href={pagePaths.contact}
                  className="mt-5 inline-flex items-center justify-center rounded-full bg-[#EE7A52] px-7 py-3 text-base md:text-lg font-bold text-white transition-colors hover:bg-[#E5683D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE7A52] focus-visible:ring-offset-2"
                >
                  {c.contactSupport}
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* approved trainees: the new dashboard layout goes here */}

    </div>
  );
}
