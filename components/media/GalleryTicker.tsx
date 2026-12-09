"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Image from "next/image";
import Lightbox from "./Lightbox";
import { getGalleryRows, type GalleryImage } from "@/lib/gallery";
import { useI18n } from "@/components/i18n/I18nProvider";
import { fmt } from "@/lib/i18n/config";

/** at least this many copies of each row's image group, so the loop never shows a gap */
const COPIES = 3;

type Props = {
  rows?: GalleryImage[][];
  /** ticker speed in pixels per second */
  speed?: number;
  className?: string;
};

export default function GalleryTicker({ rows: rowsProp, speed = 18, className = "" }: Props) {
  const { locale, t } = useI18n();
  const rows = useMemo(() => rowsProp ?? getGalleryRows(locale), [rowsProp, locale]);
  const viewLarger = (alt: string) => fmt(t.media.viewLarger, { alt });
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const reduceMotion = usePrefersReducedMotion();

  // one flat list for the lightbox + the starting offset of each row inside it
  const { allImages, offsets } = useMemo(() => {
    const offsets: number[] = [];
    let n = 0;
    rows.forEach((r) => {
      offsets.push(n);
      n += r.length;
    });
    return { allImages: rows.flat(), offsets };
  }, [rows]);

  const close = useCallback(() => setOpenIndex(null), []);

  return (
    <section aria-label={t.media.photoGallery} className={`w-full overflow-hidden py-6 md:py-8 ${className}`}>
      <div className="space-y-3 sm:space-y-4 lg:space-y-6">
        {rows.map((row, r) => (
          <TickerRow
            key={r}
            images={row}
            reverse={r % 2 === 1} // alternate direction per row
            pxPerSecond={speed}
            paused={openIndex !== null}
            reduceMotion={reduceMotion}
            onOpen={(i) => setOpenIndex(offsets[r] + i)}
            viewLarger={viewLarger}
          />
        ))}
      </div>

      {openIndex !== null && <Lightbox images={allImages} startIndex={openIndex} onClose={close} />}
    </section>
  );
}

/* ------------------------------------------------------------------ */

/**
 * One ticker row: the row's photos repeated side by side, moved by a CSS animation by exactly one
 * group's width per loop, so it never jumps. The speed (px/second) is turned into the animation's
 * duration once the group's real width is known, so it runs at the same pace from the very first
 * frame. It pauses while the pointer is over the row, a photo has keyboard focus, or the lightbox
 * is open (styles: .gallery-row / .gallery-track in app/custom.css).
 */
function TickerRow({
  images,
  reverse,
  pxPerSecond,
  paused,
  reduceMotion,
  onOpen,
  viewLarger,
}: {
  images: GalleryImage[];
  viewLarger: (alt: string) => string;
  reverse: boolean;
  pxPerSecond: number;
  paused: boolean;
  reduceMotion: boolean;
  onOpen: (index: number) => void;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLUListElement>(null);
  const [groupWidth, setGroupWidth] = useState(0); // 0 = not measured yet → no movement
  const [copies, setCopies] = useState(COPIES);

  // measure one group (its photos + the gap after it); enough copies to always fill the row
  useEffect(() => {
    const row = rowRef.current;
    const group = groupRef.current;
    if (!row || !group) return;
    const measure = () => {
      const w = group.offsetWidth;
      if (w < 50) return; // still laying out
      setGroupWidth(w);
      setCopies(Math.max(COPIES, Math.ceil(row.offsetWidth / w) + 2));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(group);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  const moving = !reduceMotion && groupWidth > 0;
  const trackStyle = {
    "--group-w": `${groupWidth}px`,
    "--ticker-duration": `${(groupWidth / pxPerSecond).toFixed(2)}s`,
  } as CSSProperties;

  return (
    <div
      ref={rowRef}
      className={`gallery-row ${reduceMotion ? "is-static" : ""} ${paused ? "is-paused" : ""}`}
    >
      <div
        className={`gallery-track ${moving ? "is-moving" : ""} ${reverse ? "is-reverse" : ""}`}
        style={trackStyle}
      >
        {Array.from({ length: reduceMotion ? 1 : copies }, (_, copy) => (
          <ul
            key={copy}
            ref={copy === 0 ? groupRef : undefined}
            aria-hidden={copy > 0 ? true : undefined}
            className="gallery-group flex shrink-0 gap-3 pe-3 sm:gap-4 sm:pe-4 lg:gap-6 lg:pe-6"
          >
            {images.map((img, i) => (
              <li key={img.src + i} className="shrink-0">
                <Thumb image={img} onClick={() => onOpen(i)} focusable={copy === 0} label={viewLarger(img.alt)} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

function Thumb({ image, onClick, focusable, label }: { image: GalleryImage; onClick: () => void; focusable: boolean; label: string }) {
  return (
    <button
      type="button"
      tabIndex={focusable ? undefined : -1}
      onClick={onClick}
      aria-label={label}
      style={{ aspectRatio: image.ratio }}
      className={
        "group relative block h-[130px] sm:h-[160px] md:h-[180px] lg:h-[200px] overflow-hidden " +
        "rounded-ss-[32px] rounded-ee-[32px] md:rounded-ss-[48px] md:rounded-ee-[48px] lg:rounded-ss-[56px] lg:rounded-ee-[56px] " +
        "bg-[#C8EAE8] cursor-zoom-in focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#EE7A52]/60"
      }
    >
      <Image
        src={image.src}
        alt=""
        fill
        sizes="(min-width: 1024px) 700px, 60vw"
        // Drupal images load as they are: Next 16 refuses to optimize images from localhost
        unoptimized={/^(https?:\/\/|\/drupal-files\/)/.test(image.src)}
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {/* hover overlay */}
      <span className="absolute inset-0 flex items-center justify-center bg-[#13999C]/0 transition-colors duration-300 group-hover:bg-[#13999C]/35">
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="h-9 w-9 text-white opacity-0 scale-75 transition duration-300 group-hover:opacity-100 group-hover:scale-100"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5M10.5 8v5M8 10.5h5" strokeLinecap="round" />
        </svg>
      </span>
    </button>
  );
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(REDUCED_MOTION);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false // server render: assume motion is fine
  );
}
