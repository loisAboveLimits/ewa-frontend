import { absoluteUrl, drupalFetch } from "@/lib/drupal";
import { normalizeContentHtml } from "@/lib/pageContent";
import type { Locale } from "@/lib/i18n/config";
import type { PolicySection } from "@/components/policy/PolicyDocument";

/** GET /api/page-by-slug/{slug}/{langcode} (Drupal module "ewa_content_api", content type "Pages"). */
export type SlugPage = {
  nid: number;
  slug: string;
  lang: string;
  title: string;
  main_title: string;
  /** HTML */
  sub_title: string;
  /** image URL or "" */
  banner: string;
  /** HTML */
  content: string;
  /** UTC ISO */
  changed: string;
};

/**
 * A Drupal "Pages" node found by its Slug, in the visitor's language — for pages whose node id
 * isn't the same on every site (e.g. the Privacy Policy, slug "privacy").
 * Returns null when the page doesn't exist or Drupal can't be reached.
 */
export async function getPageBySlug(slug: string, locale: Locale): Promise<SlugPage | null> {
  const base = process.env.DRUPAL_BASE_URL;
  if (!base) return null;
  try {
    const res = await drupalFetch(`${base}/api/page-by-slug/${slug}/${locale}?_format=json`, {
      next: { revalidate: 60, tags: [`page-${slug}`] },
    });
    if (!res.ok) return null;
    const page: SlugPage = await res.json();
    if (!page?.content) return null;
    return {
      ...page,
      banner: page.banner ? absoluteUrl(page.banner) : "",
      // tables get a wrapper that scrolls sideways on phones (styles: .policy-table in app/custom.css)
      content: normalizeContentHtml(page.content)
        .replace(/<table\b/gi, '<div class="policy-table"><table')
        .replace(/<\/table>/gi, "</table></div>"),
    };
  } catch (error) {
    console.error(`Drupal page "${slug}" could not be loaded`, error);
    return null;
  }
}

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Splits legal-page HTML into the sections of PolicyDocument: every <h2> starts a section (its
 * id attribute becomes the anchor, else "section-N"); anything before the first <h2> is the intro.
 */
export function splitSections(html: string): { introHtml: string; sections: PolicySection[] } {
  const heading = /<h2\b([^>]*)>([\s\S]*?)<\/h2>/gi;
  const matches = [...html.matchAll(heading)];
  if (!matches.length) return { introHtml: "", sections: [{ id: "content", title: "", html }] };

  const used = new Set<string>();
  const sections = matches.map((m, i) => {
    const start = m.index! + m[0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index! : html.length;
    let id = m[1].match(/\sid="([^"]+)"/i)?.[1] ?? `section-${i + 1}`;
    if (used.has(id)) id = `${id}-${i + 1}`;
    used.add(id);
    return { id, title: plain(m[2]), html: html.slice(start, end).trim() };
  });
  return { introHtml: html.slice(0, matches[0].index).trim(), sections };
}
