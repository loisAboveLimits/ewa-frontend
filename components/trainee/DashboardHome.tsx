import Image from "next/image";
import Link from "@/components/i18n/Link";
import { ConfirmSeatButton } from "@/components/trainee/ApplicationActions";
import type { Application } from "@/lib/applications";
import type { DrupalUser } from "@/lib/auth";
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
  },
};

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

  return (
    <div className="flex flex-col gap-10 md:gap-14">

      {/* the latest application still under review */}
      {latestReview?.program && (
        <p role="status" className="app-notice">
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.5 11.2V12a8.5 8.5 0 1 1-5-7.75" /><path d="m20.5 5-8.5 8.5-2.5-2.5" /></svg>
          <span><strong>{c.submittedTitle}</strong> {fmt(c.submittedText, { program: latestReview.program.title })}</span>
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
              <h3 id="apply-another">{c.applyTitle}</h3>
              <p>{c.applyText}</p>
              <Link href={pagePaths.programs} className="app-btn-orange app-btn-lg w-full">{c.applyCta}</Link>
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
                <Link href={pagePaths.myProfile}>{c.editDetails}</Link>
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
