import Link from "@/components/i18n/Link";
import Image from "next/image";
import { getI18n } from "@/lib/i18n/server";
import type { Localized } from "@/lib/i18n/config";
import { assetBg } from "@/lib/assets";
import { workingHours } from "@/lib/workingHours";
import { getNavMenu, MENUS, type NavItem } from "@/lib/menus";

import DrupalSection from "@/components/drupal/DrupalSection";

/*
 * Footer link columns come from the Drupal menu "frontend-footer":
 *   top-level items = column headings, their child items = the links.
 * The list below is only the fallback used when Drupal can't be reached or the menu is empty.
 * Link targets per footer item — "#" = page not built yet.
 */
const hrefs = {
  // same links as the main menu's About EWA dropdown
  about: {
    aboutUs: "/about#about",
    vision: "/about#values",
    chairman: "/about#chairman",
    board: "/about#directors",
    management: "/about#management",
    partners: "/sponsors",
  },
  // same links as the main menu's Why EWA dropdown
  why: {
    whyEwa: "/why#about",
    accreditation: "/why#accreditation",
    glance: "/why#glance",
    campus: "/why#campus",
  },
  // same links as the main menu's Programs dropdown (Programs page filtered by type)
  programs: {
    diploma: "/programs?type=9",
    short: "/programs?type=11",
    summer: "/programs?type=10",
    qualification: "/programs?type=17",
  },
  support: {
    rules: "/rules-regulations",
    // Privacy Policy: hidden from the footer (the page /privacy is still online); Cookie Notice in its place
    cookies: "/cookie-notice",
    // Terms & Conditions: hidden from the footer (the page /terms-conditions is still online)
    accessibility: "/accessibility",
    faq: "/faq",
    contact: "/contact",
  },
} as const;

type ColumnKey = keyof typeof hrefs;

/** Built-in columns (fallback) in the same shape as the Drupal menu. */
function fallbackColumns(f: Awaited<ReturnType<typeof getI18n>>["t"]["footer"]): NavItem[] {
  return (Object.keys(hrefs) as ColumnKey[]).map((col) => {
    const links = hrefs[col] as Record<string, string>;
    const labels = f.columns[col].links as Record<string, string>;
    return {
      key: col,
      label: f.columns[col].title,
      href: "#",
      children: Object.keys(links).map((key) => ({ key: `${col}-${key}`, label: labels[key], href: links[key], children: [] })),
    };
  });
}

/** App Store / Play Store buttons in the footer: hidden for now — set to true to show them again. */
const SHOW_APP_BUTTONS = false;

/** The EWA app's store pages — replace "#" with the real links when the app is published. */
const APP_LINKS = {
  appStore: "#",
  playStore: "#",
};
/** Store links open in a new tab; the "#" placeholders don't. */
const newTab = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {});

// working hours text: lib/workingHours.ts (shared with the Contact page)
const hoursCopy = workingHours;

const appCopy: Localized<{ label: string; appStoreTop: string; playStoreTop: string }> = {
  en: { label: "Download the EWA app", appStoreTop: "Download on the", playStoreTop: "Get it on" },
  ar: { label: "حمّل تطبيق الأكاديمية", appStoreTop: "حمّله من", playStoreTop: "احصل عليه من" },
};

