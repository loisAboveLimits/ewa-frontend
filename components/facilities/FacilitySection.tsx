import type { ReactNode } from "react";
import FacilitySlider, { type SlideImage } from "./FacilitySlider";

type Props = {
  id: string;
  title: string;
  images: SlideImage[];
  children: ReactNode;
  /**
   * "left" = slider on the start side, text on the end side. "right" = the opposite.
   * (start = left in English, right in Arabic — the grid mirrors automatically.)
   */
  imageSide?: "left" | "right";
  priority?: boolean;
};

export default function FacilitySection({ id, title, images, children, imageSide = "left", priority }: Props) {
  const imageRight = imageSide === "right";

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28">
      {/* grid-cols-1 + min-w-0: without them the single mobile column grows to the width of
          the Swiper track (all slides side by side) and the page becomes thousands of px wide */}
      <div className="grid grid-cols-1 items-start gap-6 md:gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-14">
        {/* slider – always first on mobile */}
        <div className={`min-w-0 lg:col-span-7 ${imageRight ? "lg:order-2" : "lg:order-1"}`}>
          <FacilitySlider images={images} side={imageSide} priority={priority} label={title} />
        </div>

        {/* text */}
        <div className={`min-w-0 lg:col-span-5 lg:pt-2 ${imageRight ? "lg:order-1" : "lg:order-2"}`}>
          {/* always on the text's starting side: left in English, right in Arabic */}
          <h2
            id={`${id}-title`}
            className="text-[28px] md:text-[35px] fnt-green font-bold text-start"
          >
            {title}
          </h2>
          <div
            className={
              "mt-3 md:mt-4 space-y-4 text-[17px]! md:text-[20px]! fnt-green " +
              "[&_ul]:list-disc [&_ul]:ps-5 [&_ul]:space-y-0.5 [&_ul]:text-start " +
              "[&_ol]:list-decimal [&_ol]:ps-5 [&_ol]:space-y-2"
            }
          >
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
