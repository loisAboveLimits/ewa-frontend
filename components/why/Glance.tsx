import { fetchView } from "@/lib/drupal";
import { getI18n } from "@/lib/i18n/server";
import type { SectionRow } from "@/components/drupal/DrupalSection";

/** Drupal "Sections" node that holds the "EWA in a Glance" figures. */
const GLANCE_NID = 38;
/** The design shows three figures. */
const MAX_ITEMS = 3;

type Stat = { value: string; label: string };

const stripTags = (html: string) =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/**
 * The figures in the Drupal section: every number heading followed by its label, i.e.
 *   <h4 …>84,000+</h4> <p …>Graduated Trainees</p>
 * so editors keep changing the numbers and labels in Drupal (node 38), in both languages.
 */
function parseStats(html?: string): Stat[] {
  if (!html) return [];
  const stats: Stat[] = [];
  // (?!<\/?h4) keeps a match inside one heading, so the "EWA IN A GLANCE" title isn't swallowed
  for (const m of html.matchAll(/<h4[^>]*>((?:(?!<\/?h4)[\s\S])*?)<\/h4>\s*<p[^>]*>([\s\S]*?)<\/p>/gi)) {
    const value = stripTags(m[1]);
    const label = stripTags(m[2]);
    if (value && label && /\d/.test(value)) stats.push({ value, label });
  }
  return stats;
}

/**
 * Why EWA › "EWA in a Glance": centred teal title, then the figures side by side with
 * orange dividers (stacked on phones). Numbers count up (CountUp: .counter).
 * Figures come from Drupal Sections node 38; the dictionary values are the fallback.
 * Styles: .glance-* in app/custom.css.
 */
export default async function Glance() {
  const { locale, t } = await getI18n();
  const w = t.why;

  let stats: Stat[] = [];
  try {
    const [row] = await fetchView<SectionRow>({ path: "section", args: [GLANCE_NID], lang: locale });
    stats = parseStats(row?.field_content);
  } catch (error) {
    console.error("Drupal glance section could not be loaded", error);
  }
  if (!stats.length) {
    stats = [
      { value: "84,000+", label: w.glance.graduates },
      { value: "60+", label: w.glance.partners },
      { value: "120+", label: w.glance.instructors },
    ];
  }

  return (
    <section id="glance" className="glance">
      <div className="spacer-40"></div>

      <div className="container mx-auto px-4">
        <h2 className="glance-title">{w.glanceTitle}</h2>

        <ul className="glance-stats">
          {stats.slice(0, MAX_ITEMS).map((s) => (
            <li key={s.label}>
              <p className="glance-num counter ltr-text">{s.value}</p>
              <p className="glance-label">{s.label}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="spacer-40"></div>
    </section>
  );
}
