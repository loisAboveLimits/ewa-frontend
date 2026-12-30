import type { Dictionary } from "@/lib/i18n/dictionaries";

/** Route of every page. Titles / descriptions come from the dictionaries (`pages` key). */
export const pagePaths = {
  home: "/",
  about: "/about",
  why: "/why",
  programs: "/programs",
  community: "/community",
  users: "/portals",
  join: "/join",
  contact: "/contact",
  sponsors: "/sponsors",
  rules: "/rules-regulations",
  awards: "/awards",
  campus: "/why/campus-facilities",
  registration: "/join/registration",
  login: "/login",
  media: "/media-center",
  events: "/media-center/events",
  news: "/media-center/news-articles",
  stories: "/media-center/success-stories",
  graduate: "/media-center/graduate-projects",
  gallery: "/media-center/gallery",
  privacy: "/privacy", // Privacy Policy (PDPL) from Drupal; the old /privacy-policy page is hidden (redirects here)
  terms: "/terms-conditions",
  cookies: "/cookie-notice", // Cookie Notice from Drupal (in the footer where the Privacy Policy was)
  accessibility: "/accessibility",
  faq: "/faq",
  dashboard: "/portals/dashboard",
  completeRegistration: "/portals/complete-registration",
  myClasses: "/portals/dashboard/classes",
  teachers: "/portals/dashboard/teachers",
  schedule: "/portals/dashboard/schedule",
  myProfile: "/portals/dashboard/profile",
  applyCourse: "/portals/dashboard/apply",
  forgot: "/forgot-password",
  reset: "/reset-password",
} as const;

export type PageKey = keyof typeof pagePaths;
export type PageInfo = { title: string; desc: string; path: string };

/** Combine routes with the translated titles: `buildPages(t.pages)` */
export function buildPages(copy: Dictionary["pages"]): Record<PageKey, PageInfo> {
  return Object.fromEntries(
    (Object.keys(pagePaths) as PageKey[]).map((key) => [key, { ...copy[key], path: pagePaths[key] }])
  ) as Record<PageKey, PageInfo>;
}
