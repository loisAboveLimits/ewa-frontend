"use client";

import { useId, useMemo, useRef, useState, type FormEvent } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Checkbox, DateInput, Panel, PhoneInput, SelectInput, TextInput } from "@/components/registration/ui";
import { COHORT, SECTORS, SPECIALIZATIONS } from "@/lib/companyNeeds";
import { fmt, type Localized } from "@/lib/i18n/config";
import ConsentFields from "@/components/consent/ConsentFields";
import ThankYouDialog from "@/components/ui/ThankYouDialog";
import { consentCopy, consentErrors, noConsents, type ConsentErrors, type ConsentKey, type Consents } from "@/lib/consent";

/** "thank you" pop-up after a request was sent */
const thanksText: Localized<string> = {
  en: "Thank you for your interest in partnering with Energy & Water Academy. Our partnerships team will contact you shortly.",
  ar: "شكرًا لاهتمامك بالشراكة مع أكاديمية الطاقة والمياه. سيتواصل معك فريق الشراكات قريبًا.",
};

type Picked = { key: string; men: number; women: number };
type Values = {
  company_name: string; sector: string; cr_number: string; city: string;
  contact_name: string; job_title: string; email: string; mobile: string;
  start_date: string; notes: string; consent: boolean;
};
type Errors = Partial<Record<keyof Values | "specializations" | "form", string>>;

const text: Localized<{
  steps: string[];
  company: string; contact: string; needs: string; details: string;
  companyName: string; sector: string; crNumber: string; city: string;
  contactName: string; jobTitle: string; email: string; mobile: string;
  needsHelp: string; pick: string; men: string; women: string; remove: string; less: string; more: string;
  trainees: string; cohorts: string; noneYet: string;
  startDate: string; notes: string; consent: string;
  summary: string; totalTrainees: string; specializationsCount: string;
  submit: string; sending: string;
  errors: { required: string; email: string; mobile: string; specializations: string; consent: string; failed: string; tooMany: string; closed: string; check: string };
  doneTitle: string; doneText: string; doneAgain: string; doneHome: string;
}> = {
  en: {
    steps: ["Company & contact details", "Specializations & numbers", "Send your request"],
    company: "Company information", contact: "Contact person", needs: "Required specializations", details: "Additional details",
    companyName: "Company name *", sector: "Sector *", crNumber: "CR number (optional)", city: "City / work location *",
    contactName: "Contact name *", jobTitle: "Job title *", email: "E-mail *", mobile: "Mobile *",
    needsHelp: "Choose one or more specializations, then set the number of men and women. Numbers go in cohorts of {cohort} trainees ({cohort}, {two}, {three}…).",
    pick: "Specializations", men: "Men", women: "Women", remove: "Remove {name}", less: "Fewer {who}", more: "More {who}",
    trainees: "{count} trainees", cohorts: "{count} cohorts", noneYet: "No specialization chosen yet. Choose from the list above.",
    startDate: "Preferred start date", notes: "Notes or special requirements (e.g. qualification, training location, employment after training)",
    consent: "I agree that the academy's partnerships team may contact me about this request.",
    summary: "Request summary", totalTrainees: "Total trainees", specializationsCount: "Specializations",
    submit: "Send request", sending: "Sending…",
    errors: {
      required: "Please fill in this field.", email: "Enter a valid e-mail address.", mobile: "Enter a 9-digit mobile number starting with 5.",
      specializations: "Choose at least one specialization.", consent: "Please agree so our team can contact you.",
      failed: "Your request couldn't be sent right now. Please try again in a few minutes.", tooMany: "Too many requests from your connection. Please try again later.",
      closed: "Requests are closed at the moment.", check: "Please check the highlighted fields.",
    },
    doneTitle: "Thank you, we've received your request",
    doneText: "Our partnerships team will review your company's needs and contact you soon to design the right program. A confirmation has been sent to your e-mail.",
    doneAgain: "Send another request", doneHome: "Back to home",
  },
  ar: {
    steps: ["بيانات الشركة والتواصل", "التخصصات والعدد", "إرسال الطلب"],
    company: "بيانات الشركة", contact: "بيانات التواصل", needs: "التخصصات المطلوبة", details: "تفاصيل إضافية",
    companyName: "اسم الشركة *", sector: "القطاع *", crNumber: "رقم السجل التجاري (اختياري)", city: "المدينة / مقر العمل *",
    contactName: "اسم المسؤول *", jobTitle: "المسمى الوظيفي *", email: "البريد الإلكتروني *", mobile: "رقم الجوال *",
    needsHelp: "اختر تخصصًا أو أكثر، ثم حدّد عدد الذكور والإناث. يُحدَّد العدد بمضاعفات {cohort} متدربًا ({cohort}، {two}، {three}…) لكل فئة.",
    pick: "التخصصات", men: "ذكور", women: "إناث", remove: "إزالة {name}", less: "تقليل {who}", more: "زيادة {who}",
    trainees: "المتدربون: {count}", cohorts: "الدفعات: {count}", noneYet: "لم يتم اختيار أي تخصص بعد. اختر من القائمة أعلاه.",
    startDate: "موعد البدء المفضّل", notes: "ملاحظات أو متطلبات خاصة (مثال: متطلبات المؤهل، موقع التدريب، التوظيف بعد التدريب)",
    consent: "أوافق على تواصل فريق الشراكات في الأكاديمية معي بخصوص هذا الطلب.",
    summary: "ملخص الطلب", totalTrainees: "إجمالي المتدربين", specializationsCount: "عدد التخصصات",
    submit: "إرسال الطلب", sending: "جارٍ الإرسال…",
    errors: {
      required: "يرجى تعبئة هذا الحقل.", email: "أدخل بريدًا إلكترونيًا صحيحًا.", mobile: "أدخل رقم جوال من 9 أرقام يبدأ بـ 5.",
      specializations: "اختر تخصصًا واحدًا على الأقل.", consent: "يرجى الموافقة ليتمكن فريقنا من التواصل معك.",
      failed: "تعذّر إرسال طلبك الآن. يرجى المحاولة بعد دقائق.", tooMany: "طلبات كثيرة من اتصالك. يرجى المحاولة لاحقًا.",
      closed: "استقبال الطلبات مغلق حاليًا.", check: "يرجى مراجعة الحقول المحددة.",
    },
    doneTitle: "شكرًا لك، استلمنا طلبك",
    doneText: "سيراجع فريق الشراكات احتياج شركتك ويتواصل معك قريبًا لتصميم البرنامج المناسب. أرسلنا تأكيدًا إلى بريدك الإلكتروني.",
    doneAgain: "إرسال طلب آخر", doneHome: "العودة إلى الرئيسية",
  },
};

