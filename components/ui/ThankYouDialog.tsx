"use client";

import { useEffect, useId, useRef } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { Localized } from "@/lib/i18n/config";

const copy: Localized<{ title: string; close: string }> = {
  en: { title: "Thank you!", close: "Close" },
  ar: { title: "شكرًا لك!", close: "إغلاق" },
};

/**
 * "Thank you" pop-up after a form is sent (contact, sponsors). A native <dialog>: it keeps the
 * keyboard inside while open, closes with Esc, the Close button or a click outside the card, and
 * gives focus back to the page. Styles: .ty-* in app/custom.css.
 */
export default function ThankYouDialog({ open, message, onClose }: { open: boolean; message: string; onClose: () => void }) {
  const { locale } = useI18n();
  const c = copy[locale];
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const textId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="ty-dialog"
      aria-labelledby={titleId}
      aria-describedby={textId}
      onClose={onClose}
      onClick={(e) => {
        // a click on the dimmed backdrop (outside the card) closes it
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ty-card">
        <span className="ty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h2 id={titleId} className="ty-title">{c.title}</h2>
        <p id={textId} className="ty-text">{message}</p>
        <button type="button" className="ty-close" onClick={onClose} autoFocus>
          {c.close}
        </button>
      </div>
    </dialog>
  );
}
