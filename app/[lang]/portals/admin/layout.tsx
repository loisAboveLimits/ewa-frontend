import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "@/components/i18n/Link";
import PageBanner from "@/components/ui/PageBanner";
import { requireAdmin } from "@/lib/admin";
import { adminCopy } from "@/lib/adminCopy";
import { DASHBOARD_PATH } from "@/lib/authCookies";
import { getI18n } from "@/lib/i18n/server";

// private area: never indexed
export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getI18n();
  return { title: `${adminCopy[locale].title} | EWA`, robots: { index: false, follow: false } };
}

/**
 * Admin Dashboard (/portals/admin/*): administrators only. Signed-out visitors are sent to sign in
 * (proxy.ts + requireAdmin); signed-in trainees see a message instead of the pages.
 * Banner, then the page: breadcrumbs, section tabs and content (components/admin/AdminFrame.tsx).
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { locale } = await getI18n();
  const c = adminCopy[locale];
  const access = await requireAdmin(locale);

  return (
    <div className="w-full wrapper bg-white">
      <PageBanner image="/imgs/banners/banner-users.png" title={c.title} subtitle={c.subtitle} />

      <section className="relative pb-[5%]">
        <div className="spacer-20"></div>
        <div className="container mx-auto px-4">
          {access.user ? (
            <div className="flex min-w-0 flex-col">{children}</div>
          ) : access.reason === "forbidden" ? (
            <section role="status" aria-labelledby="forbidden-title" className="app-message is-rejected mt-10">
              <span aria-hidden className="app-message-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
              </span>
              <h2 id="forbidden-title">{c.forbiddenTitle}</h2>
              <p className="app-message-text">{c.forbiddenText}</p>
              <Link href={DASHBOARD_PATH} className="app-btn-orange app-btn-lg mt-7">{c.forbiddenCta}</Link>
            </section>
          ) : (
            <p role="status" className="mt-10 rounded-2xl bg-[#C8ECEA] px-6 py-5 text-lg text-[#14989A]">{c.unavailable}</p>
          )}
        </div>
        <div className="spacer-40"></div>
      </section>
    </div>
  );
}
