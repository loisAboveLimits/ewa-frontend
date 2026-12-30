"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import Link from "@/components/i18n/Link";
import { useI18n } from "@/components/i18n/I18nProvider";
import { pagePaths } from "@/lib/pages";
import type { Localized } from "@/lib/i18n/config";
import { CONSENT_EVENT, OPEN_SETTINGS_EVENT, readConsent, saveConsent } from "@/lib/cookieConsent";

const copy: Localized<{
  label: string;
  title: string;
  text: string;
  notice: string;
  accept: string;
  reject: string;
  settings: string;
  settingsTitle: string;
  save: string;
  back: string;
  alwaysOn: string;
  categories: { necessary: [string, string]; performance: [string, string]; functional: [string, string] };
}> = {
  en: {
    label: "Cookie consent",
    title: "We use cookies",
    text: "We use strictly necessary cookies to keep the website working and secure. With your permission, we would also use performance and functional cookies to improve the website and remember your choices.",
    notice: "Read our Cookie Notice",
    accept: "Accept all",
    reject: "Reject non-essential",
    settings: "Settings",
    settingsTitle: "Cookie settings",
    save: "Save my choices",
    back: "Back",
    alwaysOn: "Always on",
    categories: {
      necessary: ["Strictly necessary", "Needed for the website to work and stay secure."],
      performance: ["Performance", "Help us understand how visitors use the website, so we can improve it."],
      functional: ["Functional", "Remember choices you make, such as your language."],
    },
  },
  ar: {
    label: "الموافقة على ملفات تعريف الارتباط",
    title: "نستخدم ملفات تعريف الارتباط",
    text: "نستخدم ملفات تعريف الارتباط الضرورية لضمان عمل الموقع وحمايته، وبموافقتك نستخدم أيضًا ملفات الأداء والملفات الوظيفية لتحسين الموقع وحفظ اختياراتك.",
    notice: "اقرأ إشعار ملفات تعريف الارتباط",
    accept: "قبول الكل",
    reject: "رفض غير الضرورية",
    settings: "الإعدادات",
    settingsTitle: "إعدادات ملفات تعريف الارتباط",
    save: "حفظ اختياراتي",
    back: "رجوع",
    alwaysOn: "مفعّلة دائمًا",
    categories: {
      necessary: ["الضرورية", "لازمة لعمل الموقع وحمايته."],
      performance: ["ملفات الأداء", "تساعدنا على فهم كيفية استخدام الزوار للموقع لتحسينه."],
      functional: ["الملفات الوظيفية", "تحفظ اختياراتك، مثل لغة الموقع."],
    },
  },
};

/** re-read the cookie whenever a choice is saved */
const subscribe = (onChange: () => void) => {
  window.addEventListener(CONSENT_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_EVENT, onChange);
};
const chosenOnClient = () => readConsent() !== null;
const chosenOnServer = () => true; // nothing on the server render; the banner appears after hydration

/**
 * Cookie banner (PDPL — Cybersecurity content B1): slides up at the bottom of every page until the
 * visitor chooses. "Accept all", "Reject non-essential" and "Settings" are the same size; Settings
 * lets them choose per category (strictly necessary cookies are always on). The choice is kept for
 * 12 months in the cookie "ewa_cookie_consent" (lib/cookieConsent.ts). Opening the settings again:
 * window.dispatchEvent(new Event("ewa:open-cookie-settings")). Styles: .ck-* in app/custom.css.
 */
export default function CookieBanner() {
  const { locale } = useI18n();
  const c = copy[locale];
  const chosen = useSyncExternalStore(subscribe, chosenOnClient, chosenOnServer);
  const [reopened, setReopened] = useState(false);
  const [view, setView] = useState<"main" | "settings">("main");
  const [prefs, setPrefs] = useState({ performance: false, functional: false });
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const textId = useId();

  // "Cookie settings" links elsewhere can open the settings again
  useEffect(() => {
    const open = () => {
      const saved = readConsent();
      setPrefs({ performance: !!saved?.performance, functional: !!saved?.functional });
      setView("settings");
      setReopened(true);
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
  }, []);

  // move focus to the heading when switching views (keyboard / screen-reader users)
  useEffect(() => {
    if (reopened || view === "settings") titleRef.current?.focus();
  }, [view, reopened]);

  if (chosen && !reopened) return null;

  const choose = (choice: { performance: boolean; functional: boolean }) => {
    saveConsent(choice);
    setReopened(false);
    setView("main");
  };

  return (
    <section role="region" aria-labelledby={titleId} aria-describedby={textId} className="ck-banner" data-view={view}>
      <div className="ck-card">
        {view === "main" ? (
          <>
            <div className="ck-body">
              <h2 id={titleId} ref={titleRef} tabIndex={-1} className="ck-title">{c.title}</h2>
              <p id={textId} className="ck-text">
                {c.text}{" "}
                <Link href={pagePaths.cookies} className="ck-link">{c.notice}</Link>
              </p>
            </div>
            <div className="ck-actions">
              <button type="button" className="ck-btn ck-btn--solid" onClick={() => choose({ performance: true, functional: true })}>
                {c.accept}
              </button>
              <button type="button" className="ck-btn ck-btn--solid" onClick={() => choose({ performance: false, functional: false })}>
                {c.reject}
              </button>
              <button type="button" className="ck-btn ck-btn--outline" onClick={() => setView("settings")}>
                {c.settings}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="ck-body">
              <h2 id={titleId} ref={titleRef} tabIndex={-1} className="ck-title">{c.settingsTitle}</h2>
              <p id={textId} className="ck-text">
                <Link href={pagePaths.cookies} className="ck-link">{c.notice}</Link>
              </p>
              <ul className="ck-options">
                <li className="ck-option">
                  <div>
                    <p className="ck-option-name">{c.categories.necessary[0]}</p>
                    <p className="ck-option-text">{c.categories.necessary[1]}</p>
                  </div>
                  <span className="ck-always">{c.alwaysOn}</span>
                </li>
                {(["performance", "functional"] as const).map((key) => (
                  <li key={key} className="ck-option">
                    <label htmlFor={`ck-${key}`}>
                      <span className="ck-option-name">{c.categories[key][0]}</span>
                      <span className="ck-option-text">{c.categories[key][1]}</span>
                    </label>
                    <input
                      id={`ck-${key}`}
                      type="checkbox"
                      role="switch"
                      className="ck-switch"
                      checked={prefs[key]}
                      onChange={(e) => setPrefs((p) => ({ ...p, [key]: e.target.checked }))}
                    />
                  </li>
                ))}
              </ul>
            </div>
            <div className="ck-actions">
              <button type="button" className="ck-btn ck-btn--solid" onClick={() => choose(prefs)}>
                {c.save}
              </button>
              <button type="button" className="ck-btn ck-btn--solid" onClick={() => choose({ performance: true, functional: true })}>
                {c.accept}
              </button>
              <button
                type="button"
                className="ck-btn ck-btn--outline"
                onClick={() => (reopened && chosen ? setReopened(false) : setView("main"))}
              >
                {c.back}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
