import { absoluteUrl, drupalHtml } from "@/lib/drupal";
import type { Locale } from "@/lib/i18n/config";

/** One item of GET /api/team/{langcode} and GET /api/team/{slug}/{langcode} (module "ewa_content_api"). */
type TeamJson = {
  nid: number;
  slug?: string;
  title: string;
  main_title?: string;
  position?: string;
  image?: { image: string; alt: string } | null;
  content?: string;
  fields?: Record<string, unknown>;
};

/** A team member's inner page (/team/[slug]). */
export type TeamMember = {
  id: string;
  slug: string;
  name: string;
  position: string;
  image?: string;
  imageAlt: string;
  /** Content field (HTML), "" when empty */
  html: string;
  href: string;
  /** Team Type term name in the requested language (e.g. "Board Member" / "عضو مجلس الإدارة"), "" when none */
  teamType: string;
};

/** Same rule as the Drupal module's Slug::make — used only if an older module sends no slug. */
const slugify = (text: string) =>
  text.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const teamPath = (slug: string) => `/team/${slug}`;

function toMember(m: TeamJson): TeamMember {
  const slug = m.slug || slugify(m.title) || `member-${m.nid}`;
  const name = m.main_title || m.title;
  const position = m.position || (typeof m.fields?.field_position === "string" ? (m.fields.field_position as string) : "");
  return {
    id: `team-${m.nid}`,
    slug,
    name,
    position: position.replace(/<[^>]+>/g, "").trim(),
    image: m.image?.image ? absoluteUrl(m.image.image) : undefined,
    imageAlt: m.image?.alt || name,
    html: m.content ? drupalHtml(m.content) : "",
    href: teamPath(slug),
    teamType: typeof m.fields?.field_team_type === "string" ? (m.fields.field_team_type as string) : "",
  };
}

/** One team member by slug (made in Drupal from the English name), in the visitor's language. null → not found. */
export async function getTeamMember(slug: string, locale: Locale): Promise<TeamMember | null> {
  const base = process.env.DRUPAL_BASE_URL;
  if (!base || !/^[a-z0-9-]+$/.test(slug)) return null;
  try {
    const res = await fetch(`${base}/api/team/${slug}/${locale}?_format=json`, {
      next: { revalidate: 60, tags: [`team:${slug}`] },
    });
    if (!res.ok) return null;
    const m: TeamJson = await res.json();
    return m?.nid ? toMember(m) : null;
  } catch (error) {
    console.error(`Drupal team member "${slug}" could not be loaded`, error);
    return null;
  }
}

/** Every published team member (for links to /team/[slug]); null when Drupal can't be reached. */
export async function getTeamMembers(locale: Locale): Promise<TeamMember[] | null> {
  const base = process.env.DRUPAL_BASE_URL;
  if (!base) return null;
  try {
    const res = await fetch(`${base}/api/team/${locale}?_format=json`, { next: { revalidate: 60, tags: ["team"] } });
    if (!res.ok) return null;
    const rows: TeamJson[] = await res.json();
    return Array.isArray(rows) ? rows.map(toMember) : null;
  } catch (error) {
    console.error("Drupal team members could not be loaded", error);
    return null;
  }
}

/** Team Types (English names in Drupal, vocabulary "teams") shown in each About page slider. "Employee" is in neither. */
const BOARD_TYPES = ["Board Member"];
const MANAGEMENT_TYPES = ["Management", "CEO"];

export type TeamGroups = { board: TeamMember[]; management: TeamMember[] };

/**
 * Team members split for the About page: Board of Directors and Our Management, in the visitor's
 * language, oldest first. The Team Type is read from the English list (the Arabic list has the
 * Arabic term names). null when Drupal can't be reached.
 */
export async function getTeamGroups(locale: Locale): Promise<TeamGroups | null> {
  const members = await getTeamMembers(locale);
  if (!members) return null;
  const english = locale === "en" ? members : await getTeamMembers("en");
  const typeOf = new Map((english ?? []).map((m) => [m.id, m.teamType]));
  const nid = (m: TeamMember) => Number(m.id.replace(/\D/g, "")) || 0;
  const sorted = [...members].sort((a, b) => nid(a) - nid(b));
  const inTypes = (types: string[]) => (m: TeamMember) => types.includes(typeOf.get(m.id) ?? "");
  return { board: sorted.filter(inTypes(BOARD_TYPES)), management: sorted.filter(inTypes(MANAGEMENT_TYPES)) };
}
