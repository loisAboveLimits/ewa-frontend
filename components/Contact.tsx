"use client";

import Image from "next/image";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useContactForm } from "@/components/contact/useContactForm";
import ConsentFields from "@/components/consent/ConsentFields";
import ThankYouDialog from "@/components/ui/ThankYouDialog";

export default function ContactForm() {
  const { t } = useI18n();
  const f = t.contact.form;

  const { values: formData, errors, status, sending, handleChange, handleSubmit, honeypotProps, consents, consentErrors, setConsent, thanks, thanksMessage, closeThanks } = useContactForm();
  const err = (name: keyof typeof errors) =>
    errors[name] ? <p id={`hc-${name}-err`} role="alert" className="mt-1 px-1 text-sm text-[#E2582B]">{errors[name]}</p> : null;
  const invalid = (name: keyof typeof errors) =>
    errors[name] ? { "aria-invalid": true, "aria-describedby": `hc-${name}-err` } : {};

  return (
    <>
    <ThankYouDialog open={thanks} message={thanksMessage} onClose={closeThanks} />
    <form
      onSubmit={handleSubmit}
      className="relative w-full max-w-4xl mx-auto"
    >
      {/* spam trap — hidden from people, bots fill it in */}
      <div className="absolute -start-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label>Website<input type="text" {...honeypotProps} /></label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Full Name */}
        <div>
          <input
            type="text"
            name="name"
            {...invalid("name")}
            value={formData.name}
            onChange={handleChange}
            placeholder={f.fullName}
            aria-label={f.fullName}
            autoComplete="name"
            maxLength={255}
            className="w-full px-4 py-3 border  rounded-lg"
            required
          />
          {err("name")}
        </div>

        {/* Email */}
        <div>
          <input
            type="email"
            name="email"
            {...invalid("email")}
            value={formData.email}
            onChange={handleChange}
            placeholder={f.email}
            aria-label={f.email}
            autoComplete="email"
            className="w-full px-4 py-3 border  rounded-lg"
            required
          />
          {err("email")}
        </div>

        {/* Phone */}
        <div>
          <input
            type="tel"
            name="phone"
            {...invalid("phone")}
            value={formData.phone}
            onChange={handleChange}
            placeholder={f.phoneAlt}
            aria-label={f.phoneAlt}
            autoComplete="tel"
            className="w-full px-4 py-3 border  rounded-lg"
            required
          />
          {err("phone")}
        </div>

        {/* Subject */}
        <div>
          <input
            type="text"
            name="subject"
            {...invalid("subject")}
            value={formData.subject}
            onChange={handleChange}
            placeholder={f.subject}
            aria-label={f.subject}
            maxLength={255}
            className="w-full px-4 py-3 border  rounded-lg"
            required
          />
          {err("subject")}
        </div>

        {/* Message */}
        <div className="md:col-span-2">
          <textarea
            name="message"
            {...invalid("message")}
            value={formData.message}
            onChange={handleChange}
            placeholder={f.comments}
            aria-label={f.comments}
            rows={5}
            className="w-full px-4 py-3 border  rounded-lg resize-none"
            required
          />
          {err("message")}
        </div>

        {/* consent checkboxes (Terms and Privacy required, marketing optional) */}
        <ConsentFields className="md:col-span-2" value={consents} onChange={setConsent} errors={consentErrors} />

        {/* errors of sending (a sent message opens the "thank you" pop-up) */}
        <p
          role="alert"
          aria-live="polite"
          className={`md:col-span-2 rounded-lg px-4 py-3 text-[15px]! ${status.kind === "error" ? "bg-[#fdeee8] text-[#E2582B]" : "sr-only"}`}
        >
          {status.kind === "error" ? status.message : ""}
        </p>

        {/* Submit */}
        <div className="md:col-span-2 flex justify-end">
          <button
            type="submit"
            disabled={sending}
            className="btn btn-transparent fnt-orange remPad font-bold disabled:opacity-60"
          >
            {sending ? status.message : t.common.submit}
            <Image src="/imgs/icons/icon-send-orange.png" alt="" width={30} height={30} className="mar-left-5 rtl-flip"/>
          </button>
        </div>

      </div>
    </form>
    </>
  );
}
