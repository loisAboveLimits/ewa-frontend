"use client";

import Link from "@/components/i18n/Link";
import { useLocalePathname } from "@/components/i18n/navigation";
import { useI18n } from "@/components/i18n/I18nProvider";
import { adminCopy } from "@/lib/adminCopy";
import { submissionsCopy } from "@/lib/adminSubmissionsCopy";
import { ADMIN_PATH } from "@/lib/authCookies";

/** Admin Dashboard sections + a link to the Drupal admin (new tab). */
export default function AdminTabs({ drupalUrl }: { drupalUrl: string }) {
  const pathname = useLocalePathname();
  const { locale } = useI18n();
  const c = adminCopy[locale];
  const s = submissionsCopy[locale];
  const tabs = [
    { href: ADMIN_PATH, label: c.tabs.trainees, active: pathname === ADMIN_PATH || pathname.startsWith(`${ADMIN_PATH}/trainees`) },
    { href: `${ADMIN_PATH}/company-needs`, label: s.tabs.companyNeeds, active: pathname.startsWith(`${ADMIN_PATH}/company-needs`) },
    { href: `${ADMIN_PATH}/messages`, label: s.tabs.messages, active: pathname.startsWith(`${ADMIN_PATH}/messages`) },
    { href: `${ADMIN_PATH}/manual`, label: c.tabs.manual, active: pathname.startsWith(`${ADMIN_PATH}/manual`) },
    { href: `${ADMIN_PATH}/api`, label: c.tabs.apis, active: pathname.startsWith(`${ADMIN_PATH}/api`) },
  ];

  return (
    <nav aria-label={c.title} className="adm-tabs">
      <ul>
        {tabs.map((tab) => (
          <li key={tab.href}>
            <Link href={tab.href} aria-current={tab.active ? "page" : undefined} className={tab.active ? "is-active" : ""}>
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
      <div className="adm-tabs-end">
        {drupalUrl && (
          <a href={`${drupalUrl}/admin/content`} target="_blank" rel="noopener noreferrer" className="adm-tab-external">
            {c.tabs.drupal}
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
          </a>
        )}
        <form action="/api/auth/logout" method="post">
          <input type="hidden" name="lang" value={locale} />
          <button type="submit" className="adm-tab-logout">{locale === "ar" ? "تسجيل الخروج" : "Log out"}</button>
        </form>
      </div>
    </nav>
  );
}
