"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FilterPrograms, { type FilterSelection } from "@/components/filter/Filter";
import { ProgramCard, ProgramSearch } from "@/components/filter/ProgramsSlider";
import { useI18n } from "@/components/i18n/I18nProvider";
import { fmt } from "@/lib/i18n/config";
import { FILTER_GROUPS, type FilterGroup, type ProgramFilters, type ProgramItem } from "@/lib/programsApi";

const PER_PAGE = 6;
/** How long the old cards take to fade out before the new ones come in (ms). */
const LEAVE_MS = 200;

const noSelection = (): FilterSelection => ({ program_type: [], duration: [], industry: [], eligibility: [] });

/** URL query names: /programs?type=9,11&industry=18&page=2&q=solar */
const PARAM: Record<FilterGroup, string> = {
  program_type: "type",
  duration: "duration",
  industry: "industry",
  eligibility: "eligibility",
};

type ProgramsBrowserProps = {
  programs: ProgramItem[];
  filters: ProgramFilters;
};

export default function ProgramsBrowser({ programs, filters }: ProgramsBrowserProps) {
  const { locale, t } = useI18n();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<FilterSelection>(noSelection);
  const [page, setPage] = useState(1);
  const listTop = useRef<HTMLDivElement>(null);
  // false until the URL has been read, so the URL is not rewritten before that (Strict Mode runs effects twice)
  const [ready, setReady] = useState(false);

  /* ---- read the URL once (menu search ?q=…, shared links, back button) ---- */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = noSelection();
    for (const group of FILTER_GROUPS) {
      const known = new Set(filters[group].map((term) => term.tid));
      fromUrl[group] = (params.get(PARAM[group]) ?? "")
        .split(",")
        .map(Number)
        .filter((tid) => known.has(tid));
    }
    /* eslint-disable react-hooks/set-state-in-effect -- one-time sync from the URL after hydration */
    setSelected(fromUrl);
    setQuery(params.get("q") ?? "");
    setPage(Math.max(1, Number(params.get("page")) || 1));
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [filters]);

  /* ---- matching ---- */
  const search = query.trim().toLocaleLowerCase(locale);
  const matchesQuery = useCallback(
    (p: ProgramItem) =>
      !search ||
      [p.title, p.summary, ...FILTER_GROUPS.map((g) => p.terms[g]?.name ?? "")].some((text) =>
        text.toLocaleLowerCase(locale).includes(search)
      ),
    [search, locale]
  );
  // any checked term of a group may match (OR); every group with checks must match (AND)
  const matchesGroups = useCallback(
    (p: ProgramItem, skip?: FilterGroup) =>
      FILTER_GROUPS.every(
        (g) => g === skip || selected[g].length === 0 || (p.terms[g] !== null && selected[g].includes(p.terms[g]!.tid))
      ),
    [selected]
  );

  const results = useMemo(() => programs.filter((p) => matchesQuery(p) && matchesGroups(p)), [programs, matchesQuery, matchesGroups]);

  // per term: how many programs it would show, keeping the search and the other groups' choices
  const counts = useMemo(() => {
    const out = { program_type: {}, duration: {}, industry: {}, eligibility: {} } as Record<FilterGroup, Record<number, number>>;
    for (const p of programs) {
      if (!matchesQuery(p)) continue;
      for (const g of FILTER_GROUPS) {
        const term = p.terms[g];
        if (term && matchesGroups(p, g)) out[g][term.tid] = (out[g][term.tid] ?? 0) + 1;
      }
    }
    return out;
  }, [programs, matchesQuery, matchesGroups]);

  const pageCount = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const current = Math.min(page, pageCount);
  const visible = results.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  /* ---- keep the URL in step (replaceState: no new history entry per click) ---- */
  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams(window.location.search);
    for (const g of FILTER_GROUPS) {
      if (selected[g].length) params.set(PARAM[g], selected[g].join(","));
      else params.delete(PARAM[g]);
    }
    if (query.trim()) params.set("q", query.trim());
    else params.delete("q");
    if (current > 1) params.set("page", String(current));
    else params.delete("page");
    const qs = params.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [ready, selected, query, current]);

  /* ---- filter effect: the old cards fade out, then the new ones come in one after another ---- */
  const viewKey = `${search}|${FILTER_GROUPS.map((g) => selected[g].join(",")).join("|")}|${current}`;
  const target = { key: viewKey, items: visible };
  const latest = useRef(target);
  const [shown, setShown] = useState(target);
  const leaving = shown.key !== viewKey;

  useEffect(() => {
    latest.current = target;
  });
  useEffect(() => {
    if (!leaving) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => setShown(latest.current), reduce ? 0 : LEAVE_MS);
    return () => window.clearTimeout(id);
  }, [leaving, viewKey]);

  // results count / page shown under the search box
  const from = results.length ? (current - 1) * PER_PAGE + 1 : 0;
  const to = Math.min(current * PER_PAGE, results.length);

  /* ---- actions ---- */
  const toggle = (group: FilterGroup, tid: number) => {
    setSelected((s) => ({
      ...s,
      [group]: s[group].includes(tid) ? s[group].filter((x) => x !== tid) : [...s[group], tid],
    }));
    setPage(1);
  };
  const clear = () => {
    setSelected(noSelection());
    setPage(1);
  };
  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };
  const goTo = (n: number) => {
    setPage(n);
    const top = listTop.current;
    if (top && top.getBoundingClientRect().top < 90) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: top.getBoundingClientRect().top + window.scrollY - 120, behavior: reduce ? "auto" : "smooth" });
    }
  };

  const chips = FILTER_GROUPS.flatMap((g) =>
    selected[g].map((tid) => ({ group: g, tid, name: filters[g].find((term) => term.tid === tid)?.name ?? String(tid) }))
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[30%_70%] lg:gap-0">
      {/* search — beside the filter on large screens, above it on small ones */}
      <div className="min-w-0 lg:col-start-2 lg:row-start-1 lg:px-8 lg:pt-8">
        <ProgramSearch value={query} onChange={changeQuery} />
      </div>

      <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:self-start lg:p-8">
        <FilterPrograms filters={filters} selected={selected} counts={counts} onToggle={toggle} onClear={clear} />
      </div>

      <div ref={listTop} className="min-w-0 scroll-mt-32 lg:col-start-2 lg:row-start-2 lg:px-8 lg:pb-8 lg:pt-6">
        {/* how many programs, and the checked filters as removable chips */}
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <p className="me-auto text-[15px]! font-bold text-[#139a9d]" role="status" aria-live="polite">
            {results.length ? fmt(t.programs.showing, { from, to, total: results.length }) : fmt(t.programs.found, { total: 0 })}
          </p>
          {chips.map((chip) => (
            <button
              key={`${chip.group}-${chip.tid}`}
              type="button"
              onClick={() => toggle(chip.group, chip.tid)}
              aria-label={fmt(t.programs.removeFilter, { name: chip.name })}
              className="prog-chip inline-flex items-center gap-1.5 rounded-full bg-[#eaf4f4] py-1 pe-2 ps-3 text-[13px]! font-bold text-[#139a9d] transition hover:bg-[#139a9d] hover:text-white"
            >
              {chip.name}
              <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          ))}
          {chips.length > 1 && (
            <button type="button" onClick={clear} className="text-[13px]! font-bold text-[#ef5a24] underline-offset-2 hover:underline">
              {t.programs.clearFilters}
            </button>
          )}
        </div>

        {shown.items.length === 0 ? (
          <div
            className={`prog-empty rounded-xl bg-[#eaf4f4] px-6 py-12 text-center text-[15px]! text-[#139a9d] ${leaving ? "is-leaving" : ""}`}
          >
            <p>{search ? fmt(t.programs.noResults, { query: query.trim() }) : t.programs.noMatch}</p>
            {chips.length > 0 && (
              <button
                type="button"
                onClick={clear}
                className="mt-4 rounded-full bg-[#139a9d] px-5 py-2 text-[15px]! font-bold text-white transition hover:bg-[#0f8487]"
              >
                {t.programs.clearFilters}
              </button>
            )}
          </div>
        ) : (
          <ul
            key={shown.key}
            className={`prog-grid grid grid-cols-1 gap-x-8 gap-y-7 min-[480px]:grid-cols-2 2xl:grid-cols-3 ${leaving ? "is-leaving" : ""}`}
            aria-busy={leaving}
          >
            {shown.items.map((p, i) => (
              <li key={p.id} className="prog-item" style={{ animationDelay: `${i * 70}ms` }}>
                <ProgramCard
                  program={{
                    id: p.id,
                    title: p.title,
                    category: p.terms.program_type?.name ?? "",
                    description: p.summary,
                    image: p.image,
                    link: p.link,
                  }}
                />
              </li>
            ))}
          </ul>
        )}

        {pageCount > 1 && <Pagination page={current} count={pageCount} onChange={goTo} />}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pagination: one tilted oval dot per page (teal = current page),     */
/* the same oval dots as the sliders on the rest of the site           */
/* ------------------------------------------------------------------ */
function Pagination({ page, count, onChange }: { page: number; count: number; onChange: (n: number) => void }) {
  const { t } = useI18n();
  return (
    <nav aria-label={t.programs.pagination} className="mt-10 flex items-center justify-center">
      <ul className="flex flex-wrap items-center justify-center gap-y-2">
        {Array.from({ length: count }, (_, i) => i + 1).map((n) => {
          const current = n === page;
          return (
            <li key={n}>
              {/* 28×32 tap target around the 22×14 dot, so the dots sit close like the design */}
              <button
                type="button"
                onClick={() => onChange(n)}
                aria-current={current ? "page" : undefined}
                aria-label={fmt(t.programs.pageN, { n })}
                className="prog-dot group grid h-8 w-7 cursor-pointer place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#139a9d]"
              >
                <span
                  aria-hidden="true"
                  className={`block h-[14px] w-[22px] -rotate-[35deg] rounded-[50%] transition-[background-color,transform] duration-300 ${
                    current ? "scale-110 bg-[#139a9d]" : "bg-[#c9c9c9] group-hover:bg-[#9fcfcf]"
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
