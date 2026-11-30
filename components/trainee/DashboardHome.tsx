import Image from "next/image";
import Link from "@/components/i18n/Link";
import { ConfirmSeatButton } from "@/components/trainee/ApplicationActions";
import type { Application } from "@/lib/applications";
import { isDashboardLocked, type DrupalUser } from "@/lib/auth";
import { fmt, formatDate, type Locale, type Localized } from "@/lib/i18n/config";
import { pagePaths } from "@/lib/pages";

const copy: Localized<{
  submittedTitle: string;
  submittedText: string;
  myApplications: string;
  status: Record<Application["status"], string>;
  intake: string;
  steps: { submitted: string; review: string; reviewNote: string; decision: string; decisionNote: string };
  today: string;
  congratsBy: string;
  congrats: string;
  seatConfirmed: string;
  rejectedText: string;
  emptyTitle: string;
  emptyText: string;
  unavailable: string;
  applyTitle: string;
  applyText: string;
  applyCta: string;
  account: string;
  email: string;
  mobile: string;
  editDetails: string;
  logOut: string;
  incompleteTitle: string;
  incompleteText: string;
  incompleteCta: string;
  /** account status while no application is approved (the dashboard stays locked) */
  reviewTitle: string;
  reviewText: string;
  rejectedTitle: string;
  rejectedStatusText: string;
  contactSupport: string;
  lockedHint: string;
  lockedNote: string;
  applyFirst: string;
}> = {
  en: {
    submittedTitle: "Application submitted.",
    submittedText: "We received your request {program}. If your application status changes, it will be updated here.",
    myApplications: "My Applications",
    status: { under_review: "Under Review", accepted: "Accepted!", rejected: "Rejected" },
    intake: "Intake {date}",
    steps: { submitted: "Submitted", review: "Under review", reviewNote: "In progress", decision: "Decision", decisionNote: "Pending" },
    today: "Today",
    congratsBy: "Congratulations! Confirm your seat before {date}.",
    congrats: "Congratulations! Please confirm your seat.",
    seatConfirmed: "Your seat is confirmed. We look forward to seeing you!",
    rejectedText: "This time we could not offer you a place. You can apply to other programs.",
    emptyTitle: "You haven't applied to a program yet",
    emptyText: "Choose a program that suits you and send your application. It only takes a minute.",
    unavailable: "Your applications can't be loaded right now. Please try again in a few minutes.",
    applyTitle: "Apply to another program",
    applyText: "You can send more than one application.",
    applyCta: "Apply to another program",
    account: "My account",
    email: "Email",
    mobile: "Mobile",
    editDetails: "Edit details",
    logOut: "Log out",
    incompleteTitle: "Your profile is incomplete!",
    incompleteText: "Please complete your profile details so you can confirm your applications.",
    incompleteCta: "Complete my profile",
    reviewTitle: "Your account is under review",
    reviewText: "Your account is active, but you'll be able to use your dashboard only once the admissions team approves your application. Apply to a program to send your application.",
    rejectedTitle: "Your application was not accepted",
    rejectedStatusText: "Unfortunately your application wasn't accepted. If you have any questions, please contact our support team.",
    contactSupport: "Contact Support",
    lockedHint: "Available once your application is approved",
    lockedNote: "You'll be able to use your dashboard as soon as it's approved.",
    applyFirst: "Apply to a program",
  },
  ar: {
    submittedTitle: "تم إرسال الطلب.",
    submittedText: "استلمنا طلبك {program}. إذا تغيّرت حالة طلبك فسيتم تحديثها هنا.",
    myApplications: "طلباتي",
    status: { under_review: "قيد المراجعة", accepted: "مقبول!", rejected: "غير مقبول" },
    intake: "الدفعة القادمة {date}",
    steps: { submitted: "تم الإرسال", review: "قيد المراجعة", reviewNote: "جارٍ العمل عليه", decision: "القرار", decisionNote: "بانتظار القرار" },
    today: "اليوم",
    congratsBy: "تهانينا! أكّد مقعدك قبل {date}.",
    congrats: "تهانينا! يرجى تأكيد مقعدك.",
    seatConfirmed: "تم تأكيد مقعدك. نتطلع لرؤيتك!",
    rejectedText: "لم نتمكن هذه المرة من تقديم مقعد لك. يمكنك التقديم على برامج أخرى.",
    emptyTitle: "لم تتقدّم على أي برنامج بعد",
    emptyText: "اختر البرنامج المناسب لك وأرسل طلبك، الأمر لا يستغرق سوى دقيقة.",
    unavailable: "تعذّر تحميل طلباتك الآن. يرجى المحاولة مرة أخرى بعد دقائق.",
    applyTitle: "قدّم على برنامج آخر",
    applyText: "يمكنك إرسال أكثر من طلب.",
    applyCta: "قدّم على برنامج آخر",
    account: "حسابي",
    email: "البريد الإلكتروني",
    mobile: "الجوال",
    editDetails: "تعديل البيانات",
    logOut: "تسجيل الخروج",
    incompleteTitle: "ملفك الشخصي غير مكتمل!",
    incompleteText: "يرجى إكمال بيانات ملفك الشخصي حتى تتمكن من تأكيد طلباتك.",
    incompleteCta: "إكمال ملفي",
    reviewTitle: "حسابك قيد المراجعة",
    reviewText: "حسابك مفعّل، لكن لن تتمكن من استخدام لوحة التحكم إلا بعد أن يقبل فريق القبول طلبك. قدّم على برنامج لإرسال طلبك.",
    rejectedTitle: "لم يتم قبول طلبك",
    rejectedStatusText: "نأسف، لم يتم قبول طلبك. إذا كانت لديك أي استفسارات، يرجى التواصل مع فريق الدعم.",
    contactSupport: "تواصل مع الدعم",
    lockedHint: "متاح بعد قبول طلبك",
    lockedNote: "ستتمكن من استخدام لوحة التحكم فور قبوله.",
    applyFirst: "قدّم على برنامج",
  },
};

