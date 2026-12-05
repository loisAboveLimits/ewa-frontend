import type { ReactNode } from "react";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageBanner from "@/components/ui/PageBanner";
import { redirect } from "next/navigation";
import { requireTrainee } from "@/lib/auth";
import { COMPLETE_PATH } from "@/lib/authCookies";
import { fmt, localizeHref } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import type { Localized } from "@/lib/i18n/config";

const banner: Localized<{ title: string; welcome: string }> = {
  en: { title: "Your Dashboard", welcome: "Welcome back, {name}" },
  ar: { title: "لوحة التحكم", welcome: "مرحبًا بعودتك، {name}" },
};

const unavailable: Localized<string> = {
  en: "Your dashboard can't be loaded right now. Please try again in a few minutes.",
  ar: "تعذّر تحميل لوحتك حاليًا. يرجى المحاولة مرة أخرى بعد دقائق.",
};

/**
 * Trainee area (/portals/dashboard/*), signed-in only: proxy.ts sends visitors without a sign-in
 * cookie to /login, and the session is checked with Drupal here (ended → sign in again).
 * Banner ("Your Dashboard / Welcome back, <first name>"), breadcrumbs, then the page content
 * at full container width (the dashboard home has its own two columns).
 */
export default async function TraineeLayout({ children }: { children: ReactNode }) {
  const { locale, t } = await getI18n();
  const user = await requireTrainee(locale);
  // the registration must be completed first (the multi-step form); administrators skip this
  if (user && user.registration_complete === false && !user.is_admin) redirect(localizeHref(COMPLETE_PATH, locale));

  return (
    <div className="w-full wrapper bg-white">

      {/*<!--banner-->*/}
      <PageBanner
        image="/imgs/banners/banner-users.png"
        title={banner[locale].title}
        subtitle={user ? fmt(banner[locale].welcome, { name: user.profile?.firstName || "" }).replace(/[,،]\s*$/, "") : t.pages.dashboard.desc}
      />

      {/*<!--breadcrumbs-->*/}
      <section className="breadcrumps">
        <div className="spacer-20"></div>
        <div className="container mx-auto h-full px-4">
          <Breadcrumbs skip={["/portals"]} />
        </div>
        <div className="spacer-20"></div>
      </section>

      {/*<!--trainee menu + page-->*/}
      <section id="profile" className="relative pb-[5%]">
        <div className="spacer-40"></div>

        <div className="container mx-auto px-4">
          {user ? (
            <div className="flex min-w-0 flex-col">{children}</div>
          ) : (
            <p role="status" className="rounded-2xl bg-[#C8ECEA] px-6 py-5 text-lg text-[#0D7779]">
              {unavailable[locale]}
            </p>
          )}
        </div>

        <div className="spacer-40"></div>
      </section>
    </div>
  );
}
