"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Stepper from "./Stepper";
import { Panel } from "./ui";
import PersonalInfoStep from "./steps/PersonalInfoStep";
import AcademicInfoStep from "./steps/AcademicInfoStep";
import EligibilityStep from "./steps/EligibilityStep";
import ConfirmationStep from "./steps/ConfirmationStep";
import {
  initialData,
  validateAcademic,
  validateEmployment,
  validatePersonal,
  type Errors,
  type RegistrationData,
} from "@/lib/registration";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { Dictionary } from "@/lib/i18n/dictionaries";

/* Registration creates a new trainee account only (courses are applied for later, signed in,
   from the Trainee Dashboard: /portals/dashboard/apply). One screen per stepper step. */
const STEPS = ["personal", "academic", "eligibility", "done"] as const;
type StepKey = (typeof STEPS)[number];

const PHASE: Record<StepKey, number> = {
  // current step = half ring, finished steps = full ring
  personal: 0, // Register
  academic: 1, // Apply
  eligibility: 2, // Confirmation (last screen, sends the registration)
  // registration completed: every step finished
  done: 3,
};

const VALIDATORS: Partial<Record<StepKey, (d: RegistrationData, m: Dictionary["registration"]["errors"]) => Errors>> = {
  personal: validatePersonal,
  academic: validateAcademic,
  eligibility: validateEmployment,
};

export type StepProps = {
  data: RegistrationData;
  errors: Errors;
  update: <K extends keyof RegistrationData>(key: K, value: RegistrationData[K]) => void;
  onBack?: () => void;
  submitting?: boolean;
  /** problem sending the registration (shown above the submit button) */
  submitError?: string;
  signInHref?: string;
};

const STORAGE_KEY = "ewa-registration-draft";

export default function RegistrationForm({ signInHref = "/login", homeHref = "/" }: { signInHref?: string; homeHref?: string }) {
  const { t, locale } = useI18n();
  const [step, setStep] = useState<StepKey>("personal");
  /** Drupal account state after submitting: active (can sign in) or pending (admin approval) */
  const [accountStatus, setAccountStatus] = useState<"active" | "pending" | undefined>(undefined);
  const [data, setData] = useState<RegistrationData>(initialData);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | undefined>(undefined);
  const topRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  /* dev only: jump straight to a screen to check its look, e.g. /join/registration?step=eligibility */
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const s = new URLSearchParams(window.location.search).get("step") as StepKey | null;
    if (s && STEPS.includes(s)) setStep(s);
  }, []);

  /* restore / persist a draft so a refresh doesn't wipe the form */
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      // passwords are never kept in the draft
      if (raw) setData({ ...initialData, ...JSON.parse(raw), password: "", passwordConfirm: "" });
    } catch {}
  }, []);
  useEffect(() => {
    try {
      const { password: _p, passwordConfirm: _c, ...draft } = data;
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {}
  }, [data]);

  /* scroll to the top of the form when the step changes */
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  const update: StepProps["update"] = (key, value) => {
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const goBack = () => {
    const i = STEPS.indexOf(step);
    if (i > 0) {
      setErrors({});
      setStep(STEPS[i - 1]);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const validate = VALIDATORS[step];
    const found = validate ? validate(data, t.registration.errors) : {};
    if (Object.keys(found).length) {
      setErrors(found);
      // focus the first invalid field
      requestAnimationFrame(() => {
        topRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      });
      return;
    }
    setErrors({});

    if (step === "eligibility") {
      setSubmitError(undefined);
      setSubmitting(true);
      const m = t.registration.errors;
      try {
        const result = await submitApplication(data, locale);
        if (result.ok) {
          sessionStorage.removeItem(STORAGE_KEY);
          setData(initialData);
          setAccountStatus(result.status);
          setStep("done");
          return;
        }
        // problems with the account details → back to step 1 with the message on the field
        const personal: Errors = {};
        if (result.error === "nationalId_taken") personal.nationalId = m.nationalIdTaken;
        else if (result.error === "email_taken") personal.email = m.emailTaken;
        else if (result.error === "invalid") {
          const f = result.fields ?? {};
          if (f.nationalId) personal.nationalId = m.nationalId;
          if (f.email) personal.email = m.email;
          if (f.password) personal.password = m.password;
          if (f.firstName) personal.firstName = m.firstName;
          if (f.lastName) personal.lastName = m.lastName;
        }
        if (Object.keys(personal).length) {
          setErrors(personal);
          setStep("personal");
          requestAnimationFrame(() => topRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
          return;
        }
        setSubmitError(result.error === "closed" ? m.closed : result.error === "too_many" ? m.tooMany : m.submit);
      } catch {
        setSubmitError(m.submit);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setStep(STEPS[STEPS.indexOf(step) + 1]);
  };

  const stepProps: StepProps = {
    data,
    errors,
    update,
    onBack: step === "personal" ? undefined : goBack,
    submitting,
    submitError,
    signInHref,
  };

  return (
    <div ref={topRef} className="scroll-mt-28 mx-auto w-full max-w-[1070px]">
      <Stepper current={PHASE[step]} className="mb-10 md:mb-14" />

      {step === "done" ? (
        <ConfirmationStep homeHref={homeHref} status={accountStatus} signInHref={signInHref} />
      ) : (
        <form noValidate onSubmit={handleSubmit}>
          <Panel bubbles="bottom">
            {step === "personal" && <PersonalInfoStep {...stepProps} />}
            {step === "academic" && <AcademicInfoStep {...stepProps} />}
            {step === "eligibility" && <EligibilityStep {...stepProps} />}
          </Panel>
        </form>
      )}
    </div>
  );
}

type SubmitResult =
  | { ok: true; status: "active" | "pending" }
  | { ok: false; error: string; fields?: Partial<Record<keyof RegistrationData, string>> };

/** Creates the trainee's Drupal account (app/api/auth/register/route.ts → Drupal ewa_content_api). */
async function submitApplication(data: RegistrationData, lang: string): Promise<SubmitResult> {
  // courses are not part of registration any more (signed-in trainees apply from the dashboard)
  const { passwordConfirm: _c, courses: _courses, ...payload } = data;
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, lang }),
  });
  const body = await res.json().catch(() => ({}));
  if (res.ok) return { ok: true, status: body.status === "active" ? "active" : "pending" };
  return { ok: false, error: String(body.error ?? "unavailable"), fields: body.fields };
}
