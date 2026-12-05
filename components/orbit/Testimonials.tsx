import type { ReactNode } from "react";
import OrbitShowcase, { type OrbitAction, type OrbitMember } from "./OrbitShowcase";
import TestimonialsSlider from "./TestimonialsSlider";

/**
 * Testimonials / team section — every caption (name, role, quote) is always visible:
 * - Phones, tablets and small laptops (< 1280px): swipeable card slider
 * - Large screens (≥ 1280px): the circle, standing still, with every member's caption card shown
 *   (as it looked on hover). Below 1280px the cards opening outward run into each other.
 */
export default function Testimonials({
  members,
  actions,
  center,
  label,
}: {
  members: OrbitMember[];
  actions?: OrbitAction[];
  center?: ReactNode;
  label?: string;
}) {
  return (
    <>
      <div className="xl:hidden">
        <TestimonialsSlider members={members} actions={actions} label={label} />
      </div>

      {/* overflow-x-clip: never let a caption card make the page scroll sideways */}
      <div className="hidden xl:block px-4 overflow-x-clip">
        <OrbitShowcase members={members} actions={actions} outerDuration={60} innerDuration={40} center={center} captionsVisible />
      </div>
    </>
  );
}
