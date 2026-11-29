"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import Link from "@/components/i18n/Link";
import { useI18n } from "@/components/i18n/I18nProvider";
import { getHomePrograms, type HomePrograms } from "@/lib/homePrograms";

import "swiper/css";

/** how long the old tab's content takes to fade out before the new one fades in (ms) */
const FADE_OUT = 220;

/**
 * Home "Programs": tabs (Diploma / Short / Summer / Qualification) over a teal panel with the
 * type's text + Explore, and its courses as a card slider. Switching tabs cross-fades the
 * panel. `programs`: tabs + courses from Drupal (homeProgramsFromDrupal in lib/homePrograms.ts);
 * without it, the sample content of lib/homePrograms.ts.
 */
export default function ProgramsTabs({ programs }: { programs?: HomePrograms | null }) {
  const { locale } = useI18n();
  const data = useMemo(() => programs ?? getHomePrograms(locale), [programs, locale]);
  const [active, setActive] = useState(0); // highlighted tab
  const [shown, setShown] = useState(0); // tab whose content is in the panel
  const [fading, setFading] = useState(false);
  const fadeTimer = useRef(0);
  const uid = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const type = data.types[shown];

  const [swiper, setSwiper] = useState<SwiperType | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const syncEdges = (s: SwiperType) => setEdges({ start: s.isBeginning, end: s.isEnd });

  const select = (i: number) => {
    if (i === active) return;
    setActive(i);
    window.clearTimeout(fadeTimer.current);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(i);
      return;
    }
    // fade the old content out, then swap and fade the new one in
    setFading(true);
    fadeTimer.current = window.setTimeout(() => {
      setShown(i);
      setFading(false);
    }, FADE_OUT);
  };
  useEffect(() => () => window.clearTimeout(fadeTimer.current), []);

  // arrow keys move between tabs (Left/Right follow the reading direction)
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = data.types.length;
    const rtl = locale === "ar";
    let next = -1;
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = (active + 1) % n;
    if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = (active - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="home-programs">
      {/* tabs — they sit half over the top edge of the panel; the selected one joins it */}
      <div role="tablist" aria-label={data.heading} className="hp-tabs" onKeyDown={onKey}>
        {data.types.map((tp, i) => (
          <button
            key={tp.key}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${uid}-tab-${tp.key}`}
            aria-selected={i === active}
            aria-controls={`${uid}-panel`}
            tabIndex={i === active ? 0 : -1}
            className={`hp-tab ${i === active ? "is-active" : ""}`}
            onClick={() => select(i)}
          >
            {tp.tab}
          </button>
        ))}
      </div>

      {/* panel */}
      <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${type.key}`} className="hp-panel">
        <div key={type.key} className={`hp-panel-inner ${fading ? "is-fading" : ""}`}>
          <div className="hp-text">
            <h3 className="hp-title">{type.title}</h3>
            <p className="hp-desc">{type.description}</p>
            <Link href={type.href} className="hp-explore">
              {data.explore}
              <ArrowIcon />
            </Link>
          </div>

          <div className={`hp-slider ${edges.end ? "at-end" : ""}`}>
            <Swiper
              slidesPerView="auto"
              spaceBetween={10}
              grabCursor
              speed={500}
              onSwiper={(s) => {
                setSwiper(s);
                syncEdges(s);
              }}
              onSlideChange={syncEdges}
              onReachEnd={syncEdges}
              onReachBeginning={syncEdges}
              onResize={syncEdges}
              className="hp-swiper"
            >
              {type.cards.map((card) => (
                <SwiperSlide key={card.id} className="hp-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={card.image} alt="" className="hp-card-img" loading="lazy" draggable={false} />
                  <div className="hp-card-body">
                    <h4 className="hp-card-title">{card.title}</h4>
                    <p className="hp-card-meta">
                      <span>{card.field}</span>
                      <span>{card.duration}</span>
                    </p>
                    <Link href={card.href} className="hp-card-btn">
                      {data.explore}
                      <ArrowIcon />
                      <span className="sr-only">: {card.title}</span>
                    </Link>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* previous / next */}
            <div className="hp-nav">
              <button
                type="button"
                className="hp-nav-btn"
                aria-label={data.prev}
                disabled={edges.start}
                onClick={() => swiper?.slidePrev()}
              >
                <ArrowIcon back />
              </button>
              <button
                type="button"
                className="hp-nav-btn"
                aria-label={data.next}
                disabled={edges.end}
                onClick={() => swiper?.slideNext()}
              >
                <ArrowIcon />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ArrowIcon({ back = false }: { back?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={back ? "-scale-x-100 rtl:scale-x-100" : "rtl:-scale-x-100"}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
