// Programs for /programs, from Drupal (content type "programs" + its taxonomy filters).
// GET {DRUPAL_BASE_URL}/api/programs/{lang} — module ewa_content_api, ProgramsApiController.
import { absoluteUrl, drupalFetch, drupalHtml } from "@/lib/drupal";
import { getPrograms } from "@/lib/programs";
import type { Locale } from "@/lib/i18n/config";

/** The four filter groups, in the order the filter box shows them. */
export const FILTER_GROUPS = ["program_type", "duration", "industry", "eligibility"] as const;
export type FilterGroup = (typeof FILTER_GROUPS)[number];

export type FilterTerm = { tid: number; name: string; count: number };
export type ProgramFilters = Record<FilterGroup, FilterTerm[]>;
export type TermRef = { tid: number; name: string } | null;

export type ProgramItem = {
  id: string;
  title: string;
  summary: string;
  image: string; // ready for <Image> (absolute Drupal URL, /drupal-files/… or a local /imgs/… fallback)
  link: string; // /programs/{slug} — pass to the localized <Link>
  terms: Record<FilterGroup, TermRef>;
};

/** A Program Type term (vocabulary "programs"): used for the home page tabs. */
export type ProgramType = {
  tid: number;
  name: string;
  description: string;
  image: string | null;
  /** the term's URL field, if filled in Drupal */
  url: string | null;
  count: number;
};

export type ProgramsData = {
  filters: ProgramFilters;
  programTypes: ProgramType[];
  programs: ProgramItem[];
  /** false when Drupal could not be reached and the built-in sample list is shown */
  live: boolean;
};

type ApiProgram = {
  nid: number;
  href: string;
  title: string;
  summary: string;
  image: { image: string; alt: string } | null;
} & Record<FilterGroup, TermRef>;

const FALLBACK_IMAGE = "/imgs/bgs/campus-tech.png";

const emptyFilters = (): ProgramFilters => ({ program_type: [], duration: [], industry: [], eligibility: [] });

export async function getProgramsData(locale: Locale): Promise<ProgramsData> {
  try {
    const res = await drupalFetch(`${process.env.DRUPAL_BASE_URL}/api/programs/${locale}?_format=json`, {
      next: { revalidate: 60, tags: ["programs"] }, // re-fetch from Drupal at most once a minute
    });
    if (!res.ok) {
      // 404 = this Drupal does not have the programs endpoint yet (module ewa_content_api not updated)
      throw new Error(
        res.status === 404
          ? `${process.env.DRUPAL_BASE_URL}/api/programs/${locale} not found — update the ewa_content_api module on that Drupal and run drush cr`
          : `Drupal programs API error ${res.status}`
      );
    }
    const data: {
      filters: Partial<ProgramFilters>;
      program_types?: (Omit<ProgramType, "image"> & { image: { image: string } | null })[];
      programs: ApiProgram[];
    } = await res.json();

    const programTypes = (data.program_types ?? []).map<ProgramType>((type) => ({
      ...type,
      image: type.image?.image ? absoluteUrl(type.image.image) : null,
    }));

    const filters = emptyFilters();
    for (const group of FILTER_GROUPS) filters[group] = data.filters?.[group] ?? [];

    const programs = (data.programs ?? []).map<ProgramItem>((p) => ({
      id: String(p.nid),
      title: p.title,
      summary: p.summary,
      image: p.image?.image ? absoluteUrl(p.image.image) : FALLBACK_IMAGE,
      link: p.href,
      terms: {
        program_type: p.program_type ?? null,
        duration: p.duration ?? null,
        industry: p.industry ?? null,
        eligibility: p.eligibility ?? null,
      },
    }));
    return { filters, programTypes, programs, live: true };
  } catch (error) {
    // a warning, not an error: the page still works (Next's dev overlay pops up for console.error)
    console.warn(`[programs] showing the built-in list — ${error instanceof Error ? error.message : error}`);
    // built-in sample programs, without filters (they have no taxonomy terms)
    return {
      filters: emptyFilters(),
      programTypes: [],
      programs: getPrograms(locale).map((p) => ({
        id: p.id,
        title: p.title,
        summary: p.description,
        image: p.image,
        link: p.link,
        terms: { program_type: { tid: 0, name: p.category }, duration: null, industry: null, eligibility: null },
      })),
      live: false,
    };
  }
}

