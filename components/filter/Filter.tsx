"use client";
import { useId, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { FILTER_GROUPS, type FilterGroup, type ProgramFilters } from "@/lib/programsApi";

export type FilterSelection = Record<FilterGroup, number[]>;

type FilterProgramsProps = {
  /** Terms of each vocabulary (from Drupal). */
  filters: ProgramFilters;
  /** Checked term IDs per group. */
  selected: FilterSelection;
  /** How many programs each term would show with the other choices kept (tid → count). */
  counts: Record<FilterGroup, Record<number, number>>;
  onToggle: (group: FilterGroup, tid: number) => void;
  onClear: () => void;
};

/**
 * Programs filter box. On phones and tablets the header is a button that opens / closes the
 * list (closed at first); from the lg breakpoint the list is always shown.
 */
export default function FilterPrograms({ filters, selected, counts, onToggle, onClear }: FilterProgramsProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const active = FILTER_GROUPS.reduce((n, g) => n + selected[g].length, 0);
  const groups = FILTER_GROUPS.filter((g) => filters[g].length > 0);

  return (
    <div className="box filter-box">

      <div className="filter-box-header px-6 py-4">
        <h2 className="fnt-green text-[24px] md:text-[30px] font-bold text-center">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={bodyId}
            className="flex w-full items-center justify-center gap-3 cursor-pointer lg:cursor-default lg:pointer-events-none"
          >
            <span>{t.programs.filterTitle}</span>
            {/* number of checked filters — on small screens, where the box is usually closed */}
            {active > 0 && (
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-[#ef5a24] px-1.5 text-[13px]! font-bold leading-none text-white lg:hidden">
                {active}
              </span>
            )}
            {/* chevron — only on small screens, where the box can be collapsed */}
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className={`size-6 shrink-0 transition-transform duration-300 lg:hidden ${open ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </h2>
      </div>

      <div
        id={bodyId}
        className={`filter-box-body px-6 py-4 grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-1 lg:grid ${open ? "grid" : "hidden"}`}
      >
        {groups.map((group) => (
          <fieldset key={group}>

            <legend className="font-bold fnt-green text-[20px] md:text-[24px]">
              {t.programs.groups[group]}
            </legend>

            <div className="spacer-10"></div>

            {filters[group].map((term) => {
              const checked = selected[group].includes(term.tid);
              const count = counts[group][term.tid] ?? 0;
              return (
                <label
                  key={term.tid}
                  className={`filter-term flex items-center gap-3 cursor-pointer ${!checked && count === 0 ? "is-empty" : ""}`}
                >
                  <input
                    type="checkbox"
                    name={group}
                    value={term.tid}
                    checked={checked}
                    onChange={() => onToggle(group, term.tid)}
                    className="
                      w-5 h-5 shrink-0
                      appearance-none
                      border-2
                      rounded
                      checked:bg-teal-500
                      checked:border-teal-500
                      cursor-pointer
                      filter-cb
                    "
                  />

                  <span className="fnt-green min-w-0 flex-1">
                    {term.name}
                  </span>

                  <span className="filter-count" aria-label={`(${count})`}>{count}</span>
                </label>
              );
            })}

            <div className="spacer-40"></div>

          </fieldset>
        ))}

        {active > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="mb-4 justify-self-start rounded-full border-2 border-[#139a9d] px-5 py-1.5 text-[15px]! font-bold text-[#0D7779] transition hover:bg-[#139a9d] hover:text-white sm:col-span-2 lg:col-span-1"
          >
            {t.programs.clearFilters}
          </button>
        )}
      </div>

    </div>
  );
}
