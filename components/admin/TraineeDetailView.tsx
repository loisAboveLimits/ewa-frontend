import Link from "@/components/i18n/Link";
import AdminFrame from "@/components/admin/AdminFrame";
import { AccountStatusSelect, ApplicationEditor } from "@/components/admin/AdminControls";
import { drupalAdminUrl, type AdminTraineeDetail } from "@/lib/admin";
import { adminCopy } from "@/lib/adminCopy";
import { ADMIN_PATH } from "@/lib/authCookies";
import type { TraineeProfile } from "@/lib/auth";
import { fmt, formatDate, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type Key = keyof TraineeProfile;
const GROUPS: { group: "personal" | "academic" | "employment"; keys: Key[] }[] = [
  { group: "personal", keys: ["nationalId", "firstName", "fatherName", "grandfatherName", "lastName", "gender", "dob", "height", "weight", "mobile", "altMobile", "relation", "healthDeclaration"] },
  { group: "academic", keys: ["qualification", "major", "graduationYear", "englishLevel", "stepGrade", "gpa", "university"] },
  { group: "employment", keys: ["employed", "socialInsurance", "qiwa", "commercialReg", "hrdf", "referral", "dataConfirm"] },
];

/**
 * One trainee: contact details, account Status, every applied course with its own Status and
 * "Confirm seat by" date, and the registration details. trainee = null when not found.
 */
export default function TraineeDetailView({ trainee, uid, locale, r }: { trainee: AdminTraineeDetail | null; uid: string; locale: Locale; r: Dictionary["registration"] }) {
  const c = adminCopy[locale];
  const drupal = drupalAdminUrl();

  if (!trainee) {
    return (
      <AdminFrame trail={[{ title: c.title, path: ADMIN_PATH }, { title: c.notFound, path: `${ADMIN_PATH}/trainees/${uid}` }]}>
        <div className="app-card">
          <h2 className="app-card-title">{c.notFound}</h2>
          <Link href={ADMIN_PATH} className="app-btn-orange app-btn-lg mt-6">{c.back}</Link>
        </div>
      </AdminFrame>
    );
  }

  const p = trainee.profile ?? {};
  const label = (key: Key) =>
    key === "healthDeclaration" ? (locale === "ar" ? "الإقرار الصحي" : "Health declaration")
    : key === "dataConfirm" ? (locale === "ar" ? "تأكيد صحة البيانات" : "Data confirmed")
    : (r.fields as Record<string, string>)[key] ?? key;
  const show = (key: Key): string => {
    const v = p[key];
    if (v === null || v === undefined || v === "") return "—";
    if (typeof v === "boolean") return v ? c.yes : c.no;
    if (v === "yes" || v === "no") return v === "yes" ? c.yes : c.no;
    if (key === "gender") return v === "male" ? r.options.male : r.options.female;
    if (key === "qualification") return (r.options.qualification as Record<string, string>)[String(v)] ?? String(v);
    if (key === "major") return (r.options.major as Record<string, string>)[String(v)] ?? String(v);
    if (key === "englishLevel") return (r.options.english as Record<string, string>)[String(v)] ?? String(v);
    if (key === "referral") return (r.options.referral as Record<string, string>)[String(v)] ?? String(v);
    if (key === "dob") return formatDate(String(v), locale);
    if (key === "mobile" || key === "altMobile") return `+966 ${v}`;
    return String(v);
  };

  return (
    <AdminFrame trail={[{ title: c.title, path: ADMIN_PATH }, { title: trainee.name, path: `${ADMIN_PATH}/trainees/${trainee.uid}` }]}>
      <div className="flex flex-col gap-8 md:gap-10">

        <Link href={ADMIN_PATH} className="adm-back">
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100"><path d="m15 6-6 6 6 6" /></svg>
          {c.back}
        </Link>

        <div className="app-grid">
          <div className="flex min-w-0 flex-col gap-8">

            {/* who */}
            <section className="app-card" aria-labelledby="trainee-name">
              <div className="app-card-head">
                <h2 id="trainee-name" className="app-card-title">{trainee.name}</h2>
                <span className={`adm-badge is-${trainee.status}`}>{c.status[trainee.status]}</span>
              </div>
              <dl className="adm-facts">
                <div><dt>{c.email}</dt><dd className="break-all"><a href={`mailto:${trainee.email}`}>{trainee.email}</a></dd></div>
                {trainee.mobile && <div><dt>{c.mobile}</dt><dd><a href={`tel:+966${trainee.mobile}`}><bdi dir="ltr">+966 {trainee.mobile}</bdi></a></dd></div>}
                {trainee.national_id && <div><dt>{c.nationalId}</dt><dd>{trainee.national_id}</dd></div>}
                <div><dt>{c.registered}</dt><dd>{formatDate(trainee.created, locale)}</dd></div>
                <div><dt>{c.lastLogin}</dt><dd>{trainee.last_login ? formatDate(trainee.last_login, locale) : c.never}</dd></div>
                <div><dt>{c.registration}</dt><dd>{trainee.registration_complete ? c.complete : c.notComplete}</dd></div>
              </dl>
              {!trainee.active && <p className="adm-flag is-danger mt-4 inline-block">{c.blocked}</p>}
            </section>

            {/* applied courses */}
            <section aria-labelledby="trainee-apps">
              <h2 id="trainee-apps" className="adm-h2">{c.applicationsTitle}</h2>
              {trainee.applications.length === 0 ? (
                <p className="adm-muted mt-3">{c.noApplications}</p>
              ) : (
                <ul className="mt-4 flex flex-col gap-5">
                  {trainee.applications.map((a) => {
                    const meta = a.program ? [a.program.type, a.program.duration, a.program.intake, a.program.campus].filter(Boolean).join(" - ") : "";
                    return (
                      <li key={a.id} className="app-card">
                        <div className="app-card-head">
                          <h3 className="app-card-title adm-app-title">{a.program?.title ?? "—"}</h3>
                          <span className={`adm-badge is-${a.status}`}>{c.status[a.status]}</span>
                        </div>
                        {meta && <p className="app-meta">{meta}</p>}
                        <p className="adm-sub mt-2">
                          {fmt(c.submitted, { date: formatDate(a.submitted, locale) })}
                          {a.status === "accepted" && <> · {a.seat_confirmed ? c.seatConfirmed : c.seatNotConfirmed}</>}
                        </p>
                        <ApplicationEditor id={a.id} status={a.status} confirmBy={a.confirm_by} />
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* registration details */}
            <section aria-labelledby="trainee-details">
              <h2 id="trainee-details" className="adm-h2">{c.details}</h2>
              <div className="mt-4 flex flex-col gap-5">
                {GROUPS.map((g) => (
                  <div key={g.group} className="adm-details">
                    <h3>{c.groups[g.group]}</h3>
                    <dl>
                      {g.keys.map((key) => (
                        <div key={key}>
                          <dt>{label(key)}</dt>
                          <dd><bdi>{show(key)}</bdi></dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* account status + Drupal */}
          <aside className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-28">
            <section className="app-side app-side-account" aria-labelledby="account-status">
              <div className="app-account-body">
                <h3 id="account-status">{c.accountStatus}</h3>
                <p className="adm-help mt-2">{c.accountStatusHelp}</p>
                <div className="mt-4">
                  <AccountStatusSelect uid={trainee.uid} status={trainee.status} compact label={c.accountStatus} />
                </div>
              </div>
              {drupal && (
                <div className="app-account-links">
                  <a href={`${drupal}/user/${trainee.uid}/edit`} target="_blank" rel="noopener noreferrer">{c.editInDrupal}</a>
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </AdminFrame>
  );
}