/* ------------------------------------------------------------------ */
/* One program — /programs/{slug}                                       */
/* GET {DRUPAL_BASE_URL}/api/program/{slug}/{lang}                      */
/* ------------------------------------------------------------------ */

export type ProgramModule = { title: string; courses: { name: string; items: { name: string; credits: string }[] }[] };

export type ProgramDetail = {
  id: string;
  title: string;
  summary: string;
  image: string;
  terms: Record<FilterGroup, TermRef>;
  /** Content field, HTML ready for dangerouslySetInnerHTML */
  content: string;
  /** Modules field, read into modules → courses → items */
  modules: ProgramModule[];
  gallery: string[];
  credits: string | null;
  nextIntake: string | null;
  location: string | null;
  subTitle: string | null;
  mapLink: { url: string; title: string } | null;
};

type ApiProgramDetail = ApiProgram & {
  content: string;
  modules: string;
  gallery: { image: string }[];
  sub_title: string | null;
  credits: string | null;
  next_intake: string | null;
  location: string | null;
  map_link: { url: string; title: string } | null;
};

const decode = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

/**
 * The Modules field HTML → modules → courses → items (see programs-import/modules-template.html):
 *   <h3>Module 1: …</h3> <h4>Course 1: …</h4> <ul><li>Item <strong>3</strong></li></ul>
 * The number in <strong> is the item's credits.
 */
export function parseModules(html: string): ProgramModule[] {
  const modules: ProgramModule[] = [];
  const tokens = html.matchAll(/<(h3|h4|li)\b[^>]*>([\s\S]*?)<\/\1>/gi);
  for (const [, tag, inner] of tokens) {
    const name = tag.toLowerCase();
    if (name === "h3") {
      modules.push({ title: decode(inner), courses: [] });
    } else if (name === "h4") {
      if (!modules.length) modules.push({ title: "", courses: [] });
      modules.at(-1)!.courses.push({ name: decode(inner), items: [] });
    } else {
      const mod = modules.at(-1);
      if (!mod) continue;
      if (!mod.courses.length) mod.courses.push({ name: "", items: [] });
      const credits = inner.match(/<strong[^>]*>([\s\S]*?)<\/strong>/i);
      mod.courses.at(-1)!.items.push({
        name: decode(credits ? inner.replace(credits[0], "") : inner),
        credits: credits ? decode(credits[1]) : "",
      });
    }
  }
  return modules;
}

/**
 * One program from Drupal.
 *   ProgramDetail — found
 *   null          — Drupal has no program with this slug (show 404)
 *   undefined     — Drupal could not be reached or has no programs endpoint (show the built-in sample)
 */
export async function getProgram(slug: string, locale: Locale): Promise<ProgramDetail | null | undefined> {
  try {
    const res = await drupalFetch(
      `${process.env.DRUPAL_BASE_URL}/api/program/${encodeURIComponent(slug)}/${locale}?_format=json`,
      { next: { revalidate: 60, tags: ["programs", `program:${slug}`] } }
    );
    const data = await res.json().catch(() => null);
    if (res.status === 404 && typeof data?.message === "string" && data.message.startsWith("No program")) return null;
    if (!res.ok || !data) throw new Error(`Drupal program API error ${res.status}`);
    const p = data as ApiProgramDetail;
    return {
      id: String(p.nid),
      title: p.title,
      summary: p.summary,
      // "" when the program has no Image and no Gallery: the program page then hides the photo
      image: p.image?.image ? absoluteUrl(p.image.image) : p.gallery?.[0]?.image ? absoluteUrl(p.gallery[0].image) : "",
      terms: {
        program_type: p.program_type ?? null,
        duration: p.duration ?? null,
        industry: p.industry ?? null,
        eligibility: p.eligibility ?? null,
      },
      content: drupalHtml(p.content),
      modules: parseModules(p.modules ?? ""),
      gallery: (p.gallery ?? []).map((g) => absoluteUrl(g.image)),
      credits: p.credits ?? null,
      nextIntake: p.next_intake ?? null,
      location: p.location ?? null,
      subTitle: p.sub_title ?? null,
      mapLink: p.map_link?.url ? p.map_link : null,
    };
  } catch (error) {
    console.warn(`[programs] program "${slug}": showing the built-in sample — ${error instanceof Error ? error.message : error}`);
    return undefined;
  }
}
