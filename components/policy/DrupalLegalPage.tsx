import Link from "@/components/i18n/Link";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageBanner from "@/components/ui/PageBanner";
import PolicyDocument from "@/components/policy/PolicyDocument";
import { getI18n } from "@/lib/i18n/server";
import { getTerms } from "@/lib/terms";
import { getPageBySlug, splitSections } from "@/lib/pageBySlug";
import { pagePaths, type PageKey } from "@/lib/pages";
import { fmt, type Localized } from "@/lib/i18n/config";

const unavailable: Localized<{ text: string; contact: string }> = {
  en: { text: "The {page} can't be shown right now. Please try again later, or", contact: "contact us" },
  ar: { text: "تعذّر عرض {page} حاليًا. يرجى المحاولة لاحقًا، أو", contact: "تواصل معنا" },
};

/**
 * A legal page whose text is a Drupal "Pages" node found by its Slug (Privacy Policy, Cookie
 * Notice…): banner, breadcrumbs and the Terms & Conditions layout (PolicyDocument). Every <h2> of
 * the node's Content field is a section; "Last updated" is the node's last save.
 */
export default async function DrupalLegalPage({ slug, page: key, image = "/imgs/banners/rules.jpg" }: {
  /** field_slug of the Drupal page */
  slug: string;
  /** page key for the built-in title / subtitle (lib/pages.ts) */
  page: PageKey;
  /** banner when the Drupal page has none */
  image?: string;
}) {
  const { locale, t } = await getI18n();
  const node = await getPageBySlug(slug, locale);
  const labels = getTerms(locale);
  const copy = t.pages[key];

  return (
    <div className="w-full wrapper bg-white">

      {/*<!--banner-->*/}
      <PageBanner
        image={node?.banner || image}
        title={node?.main_title || copy.title}
        subtitle={node?.sub_title ? <span dangerouslySetInnerHTML={{ __html: node.sub_title }} /> : copy.desc}
      />

      {/*<!--breadcrumbs-->*/}
      <section className="breadcrumps">
        <div className="spacer-20"></div>
        <div className="container mx-auto h-full px-4">
          <Breadcrumbs />
        </div>
        <div className="spacer-20"></div>
      </section>

      {node ? (
        <PolicyDocument
          id={slug}
          locale={locale}
          policy={{
            updatedLabel: labels.updatedLabel,
            updated: node.changed.slice(0, 10),
            tocTitle: labels.tocTitle,
            intro: [],
            ...splitSections(node.content),
          }}
        />
      ) : (
        <section id={slug}>
          <div className="spacer-40"></div>
          <div className="container mx-auto px-4">
            <p className="text-base md:text-lg text-[#1E1E1E]">
              {fmt(unavailable[locale].text, { page: copy.title })}{" "}
              <Link href={pagePaths.contact} className="font-semibold text-[#C9512A] underline underline-offset-4">
                {unavailable[locale].contact}
              </Link>
              .
            </p>
          </div>
          <div className="spacer-80"></div>
        </section>
      )}

    </div>
  );
}