export default async function Footer() {
  const { locale, t } = await getI18n();
  const f = t.footer;
  const apps = appCopy[locale];
  const hours = hoursCopy[locale];
  const year = String(new Date().getFullYear());
  // copyright line from Drupal: the year after "©" (or a {year} placeholder) is always the current year
  const currentYear = (html: string) =>
    html
      .replace(/(©|&copy;|&#169;)((?:\s|&nbsp;|<!--[\s\S]*?-->)*)\d{4}/gi, (_m, sign: string, between: string) => `${sign}${between}${year}`)
      .replace(/\{year\}/gi, year);
  const drupalColumns = await getNavMenu(MENUS.footer, locale);
  const columns = drupalColumns.length ? drupalColumns : fallbackColumns(f);

  return (
    <footer
      className="text-white bg-bottom-right bg-no-repeat"
      style={{ backgroundImage: assetBg("footer-bg.png", locale) }}
    >
      <div className="spacer-40"></div>

      <div className="container mx-auto px-6 lg:px-4">
        {/* brand block about a third wide, the 4 link columns share the rest (Figma) */}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,34%)_minmax(0,1fr)] lg:gap-6">

          {/* Brand + contact */}
          <div className="lg:p-8">
            <Image src="/imgs/logos/logo.svg" alt="EWA" width={300} height={120} className="footer-logo h-auto" />

            <div className="spacer-20"></div>

            <DrupalSection 
              nid={77} 
              id="footer-contact" 
              showSubTitle={false} 
              showTitle={false}
              fallback={
                <div className="contact">
                  <ul className="list-none">
                    <li>
                      <a className="flex items-center icons-contact hover:text-gray-300" href="tel:+966124222322">
                        <Image src="/imgs/icons/phone.svg" alt="" width={30} height={30} />
                        <span className="ltr-text">{f.phone}</span>
                      </a>
                    </li>
                    <li>
                      <a className="flex items-center icons-contact hover:text-gray-300" href={`mailto:${f.email}`}>
                        <Image src="/imgs/icons/mail.svg" alt="" width={30} height={30} />
                        <span className="ltr-text">{f.email}</span>
                      </a>
                    </li>
                    <li>
                      <a
                        className="flex items-center icons-contact hover:text-gray-300"
                        href="https://maps.google.com/?q=Energy%20and%20Water%20Academy%20Rabigh"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Image src="/imgs/icons/droppin.svg" alt="" width={30} height={30} />
                        <span>{f.address}</span>
                      </a>
                    </li>
                  </ul>
                </div>
              }

             />

            {/* working hours (with the contact lines; text in hoursCopy above) */}
            <div className="footer-hours">
              <p className="footer-hours-title">{hours.title}</p>
              <ul className="list-none">
                <li>
                  <span className="footer-hours-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
                  </span>
                  <span>{hours.time}</span>
                </li>
                <li>
                  <span className="footer-hours-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M8 3.5v4M16 3.5v4M4 10h16" /></svg>
                  </span>
                  <span>{hours.days}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Link columns: 2 per row on phones, 4 from tablets up */}
          <div className="flex flex-col gap-8 lg:py-8">
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
            {columns.map((col) => (
              <div key={col.key} className="footer-column">
                <h3 className="mb-3 text-[18px]! xl:text-[20px]! font-semibold leading-tight! xl:whitespace-nowrap">
                  {/* a heading that points somewhere real becomes a link */}
                  {col.href && col.href !== "#" && col.children.length === 0 ? (
                    <FooterLink item={col} />
                  ) : (
                    col.label
                  )}
                </h3>
                {col.children.length > 0 && (
                  <ul className="space-y-0.5">
                    {col.children.map((link) => (
                      <li key={link.key}>
                        <FooterLink item={link} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
          {/* social icons + app store buttons: one row under the link columns, at the far edge */}
          <div className="footer-follow">
            <DrupalSection 
              nid={78} 
              id="footer-social-media" 
              showSubTitle={false} 
              showTitle={false}
              fallback={
                <div className="flex flex-nowrap social-media" aria-label={f.social}>
                  <a className="hover:text-gray-300" href="#" aria-label="X"><i className="fa-brands fa-x-twitter"></i></a>
                  <a className="hover:text-gray-300" href="#" aria-label="Instagram"><i className="fa-brands fa-instagram"></i></a>
                  <a className="hover:text-gray-300" href="#" aria-label="LinkedIn"><i className="fa-brands fa-square-linkedin"></i></a>
                </div>
              }

             />

            {/* Mobile app store buttons (set the links in APP_LINKS above; hidden while
                SHOW_APP_BUTTONS is false) */}
            {SHOW_APP_BUTTONS && (<>
            {/* colours for the Play icon (used by .fa-google-play in app/custom.css) */}
            <svg width="0" height="0" aria-hidden="true" className="absolute">
              <defs>
                <linearGradient id="footer-play-colors" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#00A0FF" />
                  <stop offset="40%" stopColor="#00D864" />
                  <stop offset="70%" stopColor="#FFCE00" />
                  <stop offset="100%" stopColor="#FF3A44" />
                </linearGradient>
              </defs>
            </svg>
            <div className="footer-apps" aria-label={apps.label}>
              <a className="footer-app" href={APP_LINKS.appStore} {...newTab(APP_LINKS.appStore)}>
                <i className="fa-brands fa-apple" aria-hidden="true"></i>
                <span><small>{apps.appStoreTop}</small><strong>App Store</strong></span>
              </a>
              <a className="footer-app" href={APP_LINKS.playStore} {...newTab(APP_LINKS.playStore)}>
                <i className="fa-brands fa-google-play" aria-hidden="true"></i>
                <span><small>{apps.playStoreTop}</small><strong>Play Store</strong></span>
              </a>
            </div>
            </>)}
          </div>
          </div>

        </div>

          <DrupalSection 
            nid={79} 
            id="footer-copyright" 
            transform={currentYear}
            showSubTitle={false} 
            showTitle={false}
            fallback={
              <p className="mt-10 border-t border-white/25 pt-6 text-center text-sm! text-white/85">
                © {new Date().getFullYear()} {t.meta.siteName}. {f.rights}
              </p>
            }

           />        

      </div>

      <div className="spacer-40"></div>
    </footer>
  );
}

function FooterLink({ item }: { item: NavItem }) {
  return (
    <Link
      href={item.href}
      className="transition hover:text-gray-300"
      {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {item.label}
    </Link>
  );
}
