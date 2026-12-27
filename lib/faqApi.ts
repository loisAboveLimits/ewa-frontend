import { drupalFetch, drupalHtml } from "@/lib/drupal";
import type { FaqItem } from "@/lib/faq";
import type { Locale } from "@/lib/i18n/config";

/** One item of GET /api/faq/{langcode} (Drupal module "ewa_content_api", content type "faq"). */
type FaqJson = {
  nid: number;
  id: string;
  question: string;
  answer: string;
  weight: number;
  link: { url: string; label: string; external: boolean } | null;
};

/**
 * FAQ questions from Drupal in the visitor's language, in the editors' order (the API sorts them).
 * Returns null when Drupal can't be reached or has no questions (→ the built-in ones in lib/faq.ts).
 */
export async function getDrupalFaq(locale: Locale): Promise<FaqItem[] | null> {
  const base = process.env.DRUPAL_BASE_URL;
  if (!base) return null;
  try {
    const res = await drupalFetch(`${base}/api/faq/${locale}?_format=json`, {
      next: { revalidate: 60, tags: ["faq"] },
    });
    if (!res.ok) return null;
    const rows: FaqJson[] = await res.json();
    if (!Array.isArray(rows) || !rows.length) return null;

    const seen = new Set<string>();
    return rows
      .filter((q) => q.question?.trim())
      .map((q) => {
        // anchors must be unique on the page
        let id = q.id || `faq-${q.nid}`;
        if (seen.has(id)) id = `${id}-${q.nid}`;
        seen.add(id);
        return {
          id,
          question: q.question.trim(),
          answer: [],
          html: drupalHtml(q.answer),
          link: q.link?.url ? { href: q.link.url, label: q.link.label, external: q.link.external } : undefined,
        };
      });
  } catch (error) {
    console.error("Drupal FAQ could not be loaded", error);
    return null;
  }
}
