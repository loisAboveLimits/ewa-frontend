import Link from "@/components/i18n/Link";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageBanner from "@/components/ui/PageBanner";
import SectionTitle from "@/components/ui/SectionTitle";
import FaqAccordion from "@/components/faq/FaqAccordion";
import { getI18n, pageMetadata } from "@/lib/i18n/server";
import { getFaq } from "@/lib/faq";
import { getDrupalFaq } from "@/lib/faqApi";
import { assetBg } from "@/lib/assets";
import { pagePaths } from "@/lib/pages";

export const generateMetadata = () => pageMetadata("faq");

/**
 * Questions and answers: from Drupal (content type "FAQ", GET /api/faq/{lang}), else the built-in
 * ones in lib/faq.ts. Page texts (title, intro, "Still have questions?") stay in lib/faq.ts.
 * Frequently Asked Questions — content in lib/faq.ts (English + Arabic).
 * Layout: banner, breadcrumbs, title + intro, then the questions with a "Still have questions?"
 * box beside them (under them on phones and tablets). Styles: .faq-* in app/custom.css.
 */
export default async function FaqPage() {
  const { locale, t } = await getI18n();
  const faq = getFaq(locale);
  const items = (await getDrupalFaq(locale)) ?? faq.items;

  // Search engines can show the answers directly (schema.org FAQPage)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.html ? plainText(item.html) : [...item.answer, ...(item.list ?? [])].join(" "),
      },
    })),
  };

  return (
    <div className="w-full wrapper bg-white">

      {/*<!--banner-->*/}
      <PageBanner page="faq" image="/imgs/banners/banner-contact.png" title={t.pages.faq.title} subtitle={t.pages.faq.desc} />

      {/*<!--breadcrumbs-->*/}
      <section className="breadcrumps">
        <div className="spacer-20"></div>
        <div className="container mx-auto h-full px-4">
          <Breadcrumbs />
        </div>
        <div className="spacer-20"></div>
      </section>

      {/*<!--faq-->*/}
      <section id="faq" className="relative">
        <div className="spacer-40"></div>

        <div className="container mx-auto px-4">
          <SectionTitle>{faq.title}</SectionTitle>

          <div className="spacer-20"></div>

          <p className="faq-intro fnt-green">{faq.intro}</p>

          <div className="spacer-40"></div>

          <div className="faq-layout">
            <FaqAccordion items={items} />

            {/* "Still have questions?" */}
            <aside className="faq-aside">
              <div
                className="box box-orange faq-cta bg-bottom-right rtl:bg-bottom-left bg-no-repeat"
                style={{ backgroundImage: assetBg("footer-bg.png", locale) }}
              >
                <h2 className="faq-cta-title">{faq.ctaTitle}</h2>
                <p className="faq-cta-text">{faq.ctaText}</p>
                <Link href={pagePaths.contact} className="faq-cta-button">
                  {faq.ctaButton}
                </Link>
              </div>
            </aside>
          </div>
        </div>

        <div className="spacer-80"></div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </div>
  );
}

/** Answer HTML as one line of plain text (for the search-engine data). */
function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}