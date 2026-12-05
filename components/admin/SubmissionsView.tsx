import type { ReactNode } from "react";
import Link from "@/components/i18n/Link";
import AdminFrame from "@/components/admin/AdminFrame";
import { drupalAdminUrl, type AdminSubmission, type AdminSubmissionList } from "@/lib/admin";
import { adminCopy } from "@/lib/adminCopy";
import { SUBMISSION_WEBFORMS, submissionsCopy, type SubmissionWebform } from "@/lib/adminSubmissionsCopy";
import { ADMIN_PATH } from "@/lib/authCookies";
import { COMPANY_NEEDS_PATH } from "@/lib/companyNeeds";
import { fmt, formatDate, type Locale } from "@/lib/i18n/config";

type Copy = (typeof submissionsCopy)["en"];

const COHORT = 15;
const COMPANY_FIELDS = ["company_name", "sector", "cr_number", "city", "contact_name", "job_title", "email", "mobile", "start_date", "notes"];
const CONTACT_FIELDS = ["sponsorship", "first_name", "last_name", "email", "telephone_mobile", "comments"];

const num = (v: string | undefined) => Math.max(0, parseInt(v ?? "", 10) || 0);
const value = (item: AdminSubmission, key: string) => (item.labels[key] ?? item.data[key] ?? "").trim();

/** One "label: value" line of the details, with mail / phone links and left-to-right numbers. */
function Field({ item, name, s }: { item: AdminSubmission; name: string; s: Copy }) {
  const v = value(item, name);
  if (!v) return null;
  let shown: ReactNode = v;
  if (name === "email") shown = <a href={`mailto:${v}`} className="adm-sub-link break-all">{v}</a>;
  else if (name === "mobile" || name === "telephone_mobile") shown = <a href={`tel:${v.replace(/[^\d+]/g, "")}`} className="adm-sub-link"><bdi dir="ltr">{v}</bdi></a>;
  else if (name === "cr_number" || name === "start_date") shown = <bdi dir="ltr">{v}</bdi>;
  const long = name === "notes" || name === "comments";
  return (
    <div className={long ? "adm-sub-field is-long" : "adm-sub-field"}>
      <dt>{s.fields[name] ?? name}</dt>
      <dd className={long ? "whitespace-pre-line" : undefined}>{shown}</dd>
    </div>
  );
}

/**
 * Admin Dashboard: Company Needs requests or Contact us messages, newest first, 20 per page,
 * each opens to show every field. data = null when Drupal is unreachable.
 */
