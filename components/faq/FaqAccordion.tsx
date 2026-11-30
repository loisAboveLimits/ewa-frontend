"use client";

import { useState } from "react";
import Link from "@/components/i18n/Link";
import { pagePaths } from "@/lib/pages";
import type { FaqItem } from "@/lib/faq";

/**
 * FAQ list: one answer open at a time (the first one to start with), smooth height animation.
 * Closed: light teal with teal text; open: teal box with white text, like the site's .box-green.
 * Styles: .faq-* in app/custom.css.
 */
export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="faq-list">
      {items.map((item) => {
        const isOpen = open === item.id;
        const buttonId = `faq-q-${item.id}`;
        const panelId = `faq-a-${item.id}`;

        return (
          <div key={item.id} id={item.id} className={`faq-item ${isOpen ? "is-open" : ""}`}>
            <h3>
              <button
                id={buttonId}
                type="button"
                className="faq-question"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : item.id)}
              >
                <span>{item.question}</span>
                <span className="faq-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </button>
            </h3>

            {/* grid-rows trick: smooth height animation */}
            <div id={panelId} role="region" aria-labelledby={buttonId} className="faq-panel" inert={!isOpen}>
              <div className="faq-panel-inner">
                <div className="faq-answer">
                  {item.answer.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                  {item.list && (
                    <ul>
                      {item.list.map((li, i) => (
                        <li key={i}>{li}</li>
                      ))}
                    </ul>
                  )}
                  {item.link && (
                    <Link href={pagePaths[item.link.page]} className="faq-link">
                      {item.link.label}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
