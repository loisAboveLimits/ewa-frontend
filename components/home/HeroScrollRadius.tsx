"use client";

import { useEffect } from "react";

/**
 * Home hero only: the banner starts with square corners and its rounded bottom corners
 * fade back in as the visitor scrolls down (fully rounded after ~35% of the banner height).
 * Writes the progress (0 → 1) into the --hero-p CSS variable; the radius itself is in
 * app/custom.css ("Home hero: rounded corners come back on scroll").
 */
export default function HeroScrollRadius() {
  useEffect(() => {
    const banner = document.querySelector<HTMLElement>(".home-hero-title")?.closest<HTMLElement>("section.banner");
    if (!banner) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const distance = Math.max(banner.offsetHeight * 0.35, 1);
      const p = Math.min(Math.max(window.scrollY / distance, 0), 1);
      banner.style.setProperty("--hero-p", p.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      banner.style.removeProperty("--hero-p");
    };
  }, []);

  return null;
}