const empty: Values = { company_name: "", sector: "", cr_number: "", city: "", contact_name: "", job_title: "", email: "", mobile: "", start_date: "", notes: "", consent: false };

/** Number stepper in cohorts of 15. */
function Stepper({ label, value, onChange, lessLabel, moreLabel }: { label: string; value: number; onChange: (v: number) => void; lessLabel: string; moreLabel: string }) {
  const id = useId();
  return (
    <div className="cn-stepper">
      <span id={id} className="cn-stepper-label">{label}</span>
      <div className="cn-stepper-row" role="group" aria-labelledby={id}>
        <button type="button" onClick={() => onChange(Math.max(0, value - COHORT))} disabled={value === 0} aria-label={lessLabel}>−</button>
        <output aria-live="polite">{value}</output>
        <button type="button" onClick={() => onChange(Math.min(990, value + COHORT))} aria-label={moreLabel}>+</button>
      </div>
    </div>
  );
}

type Copy = (typeof text)["en"];

/** Live totals: sticky beside the form on large screens, above the submit button on phones and tablets. */
function Summary({ c, totals, count, className = "" }: { c: Copy; totals: { men: number; women: number; all: number; cohorts: number }; count: number; className?: string }) {
  return (
    <div className={`cn-summary ${className}`}>
      <h3>{c.summary}</h3>
      <div className="cn-summary-total">
        <span>{c.totalTrainees}</span>
        <strong aria-live="polite">{totals.all}</strong>
        <small>{fmt(c.cohorts, { count: totals.cohorts })}</small>
      </div>
      <dl className="cn-summary-split">
        <div><dt>{c.men}</dt><dd>{totals.men}</dd></div>
        <div><dt>{c.women}</dt><dd>{totals.women}</dd></div>
      </dl>
      <p className="cn-summary-count"><span>{c.specializationsCount}</span><strong>{count}</strong></p>
    </div>
  );
}

/**
 * Company Needs form (/sponsors): company and contact details, the specializations with the
 * number of men and women (cohorts of 15), and a live summary. Sent to Drupal through /api/company-needs.
 */
