import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import RegistrationForm from "@/components/registration/RegistrationForm";
import PageBanner from "@/components/ui/PageBanner";
import { requireTrainee } from "@/lib/auth";
import { COMPLETE_PATH, DASHBOARD_PATH } from "@/lib/authCookies";
import { localizeHref, type Localized } from "@/lib/i18n/config";
import { getI18n, pageMetadata } from "@/lib/i18n/server";
import type { RegistrationData } from "@/lib/registration";

export async function generateMetadata(): Promise<Metadata> {
  return { ...(await pageMetadata("completeRegistration")), robots: { index: false, follow: false } };
}

const unavailable: Localized<string> = {
  en: "Your details can't be loaded right now. Please try again in a few minutes.",
  ar: "تعذّر تحميل بياناتك حاليًا. يرجى المحاولة بعد دقائق.",
};

/**
 * Complete your Registration (/portals/complete-registration) — signed-in trainees whose
 * registration isn't complete yet: after "Create your Account" and logging in, the dashboard
 * sends them here (portals/dashboard/layout.tsx) until the multi-step form is done.
 * What they already gave (mobile, any earlier details) is filled in. Administrators, and
 * trainees who are done, go straight to the dashboard.
 */
export default async function CompleteRegistration() {
  const { locale, t } = await getI18n();
  const user = await requireTrainee(locale, COMPLETE_PATH);
  if (user && (user.is_admin || user.registration_complete !== false)) redirect(localizeHref(DASHBOARD_PATH, locale));

  const p = user?.profile ?? {};
  const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
  const initial: Partial<RegistrationData> = {
    nationalId: str(p.nationalId),
    firstName: str(p.firstName),
    fatherName: str(p.fatherName),
    grandfatherName: str(p.grandfatherName),
    lastName: str(p.lastName),
    gender: str(p.gender),
    dob: str(p.dob),
    height: str(p.height),
    weight: str(p.weight),
    mobile: str(p.mobile),
    altMobile: str(p.altMobile),
    relation: str(p.relation),
    qualification: str(p.qualification),
    major: str(p.major),
    graduationYear: str(p.graduationYear),
    englishLevel: str(p.englishLevel),
    stepGrade: str(p.stepGrade),
    gpa: str(p.gpa),
    university: str(p.university),
    // the yes/no questions (employed, social insurance, Qiwa, commercial registration, HRDF) are
    // left empty on purpose: until the registration is completed Drupal only holds its default
    // ("No"), which would show instead of the question
    referral: str(p.referral),
    email: user?.mail ?? "",
  };

  return (
    <div className="w-full wrapper bg-white">

      {/*<!--banner-->*/}
      <PageBanner image="/imgs/banners/banner-programs.png" title={t.pages.completeRegistration.title} subtitle={t.pages.completeRegistration.desc} />

      {/*<!--breadcrumbs-->*/}
      <section className="breadcrumps">
        <div className="spacer-20"></div>
        <div className="container mx-auto h-full px-4">
          <Breadcrumbs />
        </div>
        <div className="spacer-20"></div>
      </section>

      {/*<!--the multi-step registration-->*/}
      <section id="content-body">
        <div className="spacer-40"></div>
        <div className="container mx-auto px-4">
          {user ? (
            <RegistrationForm mode="complete" initial={initial} dashboardHref={DASHBOARD_PATH} />
          ) : (
            <p role="status" className="rounded-2xl bg-[#C8ECEA] px-6 py-5 text-lg text-[#0D7779]">{unavailable[locale]}</p>
          )}
        </div>
        <div className="spacer-80"></div>
      </section>

    </div>
  );
}