function StatusIcon({ rejected = false }: { rejected?: boolean }) {
  return (
    <span aria-hidden className="app-status-icon">
      {rejected ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 7v6M12 16.5v.5" /><circle cx="12" cy="12" r="9.5" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9.5" /><path d="M12 7v5l3 2" /></svg>
      )}
    </span>
  );
}

/** "5XXXXXXXX" → "+966 5X XXX XXXX" */
const formatMobile = (mobile?: string | null) =>
  mobile && /^5\d{8}$/.test(mobile) ? `+966 ${mobile.slice(0, 2)} ${mobile.slice(2, 5)} ${mobile.slice(5)}` : mobile || "";

/** Same calendar day in Saudi Arabia → "Today", otherwise the date. */
function submittedOn(iso: string, locale: Locale, today: string) {
  const day = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(d);
  return day(new Date(iso)) === day(new Date()) ? today : formatDate(iso, locale);
}

/** Pale circles in the end corner of each application card. */
function Bubbles() {
  return (
    <svg aria-hidden viewBox="0 0 220 190" className="app-bubbles rtl:-scale-x-100" preserveAspectRatio="xMaxYMax meet">
      <ellipse cx="190" cy="62" rx="72" ry="48" />
      <ellipse cx="118" cy="168" rx="96" ry="70" />
      <ellipse cx="214" cy="178" rx="40" ry="20" />
    </svg>
  );
}

function ApplicationCard({ app, locale }: { app: Application; locale: Locale }) {
  const c = copy[locale];
  const p = app.program;
  const meta = p ? [p.type, p.duration, p.intake && fmt(c.intake, { date: p.intake }), p.campus].filter(Boolean).join(" - ") : "";

  return (
    <article className="app-card" aria-labelledby={`app-${app.id}`}>
      <Bubbles />
      <div className="app-card-head">
        <h3 id={`app-${app.id}`} className="app-card-title">{p?.title ?? "—"}</h3>
        <span className="app-pill">{c.status[app.status]}</span>
      </div>
      {meta && <p className="app-meta">{meta}</p>}

      {app.status === "under_review" && (
        <ol className="app-steps">
          <li className="is-done">
            <span className="app-bar" aria-hidden />
            <strong>{c.steps.submitted}</strong>
            <span>{submittedOn(app.submitted, locale, c.today)}</span>
          </li>
          <li className="is-current" aria-current="step">
            <span className="app-bar" aria-hidden />
            <strong>{c.steps.review}</strong>
            <span>{c.steps.reviewNote}</span>
          </li>
          <li>
            <span className="app-bar" aria-hidden />
            <strong>{c.steps.decision}</strong>
            <span>{c.steps.decisionNote}</span>
          </li>
        </ol>
      )}

      {app.status === "accepted" && (
        app.seat_confirmed ? (
          <p className="app-foot-text app-confirmed">
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9.5" /><path d="m7.5 12.5 3 3 6-6.5" /></svg>
            {c.seatConfirmed}
          </p>
        ) : (
          <div className="app-foot">
            <p className="app-foot-text">{app.confirm_by ? fmt(c.congratsBy, { date: formatDate(app.confirm_by, locale) }) : c.congrats}</p>
            <ConfirmSeatButton id={app.id} />
          </div>
        )
      )}

      {app.status === "rejected" && <p className="app-foot-text">{c.rejectedText}</p>}
    </article>
  );
}

