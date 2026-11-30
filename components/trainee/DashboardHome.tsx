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
    applyFirst: "قدّم على برنامج",
  },
};

/** The only thing a trainee sees until an administrator sets the account Status to Approved. */
const messageCopy: Localized<{
  review: { badge: string; title: string; titleNamed: string; text: string; steps: [string, string][]; help: string; helpLink: string };
  rejected: { badge: string; title: string; titleNamed: string; text: string; cta: string };
  logOut: string;
}> = {
  en: {
    review: {
      badge: "Under Review",
      title: "Thank you! We're reviewing your account",
      titleNamed: "Thank you, {name}! We're reviewing your account",
      text: "Your registration is complete and our admissions team is now checking your details. As soon as your account is approved, your dashboard will open right here with your applications and everything you need for your journey at EWA.",
      steps: [["Account created", "Done"], ["Under review", "In progress"], ["Dashboard opens", "After approval"]],
      help: "Have a question in the meantime?",
      helpLink: "Contact us",
    },
    rejected: {
      badge: "Not Accepted",
      title: "We're sorry, your account wasn't approved",
      titleNamed: "We're sorry, {name}. Your account wasn't approved",
      text: "After careful review, we're unable to approve your account at this time. This doesn't have to be the end of your journey with us. Our support team will be happy to explain the decision and help you with your next steps.",
      cta: "Contact Support",
    },
    logOut: "Log out",
  },
  ar: {
    review: {
      badge: "قيد المراجعة",
      title: "شكرًا لك! نراجع حسابك الآن",
      titleNamed: "شكرًا لك يا {name}! نراجع حسابك الآن",
      text: "اكتمل تسجيلك، ويقوم فريق القبول الآن بمراجعة بياناتك. فور الموافقة على حسابك ستفتح لوحة التحكم هنا مع طلباتك وكل ما تحتاجه في رحلتك مع الأكاديمية.",
      steps: [["إنشاء الحساب", "تم"], ["قيد المراجعة", "جارٍ العمل عليه"], ["فتح لوحة التحكم", "بعد الموافقة"]],
      help: "لديك سؤال في الأثناء؟",
      helpLink: "تواصل معنا",
    },
    rejected: {
      badge: "غير مقبول",
      title: "نأسف، لم تتم الموافقة على حسابك",
      titleNamed: "نأسف يا {name}، لم تتم الموافقة على حسابك",
      text: "بعد المراجعة الدقيقة، لا يمكننا الموافقة على حسابك في الوقت الحالي. ولا يعني ذلك نهاية رحلتك معنا؛ فريق الدعم سيسعده توضيح القرار ومساعدتك في خطواتك القادمة.",
      cta: "تواصل مع الدعم",
    },
    logOut: "تسجيل الخروج",
  },
};

function StatusMessage({ user, locale, rejected }: { user: DrupalUser; locale: Locale; rejected: boolean }) {
  const m = messageCopy[locale];
  const name = user.profile?.firstName?.trim();
  const s = rejected ? m.rejected : m.review;
  return (
    <section role="status" aria-labelledby="status-title" className={`app-message${rejected ? " is-rejected" : ""}`}>
      <Bubbles />
      <span aria-hidden className="app-message-icon">
        {rejected ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /><path d="M12 7.5v3.5M12 14h.01" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2h12M6 22h12" /><path d="M7 2v4a5 5 0 0 0 10 0V2M7 22v-4a5 5 0 0 1 10 0v4" /></svg>
        )}
      </span>
      <p className="app-message-badge">{s.badge}</p>
      <h2 id="status-title">{name ? fmt(s.titleNamed, { name }) : s.title}</h2>
      <p className="app-message-text">{s.text}</p>

      {rejected ? (
        <Link href={pagePaths.contact} className="app-btn-orange app-btn-lg mt-7">{m.rejected.cta}</Link>
      ) : (
        <>
          <ol className="app-steps app-message-steps">
            {m.review.steps.map(([label, note], i) => (
              <li key={label} className={i === 0 ? "is-done" : i === 1 ? "is-current" : ""} aria-current={i === 1 ? "step" : undefined}>
                <span className="app-bar" aria-hidden />
                <strong>{label}</strong>
                <span>{note}</span>
              </li>
            ))}
          </ol>
          <p className="app-message-help">
            {m.review.help} <Link href={pagePaths.contact}>{m.review.helpLink}</Link>
          </p>
        </>
      )}

      <form action="/api/auth/logout" method="post" className="app-message-logout">
        <input type="hidden" name="lang" value={locale} />
        <button type="submit">{m.logOut}</button>
      </form>
    </section>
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
  // account Status (set by administrators on the user in Drupal): until it is Approved, only the
  // status message shows (administrators are never locked)
  if (isDashboardLocked(user)) {
    return <StatusMessage user={user} locale={locale} rejected={user.application_status === "rejected"} />;
  }

  return (
    <div className="flex flex-col gap-10 md:gap-14">

      {/* the latest application still under review */}
      {latestReview?.program && (
        <p role="status" className="app-notice">
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.5 11.2V12a8.5 8.5 0 1 1-5-7.75" /><path d="m20.5 5-8.5 8.5-2.5-2.5" /></svg>
          <span>
            <strong>{c.submittedTitle}</strong> {fmt(c.submittedText, { program: latestReview.program.title })}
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
