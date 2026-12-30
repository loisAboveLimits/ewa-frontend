import { absoluteUrl, fetchView } from "@/lib/drupal";
import type { GalleryImage } from "@/lib/gallery";
import type { Locale } from "@/lib/i18n/config";

/** "EWA Media Center API's" → REST API - Gallery: one row per gallery image. */
type GalleryRow = { nid: string; title?: string; image?: string; alt?: string };
/** ewa_content_api → /api/media/posts/all/{lang}: posts with their main image. */
type PostRow = { nid: number; date?: string; main_title?: string; title?: string; image?: { image: string; alt: string } | null };

/**
 * The ticker's frame shapes (width / height), used in turn — Drupal doesn't send image sizes,
 * so photos are cropped to these frames like the original design (wide, standard, tall).
 */
const RATIOS = [1.75, 2.3, 0.75, 1.5, 3.2, 0.8];

const isFileName = (s: string) => /\.(jpe?g|png|webp|gif|svg|avif|bmp)$/i.test(s.trim());
const altText = (alt: string | undefined, title: string | undefined) =>
  alt && !isFileName(alt) ? alt.trim() : (title ?? "").replace(/\s*-\s*(EN|AR)$/i, "").trim();

/**
 * Every image in the Media Center, in the visitor's language, by the posts' Date (field_date),
 * newest first: each post's main image then its gallery photos, without duplicates — one flat list.
 * Returns null when Drupal can't be reached or has no images (→ built-in photos).
 */
export async function getMediaCenterImageList(locale: Locale): Promise<GalleryImage[] | null> {
  const base = process.env.DRUPAL_BASE_URL;
  if (!base) return null;

  // 1. the posts (their Date and main image): every tab category, plus Campus & Facilities,
  //    whose photos are in the gallery too
  const posts: PostRow[] = [];
  for (const category of ["all", "campus-facilities"]) {
    try {
      const res = await fetch(`${base}/api/media/posts/${category}/${locale}?_format=json`, { next: { revalidate: 60, tags: ["media:all"] } });
      const rows: unknown = res.ok ? await res.json() : [];
      if (Array.isArray(rows)) for (const p of rows as PostRow[]) if (!posts.some((q) => q.nid === p.nid)) posts.push(p);
    } catch (error) {
      console.error(`Drupal media posts (${category}, images) could not be loaded`, error);
    }
  }
  // newest Date (Drupal field_date) first
  posts.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || b.nid - a.nid);

  // 2. all gallery photos ("Not applicable"/"Not specified" language nodes are picked up too)
  let gallery: GalleryRow[] = [];
  try {
    for (const lang of [locale, "zxx", "und"]) {
      gallery = await fetchView<GalleryRow>({ path: "media/gallery", args: ["all"], lang });
      if (gallery.length) break;
    }
  } catch (error) {
    console.error("Drupal media gallery (images) could not be loaded", error);
  }

  const seen = new Set<string>();
  const images: Omit<GalleryImage, "ratio">[] = [];
  const add = (path: string | undefined, alt: string, date?: string) => {
    if (!path) return;
    const src = absoluteUrl(path.trim());
    if (seen.has(src)) return;
    seen.add(src);
    images.push(date ? { src, alt, date } : { src, alt });
  };

  // post by post, newest Date first: its main image, then its gallery photos (all with its Date)
  const byNode = new Map<string, GalleryRow[]>();
  for (const g of gallery) {
    const nid = String(g.nid).trim();
    byNode.set(nid, [...(byNode.get(nid) ?? []), g]);
  }
  for (const p of posts) {
    add(p.image?.image, altText(p.image?.alt, p.main_title || p.title), p.date);
    for (const g of byNode.get(String(p.nid)) ?? []) add(g.image, altText(g.alt, g.title), p.date);
  }
  // gallery photos of posts not listed above (e.g. unpublished in this language), last
  for (const g of gallery) add(g.image, altText(g.alt, g.title));

  if (!images.length) return null;
  return images.map((img, i) => ({ ...img, ratio: RATIOS[i % RATIOS.length] }));
}

/**
 * The same images split into 2 ticker rows (GalleryTicker on /media-center).
 * Returns null when Drupal can't be reached or has no images (→ the ticker's built-in photos).
 */
export async function getMediaCenterImages(locale: Locale): Promise<GalleryImage[][] | null> {
  const images = await getMediaCenterImageList(locale);
  if (!images) return null;

  // alternate the images between the two rows so each row gets a mix
  const rows: GalleryImage[][] = [[], []];
  images.forEach((img, i) => rows[i % 2].push(img));
  return rows.filter((r) => r.length);
}