/**
 * Trainee Dashboard home: the trainee's applications (Drupal content type "Application", each
 * with the Status set by administrators), "Apply to another program", the account and the
 * profile reminder. apps = null when Drupal couldn't be reached.
 */
export default function DashboardHome({ user, apps, locale }: { user: DrupalUser; apps: Application[] | null; locale: Locale }) {
  const c = copy[locale];
  const latestReview = apps?.find((a) => a.status === "under_review");
  // no application approved yet (administrators: never locked): only this page can be used
  const locked = isDashboardLocked(user);
  const rejected = locked && user.application_status === "rejected";

  return (
    <div className="flex flex-col gap-10 md:gap-14">

      {/* account status while locked: every application rejected, or nothing applied to yet */}
      {rejected ? (
        <section role="status" aria-labelledby="status-title" className="app-status is-rejected">
          <StatusIcon rejected />
          <div className="min-w-0">
            <h2 id="status-title">{c.rejectedTitle}</h2>
            <p>{c.rejectedStatusText}</p>
            <Link href={pagePaths.contact} className="app-btn-orange app-btn-lg mt-5">{c.contactSupport}</Link>
          </div>
        </section>
      ) : locked && !latestReview ? (
        <section role="status" aria-labelledby="status-title" className="app-status">
          <StatusIcon />
          <div className="min-w-0">
            <h2 id="status-title">{c.reviewTitle}</h2>
            <p>{c.reviewText}</p>
          </div>
        </section>
      ) : null}

      {/* the latest application still under review */}
      {latestReview?.program && (
        <p role="status" className="app-notice">
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.5 11.2V12a8.5 8.5 0 1 1-5-7.75" /><path d="m20.5 5-8.5 8.5-2.5-2.5" /></svg>
          <span>
            <strong>{c.submittedTitle}</strong> {fmt(c.submittedText, { program: latestReview.program.title })}
            {locked && <> {c.lockedNote}</>}
          </span>
        </p>
      )}

      <div>
        <div className="app-heading">
          <Image src="/imgs/icons/title.svg" alt="" aria-hidden width={45} height={114} className="h-auto w-[22px] shrink-0 sm:w-[28px] lg:w-[34px]" />
          <h2>{c.myApplications}</h2>
        </div>

        <div className="app-grid">
          {/* applications */}
          <div className="flex min-w-0 flex-col gap-6 md:gap-8">
            {apps === null ? (
              <p role="status" className="app-card app-foot-text">{c.unavailable}</p>
            ) : apps.length === 0 ? (
              <div className="app-card">
                <Bubbles />
                <h3 className="app-card-title">{c.emptyTitle}</h3>
                <p className="app-meta">{c.emptyText}</p>
              </div>
            ) : (
              apps.map((app) => <ApplicationCard key={app.id} app={app} locale={locale} />)
            )}
          </div>

          {/* apply again, account, profile */}
          <aside className="flex min-w-0 flex-col gap-6 md:gap-8">
            <section className="app-side app-side-teal" aria-labelledby="apply-another">
              <h3 id="apply-another">{apps?.length === 0 ? c.applyFirst : c.applyTitle}</h3>
              <p>{c.applyText}</p>
              <Link href={pagePaths.programs} className="app-btn-orange app-btn-lg w-full">{apps?.length === 0 ? c.applyFirst : c.applyCta}</Link>
            </section>

            <section className="app-side app-side-account" aria-labelledby="my-account">
              <div className="app-account-body">
                <h3 id="my-account">{c.account}</h3>
                <dl>
                  <dt>{c.email}</dt>
                  <dd className="underline underline-offset-2 break-all">{user.mail}</dd>
                  {user.profile?.mobile && (
                    <>
                      <dt>{c.mobile}</dt>
                      <dd dir="ltr" className="text-start">{formatMobile(user.profile.mobile)}</dd>
                    </>
                  )}
                </dl>
              </div>
              <div className="app-account-links">
                {locked ? (
                  <span aria-disabled="true" title={c.lockedHint} className="app-link-locked">
                    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                    {c.editDetails}
                    <span className="sr-only"> ({c.lockedHint})</span>
                  </span>
                ) : (
                  <Link href={pagePaths.myProfile}>{c.editDetails}</Link>
                )}
                <form action="/api/auth/logout" method="post">
                  <input type="hidden" name="lang" value={locale} />
                  <button type="submit">{c.logOut}</button>
                </form>
              </div>
            </section>

            {user.registration_complete === false && (
              <section className="app-side app-side-orange" aria-labelledby="profile-incomplete">
                <h3 id="profile-incomplete">{c.incompleteTitle}</h3>
                <p>{c.incompleteText}</p>
                <Link href={pagePaths.completeRegistration} className="app-btn-white">{c.incompleteCta}</Link>
              </section>
            )}
          </aside>
        </div>
      </div>

    </div>
  );
}
