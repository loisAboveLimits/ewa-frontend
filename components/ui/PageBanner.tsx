import type { ReactNode } from "react";
import BannerFader from "@/components/ui/BannerFader";
import { getBanner, getBannerGallery } from "@/lib/banners";
import { getLocale } from "@/lib/i18n/server";
import type { PageKey } from "@/lib/pages";

type Props = {
  image: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** "bottom" = inner pages (title in the lower part), "center" = home hero */
  align?: "bottom" | "center";
  titleClassName?: string;
  /**
   * Page key (see lib/pages.ts). When set, the image / title / subtitle are taken from the
   * Drupal page mapped in lib/banners.ts — the props above are the fallback.
   */
  page?: PageKey;
  /** Buttons under the title / subtitle (e.g. the home page call-to-action pills). */
  actions?: ReactNode;
  /** Title lines in two colours: the last line orange, the lines above white (home page). */
  accentLastLine?: boolean;
  /**
   * With `page`: when the Drupal page's Gallery has images, the background becomes a fading
   * slider (Banner image first, then the Gallery). Banner image only → a single still image.
   */
  gallerySlider?: boolean;
};

/**
 * Hero banner used at the top of every page: full screen on the home page (align="center"),
 * half the screen on all other pages.
 * Has a real height on every screen size (the old markup collapsed to 0px on phones
 * because the caption was absolutely positioned inside an `height: auto` section).
 */
export default async function PageBanner({ page, align = "bottom", titleClassName = "", actions, accentLastLine, gallerySlider, ...fallback }: Props) {
  const locale = await getLocale();
  const [drupal, gallery] = await Promise.all([
    page ? getBanner(page, locale) : Promise.resolve({} as Awaited<ReturnType<typeof getBanner>>),
    page && gallerySlider ? getBannerGallery(page, locale) : Promise.resolve([] as string[]),
  ]);
  const image = drupal.image || fallback.image;
  // fading slider: the Banner image, then the Gallery images (no repeats) — only when the
  // Gallery has images; a Banner image alone stays a single still image
  const slides = gallery.length ? [...new Set([...(drupal.image ? [drupal.image] : []), ...gallery])] : [];
  const fromDrupal = Boolean(drupal.image) || slides.length > 0;
  let title = drupal.title ?? fallback.title;
  // "Empowering Generation<br>Powering The Nation" → white first line, orange last line
  if (accentLastLine && drupal.titleHtml) {
    const lines = drupal.titleHtml.split(/<br\s*\/?>/i).map((l) => l.trim()).filter(Boolean);
    if (lines.length > 1) {
      const last = lines.pop()!;
      title = (
        <>
          <span className="text-white" dangerouslySetInnerHTML={{ __html: lines.join("<br>") }} />
          <br />
          <span className="fnt-orange" dangerouslySetInnerHTML={{ __html: last }} />
        </>
      );
    }
  }
  const subtitle = drupal.subtitle ?? fallback.subtitle;

  return (
    <section
      className={
        "banner relative w-full " +
        (align === "center"
          ? // home: full screen
            "h-[62svh] min-h-[400px] md:h-[80vh] lg:h-screen lg:min-h-[640px]"
          : // every other page: 40% lower than before (was 50svh, min 340/400/460px) —
            // floors still leave room for the menu bar and the title
            "banner-inner h-[30svh] min-h-[210px] md:min-h-[240px] lg:min-h-[276px]")
      }
    >
      {/* background on its own layer. A photo from Drupal (the page's Banner field) is never
          mirrored in Arabic; only the built-in fallback pictures are (data-mirrored). */}
      <div
        aria-hidden
        className={`banner-bg absolute inset-0 bg-cover bg-center ${fromDrupal ? "" : "rtl:-scale-x-100"}`}
        data-mirrored={fromDrupal ? undefined : ""}
        style={slides.length > 1 ? undefined : { backgroundImage: `url('${slides[0] ?? image}')` }}
      >
        {slides.length > 1 && <BannerFader images={slides} />}
      </div>
      <div
        className={
          "banner-caption absolute inset-x-0 " +
          (align === "center" ? "top-1/2 -translate-y-1/2" : "bottom-[14%] md:bottom-[16%]")
        }
      >
        <div className="container mx-auto px-4">
          <h1 className={`banner-title ${titleClassName}`}>{title}</h1>
          {subtitle && (
            <>
              <div className="spacer-10"></div>
              <p className="banner-subtitle">{subtitle}</p>
            </>
          )}
          {actions && <div className="mt-6 md:mt-8">{actions}</div>}
        </div>
      </div>
    </section>
  );
}
