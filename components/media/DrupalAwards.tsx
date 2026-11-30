import GraduateCarousel from "@/components/media/Graduate";
import { getDrupalAwards } from "@/lib/awardsApi";
import { getAwards } from "@/lib/awards";
import { getLocale } from "@/lib/i18n/server";
import { pagePaths } from "@/lib/pages";
import { MAX_SLIDER_POSTS, type NewsItem } from "@/lib/news";

/** Plain text of the award's Content (first sentence-ish), for the one-line excerpt. */
const excerptOf = (html?: string) =>
  (html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);

/**
 * Media Center › Awards: the newest awards (Drupal content type "awards", newest date first)
 * in the same carousel as Graduate Stories — title, short excerpt and Read More, which opens
 * the Awards page. Falls back to the built-in awards when Drupal has none or can't be reached.
 */
export default async function DrupalAwards() {
  const locale = await getLocale();
  const awards = (await getDrupalAwards(locale)) ?? getAwards(locale);

  const items: NewsItem[] = awards.slice(0, MAX_SLIDER_POSTS).map((a) => ({
    id: a.id,
    category: "awards",
    title: a.title,
    excerpt: excerptOf(a.html) || undefined,
    date: a.dateTime ?? "",
    image: a.image,
    href: pagePaths.awards,
  }));

  return <GraduateCarousel items={items} />;
}