export default function SubmissionsView({ webform, data, q, locale }: { webform: SubmissionWebform; data: AdminSubmissionList | null; q: string; locale: Locale }) {
  const c = adminCopy[locale];
  const s = submissionsCopy[locale];
  const isCompany = webform === SUBMISSION_WEBFORMS.companyNeeds;
  const page = isCompany ? s.companyNeeds : s.messages;
  const path = `${ADMIN_PATH}/${isCompany ? "company-needs" : "messages"}`;
  const drupal = drupalAdminUrl();
  const href = (p: { q?: string; page?: number }) => {
    const sp = new URLSearchParams();
    if (p.q) sp.set("q", p.q);
    if (p.page) sp.set("page", String(p.page));
    const query = sp.toString();
    return query ? `${path}?${query}` : path;
  };

  return (
    <AdminFrame trail={[{ title: c.title, path: ADMIN_PATH }, { title: page.title, path }]}>
      {!data ? (
        <p role="status" className="rounded-2xl bg-[#C8ECEA] px-6 py-5 text-lg text-[#0D7779]">{c.unavailable}</p>
      ) : (
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h2 className="adm-sub-title">{page.title}</h2>
            <p className="adm-sub-intro">{page.intro}</p>
          </div>

          <form method="get" role="search" className="adm-search">
            <label htmlFor="adm-sq" className="sr-only">{c.search}</label>
            <input id="adm-sq" name="q" type="search" defaultValue={q} placeholder={page.searchPlaceholder} className="adm-input" />
            <button type="submit" className="app-btn-orange">{c.search}</button>
            {q && <Link href={path} className="adm-search-clear">{c.clear}</Link>}
          </form>

          <section aria-labelledby="adm-sub-results">
            <h2 id="adm-sub-results" className="adm-results">{fmt(s.results, { count: data.total })}</h2>

            {data.items.length === 0 ? (
              <div className="app-card mt-4">
                <h3 className="app-card-title">{q ? c.noResults : page.empty}</h3>
                <p className="app-meta">{q ? c.noResultsText : page.emptyText}</p>
                {!q && (
                  <Link href={isCompany ? COMPANY_NEEDS_PATH : "/contact"} className="app-btn-orange mt-4 self-start px-5 py-2.5">{page.openForm}</Link>
                )}
              </div>
            ) : (
              <ul className="mt-4 flex flex-col gap-4">
                {data.items.map((item) => {
                  const email = value(item, "email");
                  const phone = value(item, isCompany ? "mobile" : "telephone_mobile");
                  const name = isCompany ? value(item, "company_name") : [value(item, "first_name"), value(item, "last_name")].filter(Boolean).join(" ");
                  const sub = isCompany ? [value(item, "sector"), value(item, "city")].filter(Boolean).join(" · ") : value(item, "sponsorship");
                  const total = num(item.data.total_trainees) || (item.specializations ?? []).reduce((n, x) => n + x.men + x.women, 0);
                  return (
                    <li key={item.sid}>
                      <details className="adm-entry">
                        <summary>
                          <span className="adm-sub-main">
                            <span className="adm-name">{name || `#${item.sid}`}</span>
                            {sub && <span className="adm-sub-meta">{sub}</span>}
                            {isCompany ? (
                              <span className="adm-sub-meta">{value(item, "contact_name")}{value(item, "job_title") ? ` · ${value(item, "job_title")}` : ""}</span>
                            ) : (
                              <span className="adm-sub-preview">{value(item, "comments")}</span>
                            )}
                          </span>
                          {isCompany && (
                            <span className="adm-sub-total">
                              <strong>{total}</strong>
                              <small>{s.traineesWord} · {fmt(s.cohorts, { count: num(item.data.cohorts) || Math.floor(total / COHORT) })}</small>
                            </span>
                          )}
                          <span className="adm-sub-date">
                            <span className="sr-only">{s.received}: </span>
                            {formatDate(item.created, locale)}
                          </span>
                          <span className="adm-sub-chevron" aria-hidden>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                          </span>
                          <span className="sr-only">{s.showDetails}</span>
                        </summary>

                        <div className="adm-sub-body">
                          {isCompany && item.specializations && item.specializations.length > 0 && (
                            <div className="adm-sub-specs">
                              <h3>{s.specializations}</h3>
                              <table>
                                <thead>
                                  <tr><th scope="col">{s.specializations}</th><th scope="col">{s.men}</th><th scope="col">{s.women}</th><th scope="col">{s.total}</th></tr>
                                </thead>
                                <tbody>
                                  {item.specializations.map((x) => (
                                    <tr key={x.key}><th scope="row">{x.name}</th><td>{x.men}</td><td>{x.women}</td><td>{x.men + x.women}</td></tr>
                                  ))}
                                </tbody>
                                <tfoot>
                                  <tr><th scope="row">{s.total}</th><td>{num(item.data.total_men)}</td><td>{num(item.data.total_women)}</td><td>{total}</td></tr>
                                </tfoot>
                              </table>
                            </div>
                          )}

                          <dl className="adm-sub-fields">
                            {(isCompany ? COMPANY_FIELDS : CONTACT_FIELDS).map((f) => <Field key={f} item={item} name={f} s={s} />)}
                            <div className="adm-sub-field">
                              <dt>{s.received}</dt>
                              <dd>{formatDate(item.created, locale)}</dd>
                            </div>
                            <div className="adm-sub-field">
                              <dt>{s.language}</dt>
                              <dd>{s.languages[item.langcode] ?? item.langcode}</dd>
                            </div>
                          </dl>

                          <div className="adm-sub-actions">
                            {email && <a href={`mailto:${email}`} className="app-btn-orange px-5 py-2.5">{s.reply}</a>}
                            {phone && <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="adm-filter">{s.call}</a>}
                            {drupal && (
                              <a href={`${drupal}/admin/structure/webform/manage/${webform}/submission/${item.sid}`} target="_blank" rel="noopener noreferrer" className="adm-filter">
                                {s.editInDrupal}
                              </a>
                            )}
                          </div>
                        </div>
                      </details>
                    </li>
                  );
                })}
              </ul>
            )}

            {data.pages > 1 && (
              <nav aria-label={fmt(c.pageOf, { page: data.page + 1, pages: data.pages })} className="adm-pager">
                {data.page > 0 ? <Link href={href({ q, page: data.page - 1 })} className="adm-filter">{c.previous}</Link> : <span />}
                <span className="adm-muted">{fmt(c.pageOf, { page: data.page + 1, pages: data.pages })}</span>
                {data.page + 1 < data.pages ? <Link href={href({ q, page: data.page + 1 })} className="adm-filter">{c.next}</Link> : <span />}
              </nav>
            )}
          </section>
        </div>
      )}
    </AdminFrame>
  );
}
