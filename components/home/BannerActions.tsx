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
      <Link href={pagePaths.programs} className="hero-pill">
        {c.explore}
      </Link>
      <Link href={pagePaths.registration} className="hero-pill">
        {c.apply}
      </Link>
      <Link href={pagePaths.sponsors} className="hero-pill">
        {c.sponsor}
      </Link>
    </nav>
  );
}
