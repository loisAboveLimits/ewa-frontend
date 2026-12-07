import Link from "@/components/i18n/Link";
import type { Locale, Localized } from "@/lib/i18n/config";
import { pagePaths } from "@/lib/pages";

const copy: Localized<{ explore: string; apply: string; sponsor: string; label: string }> = {
  en: { explore: "Explore Programs", apply: "Apply Now", sponsor: "Become a Sponsor", label: "Get started" },
  ar: { explore: "استكشف البرامج", apply: "قدّم الآن", sponsor: "كن راعيًا", label: "ابدأ الآن" },
};

/**
 * Glass "pill" buttons under the home banner title (see PageBanner `actions`), the same light
 * glass as the menu bar: frosted, thin white edge, soft rim light. Styles: .hero-pill in
 * app/custom.css.
 */
export default function BannerActions({ locale }: { locale: Locale }) {
  const c = copy[locale];
  return (
    <nav aria-label={c.label} className="hero-actions">
      {/* order and colours as in the design: Apply (orange) · Explore (arrow) · Sponsor (handshake) */}
      <Link href={pagePaths.registration} className="hero-pill hero-pill--apply">
        {c.apply}
      </Link>
      <Link href={pagePaths.programs} className="hero-pill">
        {c.explore}
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100">
          <path d="m9 6 6 6-6 6" />
        </svg>
      </Link>
      <Link href={pagePaths.sponsors} className="hero-pill">
        {c.sponsor}
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m11 17 2 2a1 1 0 1 0 3-3" />
          <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
          <path d="m21 3 1 11h-2" />
          <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
          <path d="M3 4h8" />
        </svg>
      </Link>
    </nav>
  );
}
