"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Locomotive-style reveal on every page: as each section scrolls into view, its blocks
 * fade in and glide up one after another (like rayatbrands.com).
 *
 * - Sections = the children of the page wrapper (body > .wrapper > *).
 *   The hero banner (.banner) and the footer are not animated, and on every page except home
 *   neither is the first section right after the banner.
 * - Inside a section the blocks are the children of its content box (e.g. .container),
 *   so a title, then the text, then the cards come in one after another. Sections with
 *   a lot of children, and anything inside a slider, are revealed as one block.
 * - Uses the Web Animations API for the movement, so it never replaces a section's own
 *   CSS transitions or animations (hover effects, sliders, count-ups keep working); the
 *   only CSS is the "waiting" state, [data-loco] in app/custom.css, removed as soon as the
 *   block starts revealing.
 * - Blocks reveal when their top passes 88% of the screen height — measured vertically only,
 *   so blocks in sideways carousels are never left hidden. Blocks above the screen (after
 *   jumping to a #section) reveal straight away, and so does everything left once the
 *   visitor reaches the bottom of the page.
 * - Waits for the preloader to leave. Visitors with "reduce motion" get no animation.
 * Mounted once in app/[lang]/layout.tsx.
 */

const DISTANCE = 70; // px the blocks travel up
const DURATION = 1100; // ms
const EASING = "cubic-bezier(0.16, 1, 0.3, 1)"; // smooth "expo out", like locomotive
const STAGGER = 110; // ms between blocks of the same section
const MAX_DELAY = 660; // ms — the last blocks of a big section never wait too long
const TRIGGER = 0.88; // reveal when the block's top passes this share of the screen height
const MAX_BLOCKS = 8; // more children than this → the section is revealed as one block

/** Children worth animating: visible, in the normal flow, with some height. */
function blocksOf(el: Element): HTMLElement[] {
  return Array.from(el.children).filter((c): c is HTMLElement => {
    if (!(c instanceof HTMLElement)) return false;
    if (/^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT)$/.test(c.tagName)) return false;
    if (c.offsetHeight < 2 || /(^|\s)spacer-/.test(c.className)) return false; // spacers, empty wrappers
    const pos = getComputedStyle(c).position;
    return pos !== "absolute" && pos !== "fixed"; // background shapes and other decorations
  });
}

const isSlider = (el: Element) => el.matches(".swiper, .swiper *, [data-no-loco], [data-no-loco] *");

/** The blocks of one section, in order. */
function sectionBlocks(section: HTMLElement): HTMLElement[] {
  if (isSlider(section)) return [section];
  let root: HTMLElement = section;
  // go through single wrappers (section > .container > .grid …), at most 3 levels
  for (let i = 0; i < 3; i++) {
    const kids = blocksOf(root);
    if (kids.length !== 1 || isSlider(kids[0])) break;
    root = kids[0];
  }
  const kids = blocksOf(root);
  if (!kids.length) return section.offsetHeight > 0 ? [section] : [];
  if (kids.length > MAX_BLOCKS) return [root];
  return kids;
}

/** Wait until the preloader has gone (Preloader.tsx removes <html data-loading>). */
function whenPageShown(cb: () => void) {
  const html = document.documentElement;
  if (!html.hasAttribute("data-loading")) {
    cb();
    return () => {};
  }
  const mo = new MutationObserver(() => {
    if (!html.hasAttribute("data-loading")) {
      mo.disconnect();
      cb();
    }
  });
  mo.observe(html, { attributes: true, attributeFilter: ["data-loading"] });
  return () => mo.disconnect();
}

export default function LocoReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof Element.prototype.animate !== "function") return;

    let pending: { el: HTMLElement; group: number; move: boolean }[] = [];
    let frame = 0;
    const running: Animation[] = [];

    const reveal = () => {
      frame = 0;
      const vh = window.innerHeight;
      // at the very bottom of the page, the last blocks can never reach the trigger line — show them all
      const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 4;
      const due = pending.filter((p) => atBottom || p.el.getBoundingClientRect().top < vh * TRIGGER);
      if (!due.length) return;
      pending = pending.filter((p) => !due.includes(p));

      const perGroup = new Map<number, number>();
      for (const p of due) {
        const n = perGroup.get(p.group) ?? 0;
        perGroup.set(p.group, n + 1);
        const delay = Math.min(n * STAGGER, MAX_DELAY);
        const from: Keyframe = p.move ? { opacity: 0, translate: `0 ${DISTANCE}px` } : { opacity: 0 };
        const to: Keyframe = p.move ? { opacity: 1, translate: "0 0" } : { opacity: 1 };
        // "backwards" holds the hidden frame during the delay; nothing is left behind afterwards
        const anim = p.el.animate([from, to], { duration: DURATION, delay, easing: EASING, fill: "backwards" });
        p.el.removeAttribute("data-loco");
        running.push(anim);
        anim.finished.then(() => running.splice(running.indexOf(anim), 1)).catch(() => {});
      }
      if (!pending.length) stop();
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(reveal);
    };
    const stop = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };

    const stopWaiting = whenPageShown(() => {
      // page sections only — the hero banner and the footer are left as they are
      const all = Array.from(document.querySelectorAll<HTMLElement>("body > .wrapper > *"));
      let sections = all.filter((s) => !s.matches(".banner, script, style"));
      // every page but home: the first section after the banner (breadcrumbs, title, intro…) is
      // shown straight away, without the reveal. Home is the page whose banner has the home title.
      const banner = all.find((s) => s.matches(".banner"));
      const isHome = !!document.querySelector(".banner .home-hero-title");
      if (banner && !isHome) {
        const after = sections.filter((s) => banner.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING);
        // many pages put the breadcrumbs in a strip of their own (section.breadcrumps):
        // then the content section that follows it counts as the first section too
        const skip = after[0]?.matches(".breadcrumps") ? after.slice(0, 2) : after.slice(0, 1);
        sections = sections.filter((s) => !skip.includes(s));
      }

      sections.forEach((section, group) => {
        for (const el of sectionBlocks(section)) {
          if (el.hasAttribute("data-loco")) continue;
          // an element already moved with the CSS `translate` property (e.g. Tailwind's
          // translate-* classes) only fades, so its own position is never touched
          const move = getComputedStyle(el).translate === "none";
          el.setAttribute("data-loco", move ? "pre" : "fade");
          pending.push({ el, group, move });
        }
      });
      if (!pending.length) return;
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      reveal(); // blocks already on screen
    });

    return () => {
      stopWaiting();
      stop();
      if (frame) cancelAnimationFrame(frame);
      pending.forEach((p) => p.el.removeAttribute("data-loco"));
      pending = [];
      running.forEach((a) => a.cancel());
    };
  }, [pathname]);

  return null;
}
