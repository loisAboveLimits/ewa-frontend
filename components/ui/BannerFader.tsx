"use client";

import { useEffect, useState } from "react";

/** How long each photo stays (ms) and how long the cross-fade takes (ms). */
const INTERVAL = 6000;
const FADE = 1200;

/**
 * Hero background as a fading slider: the photos are stacked and cross-fade in turn, rotating
 * automatically. Pauses while the tab is hidden; with "reduce motion" the first photo stays.
 * Decorative (the banner title is the content), so it is hidden from screen readers.
 */
export default function BannerFader({ images }: { images: string[] }) {
  const [active, setActive] = useState(0);
  // photos are loaded one step ahead: the one showing and the next, not all at once
  const [loadedUpTo, setLoadedUpTo] = useState(1);
  if (active + 1 > loadedUpTo) setLoadedUpTo(active + 1);

  useEffect(() => {
    if (images.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = window.setInterval(() => setActive((i) => (i + 1) % images.length), INTERVAL);
    const onVisibility = () => {
      window.clearInterval(timer);
      if (!document.hidden) timer = window.setInterval(() => setActive((i) => (i + 1) % images.length), INTERVAL);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [images.length]);

  return (
    <>
      {images.map((src, i) => (
        <div
          key={src}
          className="absolute inset-0 bg-cover bg-center ease-in-out motion-reduce:transition-none"
          style={{
            backgroundImage: i <= loadedUpTo ? `url('${src}')` : undefined,
            opacity: i === active ? 1 : 0,
            transition: `opacity ${FADE}ms`,
          }}
        />
      ))}
    </>
  );
}
