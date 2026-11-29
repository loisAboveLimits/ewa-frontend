"use client";

import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Keyboard } from "swiper/modules";
import { PersonPanel, type Director } from "@/components/directors/Directors";

import "swiper/css";
import panel from "./Directors.module.css";
import styles from "./Management.module.css";

/**
 * Our Management: a loop of tall portrait cards that keeps moving slowly, with the cards fading
 * into white at both sides. Hover (or keyboard focus) shows the name and position — same panel
 * as the Board of Directors and the Media Center / Success Stories sliders. Drag to browse.
 */
export default function ManagementSlider({ people }: { people: Director[] }) {
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  if (!people.length) return null;
  // loop mode needs more slides than are visible — repeat the list
  const slides = Array.from({ length: Math.max(2, Math.ceil(12 / people.length)) }, () => people).flat();

  return (
    <div className={styles.strip}>
      <Swiper
        key={reduceMotion ? "still" : "moving"}
        modules={[Autoplay, Keyboard]}
        loop
        grabCursor
        centeredSlides
        speed={700}
        spaceBetween={12}
        slidesPerView={1.7}
        keyboard={{ enabled: true, onlyInViewport: true }}
        autoplay={reduceMotion ? false : { delay: 3200, disableOnInteraction: false, pauseOnMouseEnter: true }}
        breakpoints={{
          480: { slidesPerView: 2.5 },
          768: { slidesPerView: 3.6, spaceBetween: 14 },
          1024: { slidesPerView: 4.6, spaceBetween: 16 },
          1440: { slidesPerView: 5.6, spaceBetween: 16 },
        }}
        onSliderMove={(s) => s.el.classList.add(panel.dragging)}
        onTouchEnd={(s) => s.el.classList.remove(panel.dragging)}
        className={styles.swiper}
      >
        {slides.map((p, i) => {
          const copy = i >= people.length;
          return (
            <SwiperSlide key={i} aria-hidden={copy || undefined}>
              <div className={`${styles.card} ${panel.host}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.src}
                  alt={copy ? "" : [p.name, p.position].filter(Boolean).join(", ")}
                  className={`${panel.img} no-flip`}
                  draggable={false}
                />
                {p.name && <PersonPanel person={p} />}
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
}