export default function CompanyNeedsForm() {
  const { locale } = useI18n();
  const c = text[locale];
  const [values, setValues] = useState<Values>(empty);
  const [picked, setPicked] = useState<Picked[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [thanks, setThanks] = useState(false);
  const [consents, setConsents] = useState<Consents>(noConsents);
  const [consentErrs, setConsentErrs] = useState<ConsentErrors>({});
  const setConsent = (key: ConsentKey, checked: boolean) => {
    setConsents((p) => ({ ...p, [key]: checked }));
    if (key !== "marketing") setConsentErrs((p) => ({ ...p, [key]: undefined }));
  };
  const [website, setWebsite] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const notesId = useId();

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));
  };
  const toggle = (key: string) => {
    setPicked((list) => (list.some((p) => p.key === key) ? list.filter((p) => p.key !== key) : [...list, { key, men: COHORT, women: 0 }]));
    setErrors((e) => ({ ...e, specializations: undefined }));
  };
  const update = (key: string, field: "men" | "women", value: number) =>
    setPicked((list) => list.map((p) => (p.key === key ? { ...p, [field]: value } : p)));

  const totals = useMemo(() => {
    const men = picked.reduce((n, p) => n + p.men, 0);
    const women = picked.reduce((n, p) => n + p.women, 0);
    return { men, women, all: men + women, cohorts: Math.floor((men + women) / COHORT) };
  }, [picked]);

  const validate = (): Errors => {
    const e: Errors = {};
    for (const key of ["company_name", "sector", "city", "contact_name", "job_title"] as const) {
      if (!values[key].trim()) e[key] = c.errors.required;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) e.email = c.errors.email;
    if (!/^5\d{8}$/.test(values.mobile)) e.mobile = c.errors.mobile;
    if (!picked.some((p) => p.men + p.women > 0)) e.specializations = c.errors.specializations;
    if (!values.consent) e.consent = c.errors.consent;
    return e;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validate();
    const missing = consentErrors(consents, consentCopy[locale].required);
    setConsentErrs(missing);
    if (Object.keys(found).length || Object.keys(missing).length) {
      setErrors({ ...found, form: c.errors.check });
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[aria-invalid='true'], .cn-pick[aria-invalid='true']")?.focus());
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/company-needs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, specializations: picked.filter((p) => p.men + p.women > 0), consents, lang: locale, website }),
      });
      if (res.ok) {
        // "thank you" pop-up; the form starts again empty underneath
        setValues(empty);
        setPicked([]);
        setConsents(noConsents);
        setErrors({});
        setSending(false);
        setThanks(true);
        return;
      }
      const result = await res.json().catch(() => ({}));
      if (res.status === 400 && result.fields) {
        const fieldErrors: Errors = {};
        const fieldKeys = Object.keys(result.fields as Record<string, string>);
        setConsentErrs({
          terms: fieldKeys.includes("consent_terms") ? consentCopy[locale].required : undefined,
          privacy: fieldKeys.includes("consent_privacy") ? consentCopy[locale].required : undefined,
        });
        for (const key of fieldKeys.filter((k) => !k.startsWith("consent_"))) {
          fieldErrors[key as keyof Errors] = key === "specializations" ? c.errors.specializations : key === "mobile" ? c.errors.mobile : key === "email" ? c.errors.email : key === "consent" ? c.errors.consent : c.errors.required;
        }
        setErrors({ ...fieldErrors, form: c.errors.check });
      }
      else {
        setErrors({ form: res.status === 429 ? c.errors.tooMany : res.status === 403 ? c.errors.closed : c.errors.failed });
      }
    } catch {
      setErrors({ form: c.errors.failed });
    }
    setSending(false);
  };

  const summary = { c, totals, count: picked.length };

  const two = COHORT * 2;
  const three = COHORT * 3;

  return (
    <div className="cn-layout">
      <ThankYouDialog open={thanks} message={thanksText[locale]} onClose={() => setThanks(false)} />
      <form ref={formRef} onSubmit={submit} noValidate className="cn-form">
        {/* steps */}
        <ol className="cn-steps" aria-hidden>
          {c.steps.map((s, i) => (
            <li key={s}><span>{i + 1}</span>{s}</li>
          ))}
        </ol>

        <Panel bubbles="top">
          {/* 1 company */}
          <section aria-labelledby="cn-company" className="cn-section">
            <h2 id="cn-company" className="cn-h"><span>1</span>{c.company}</h2>
            <div className="cn-grid">
              <TextInput label={c.companyName} value={values.company_name} onChange={(e) => set("company_name", e.target.value)} error={errors.company_name} autoComplete="organization" maxLength={200} />
              <SelectInput label={c.sector} value={values.sector} onChange={(v) => set("sector", v)} options={SECTORS.map((s) => ({ value: s.key, label: locale === "ar" ? s.ar : s.en }))} error={errors.sector} />
              <TextInput label={c.crNumber} value={values.cr_number} onChange={(e) => set("cr_number", e.target.value.replace(/[^\d]/g, ""))} inputMode="numeric" maxLength={20} />
              <TextInput label={c.city} value={values.city} onChange={(e) => set("city", e.target.value)} error={errors.city} autoComplete="address-level2" maxLength={120} />
            </div>
          </section>

          {/* 2 contact */}
          <section aria-labelledby="cn-contact" className="cn-section">
            <h2 id="cn-contact" className="cn-h"><span>2</span>{c.contact}</h2>
            <div className="cn-grid">
              <TextInput label={c.contactName} value={values.contact_name} onChange={(e) => set("contact_name", e.target.value)} error={errors.contact_name} autoComplete="name" maxLength={150} />
              <TextInput label={c.jobTitle} value={values.job_title} onChange={(e) => set("job_title", e.target.value)} error={errors.job_title} autoComplete="organization-title" maxLength={150} />
              <TextInput label={c.email} type="email" value={values.email} onChange={(e) => set("email", e.target.value)} error={errors.email} autoComplete="email" dir="ltr" maxLength={200} />
              <PhoneInput label={c.mobile} value={values.mobile} onChange={(v) => set("mobile", v)} error={errors.mobile} />
            </div>
          </section>

          {/* 3 specializations */}
          <section aria-labelledby="cn-needs" className="cn-section">
            <h2 id="cn-needs" className="cn-h"><span>3</span>{c.needs}</h2>
            <p className="cn-help">
              <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9.5" /><path d="M12 11v6M12 7.5v.5" /></svg>
              {fmt(c.needsHelp, { cohort: COHORT, two, three })}
            </p>
            <fieldset>
              <legend className="sr-only">{c.pick}</legend>
              <div className="cn-picks">
                {SPECIALIZATIONS.map((s) => {
                  const on = picked.some((p) => p.key === s.key);
                  return (
                    <label key={s.key} className={`cn-pick${on ? " is-on" : ""}`} aria-invalid={!!errors.specializations}>
                      <input type="checkbox" checked={on} onChange={() => toggle(s.key)} />
                      <span className="cn-pick-check" aria-hidden>
                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
                      </span>
                      <span className="cn-pick-text">
                        <strong>{locale === "ar" ? s.ar : s.en}</strong>
                        <small>{locale === "ar" ? s.trackAr : s.trackEn}</small>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            {errors.specializations && <p role="alert" className="cn-error">{errors.specializations}</p>}

            {picked.length === 0 ? (
              <p className="cn-empty">{c.noneYet}</p>
            ) : (
              <ul className="cn-rows">
                {picked.map((p) => {
                  const s = SPECIALIZATIONS.find((x) => x.key === p.key)!;
                  const name = locale === "ar" ? s.ar : s.en;
                  const total = p.men + p.women;
                  return (
                    <li key={p.key} className="cn-row">
                      <div className="cn-row-name">
                        <strong>{name}</strong>
                        <small>{fmt(c.trainees, { count: total })} · {fmt(c.cohorts, { count: Math.floor(total / COHORT) })}</small>
                      </div>
                      <div className="cn-row-steppers">
                        <Stepper label={c.men} value={p.men} onChange={(v) => update(p.key, "men", v)} lessLabel={fmt(c.less, { who: `${c.men} · ${name}` })} moreLabel={fmt(c.more, { who: `${c.men} · ${name}` })} />
                        <Stepper label={c.women} value={p.women} onChange={(v) => update(p.key, "women", v)} lessLabel={fmt(c.less, { who: `${c.women} · ${name}` })} moreLabel={fmt(c.more, { who: `${c.women} · ${name}` })} />
                      </div>
                      <button type="button" className="cn-remove" onClick={() => toggle(p.key)} aria-label={fmt(c.remove, { name })}>
                        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* 4 details */}
          <section aria-labelledby="cn-details" className="cn-section">
            <h2 id="cn-details" className="cn-h"><span>4</span>{c.details}</h2>
            <div className="cn-grid">
              <DateInput label={c.startDate} value={values.start_date} onChange={(v) => set("start_date", v)} />
              <div className="cn-span">
                <label htmlFor={notesId} className="sr-only">{c.notes}</label>
                <textarea id={notesId} rows={4} maxLength={3000} value={values.notes} onChange={(e) => set("notes", e.target.value)} placeholder={c.notes} className="cn-textarea" />
              </div>
            </div>
          </section>

          {/* honeypot: hidden from people, filled in by bots */}
          <div aria-hidden className="absolute -start-[9999px] h-0 w-0 overflow-hidden">
            <label>Website <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
          </div>

          <Summary {...summary} className="lg:hidden mt-8" />

          <div className="mt-8">
            <Checkbox checked={values.consent} onChange={(v) => set("consent", v)} error={errors.consent}>{c.consent}</Checkbox>
            <ConsentFields className="mt-3" value={consents} onChange={setConsent} errors={consentErrs} />
          </div>
          {errors.form && <p role="alert" className="cn-error mt-5">{errors.form}</p>}
          <div className="mt-6">
            <button type="submit" disabled={sending} className="sponsors-cta cn-btn">
              {sending ? c.sending : c.submit}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </Panel>
      </form>

      <aside className="cn-aside" aria-label={c.summary}>
        <Summary {...summary} />
      </aside>
    </div>
  );
}
