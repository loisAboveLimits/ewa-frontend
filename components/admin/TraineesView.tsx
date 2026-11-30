import Link from "@/components/i18n/Link";
import AdminFrame from "@/components/admin/AdminFrame";
import { AccountStatusSelect } from "@/components/admin/AdminControls";
import type { AdminCounts, AdminTraineeList } from "@/lib/admin";
import { ADMIN_STATUSES, adminCopy } from "@/lib/adminCopy";
import { ADMIN_PATH } from "@/lib/authCookies";
import { fmt, formatDate, type Locale } from "@/lib/i18n/config";

/** Link to this page with the given filters (empty values left out). */
function listHref(params: { q?: string; status?: string; applications?: string; page?: number }) {
  const s = new URLSearchParams();
  if (params.q) s.set("q", params.q);
  if (params.status) s.set("status", params.status);
  if (params.applications) s.set("applications", params.applications);
  if (params.page) s.set("page", String(params.page));
  const query = s.toString();
  return query ? `${ADMIN_PATH}?${query}` : ADMIN_PATH;
}

/**
 * Admin Dashboard home view: totals, filter + search, every trainee with their account Status
 * (changed right here) and applied courses, 20 per page. data = null when Drupal is unreachable.
 */
export default function TraineesView({ data, q, status, applications = "", locale }: { data: AdminTraineeList | null; q: string; status: string; applications?: string; locale: Locale }) {
  const c = adminCopy[locale];
  const stats: { key: keyof AdminCounts; label: string; status?: string; tone: string }[] = [
    { key: "all", label: c.counts.all, tone: "is-all" },
    { key: "under_review", label: c.counts.under_review, status: "under_review", tone: "is-under_review" },
    { key: "accepted", label: c.counts.accepted, status: "accepted", tone: "is-accepted" },
    { key: "rejected", label: c.counts.rejected, status: "rejected", tone: "is-rejected" },
  ];

  return (
    <AdminFrame trail={[{ title: c.title, path: ADMIN_PATH }]}>
      {!data ? (
        <p role="status" className="rounded-2xl bg-[#C8ECEA] px-6 py-5 text-lg text-[#14989A]">{c.unavailable}</p>
      ) : (
        <div className="flex flex-col gap-8 md:gap-10">

          {/* totals */}
          <ul className="adm-stats">
            {stats.map((s) => (
              <li key={s.key}>
                <Link
                  href={listHref({ status: s.status })}
                  className={`adm-stat ${s.tone}${!applications && (s.status ?? "") === status ? " is-current" : ""}`}
                  aria-current={!applications && (s.status ?? "") === status ? "true" : undefined}
                >
                  <span className="adm-stat-value">{data.counts[s.key]}</span>
                  <span className="adm-stat-label">{s.label}</span>
                </Link>
              </li>
            ))}
            <li>
              {/* trainees with at least one course still to review */}
              <Link
                href={listHref({ applications: "under_review" })}
                className={`adm-stat is-applications${applications ? " is-current" : ""}`}
                aria-current={applications ? "true" : undefined}
              >
                <span className="adm-stat-value">{data.counts.applications_under_review}</span>
                <span className="adm-stat-label">{c.counts.applications}</span>
              </Link>
            </li>
          </ul>

          {/* filter + search */}
          <div className="adm-toolbar">
            <nav aria-label={c.columns.account} className="adm-filters">
              {[{ value: "", label: c.filters.all }, ...ADMIN_STATUSES.map((s) => ({ value: s, label: c.status[s] }))].map((f) => (
                <Link
                  key={f.value || "all"}
                  href={listHref({ q, status: f.value, applications })}
                  aria-current={f.value === status ? "true" : undefined}
                  className={`adm-filter${f.value === status ? " is-active" : ""}`}
                >
                  {f.label}
                </Link>
              ))}
            </nav>
            <form method="get" role="search" className="adm-search">
              {status && <input type="hidden" name="status" value={status} />}
              {applications && <input type="hidden" name="applications" value={applications} />}
              <label htmlFor="adm-q" className="sr-only">{c.search}</label>
              <input id="adm-q" name="q" type="search" defaultValue={q} placeholder={c.searchPlaceholder} className="adm-input" />
              <button type="submit" className="app-btn-orange">{c.search}</button>
              {q && <Link href={listHref({ status, applications })} className="adm-search-clear">{c.clear}</Link>}
            </form>
          </div>

          {/* trainees */}
          <section aria-labelledby="adm-results">
            <div className="flex flex-wrap items-center gap-3">
              <h2 id="adm-results" className="adm-results">{fmt(c.results, { count: data.total })}</h2>
              {applications && (
                <Link href={listHref({ q, status })} className="adm-active-filter">
                  {c.counts.applications}
                  <span aria-hidden>×</span>
                  <span className="sr-only">{c.clear}</span>
                </Link>
              )}
            </div>

            {data.items.length === 0 ? (
              <div className="app-card mt-4">
                <h3 className="app-card-title">{c.noResults}</h3>
                <p className="app-meta">{c.noResultsText}</p>
              </div>
            ) : (
              <div className="adm-list mt-4">
                <div className="adm-list-head" aria-hidden>
                  <span>{c.columns.trainee}</span>
                  <span>{c.columns.registered}</span>
                  <span>{c.columns.account}</span>
                  <span>{c.columns.applications}</span>
                  <span className="sr-only">{c.columns.actions}</span>
                </div>
                <ul className="flex flex-col gap-4">
                  {data.items.map((t) => (
                    <li key={t.uid} className="adm-row">
                      <div className="adm-cell adm-who min-w-0">
                        <Link href={`${ADMIN_PATH}/trainees/${t.uid}`} className="adm-name">{t.name}</Link>
                        <span className="adm-sub break-all">{t.email}</span>
                        {t.mobile && <span className="adm-sub"><bdi dir="ltr">+966 {t.mobile}</bdi></span>}
                        <span className="flex flex-wrap gap-1.5">
                          {!t.registration_complete && <span className="adm-flag">{c.incomplete}</span>}
                          {!t.active && <span className="adm-flag is-danger">{c.blocked}</span>}
                        </span>
                      </div>
                      <div className="adm-cell">
                        <span className="adm-cell-label">{c.columns.registered}</span>
                        <span>{formatDate(t.created, locale)}</span>
                      </div>
                      <div className="adm-cell">
                        <AccountStatusSelect uid={t.uid} status={t.status} compact label={`${c.accountStatus}: ${t.name}`} />
                      </div>
                      <div className="adm-cell min-w-0">
                        <span className="adm-cell-label">{c.columns.applications}</span>
                        {t.applications.length ? (
                          <ul className="adm-chips">
                            {t.applications.map((a) => (
                              <li key={a.id} className={`adm-chip is-${a.status}`}>
                                <span className="adm-chip-dot" aria-hidden />
                                <span className="min-w-0">{a.program}</span>
                                <span className="sr-only">: {c.status[a.status]}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="adm-muted">{c.noApplications}</span>
                        )}
                      </div>
                      <div className="adm-cell adm-cell-end">
                        <Link href={`${ADMIN_PATH}/trainees/${t.uid}`} className="adm-view">
                          {c.view}
                          <span className="sr-only"> {t.name}</span>
                          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100"><path d="m9 6 6 6-6 6" /></svg>
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* pages */}
            {data.pages > 1 && (
              <nav aria-label={fmt(c.pageOf, { page: data.page + 1, pages: data.pages })} className="adm-pager">
                {data.page > 0 ? <Link href={listHref({ q, status, applications, page: data.page - 1 })} className="adm-filter">{c.previous}</Link> : <span />}
                <span className="adm-muted">{fmt(c.pageOf, { page: data.page + 1, pages: data.pages })}</span>
                {data.page + 1 < data.pages ? <Link href={listHref({ q, status, applications, page: data.page + 1 })} className="adm-filter">{c.next}</Link> : <span />}
              </nav>
            )}
          </section>

          {/* status legend */}
          <ul className="adm-legend" aria-label={c.columns.applications}>
            {ADMIN_STATUSES.map((s) => (
              <li key={s} className={`adm-chip is-${s}`}><span className="adm-chip-dot" aria-hidden />{c.status[s]}</li>
            ))}
          </ul>
        </div>
      )}
    </AdminFrame>
  );
}
