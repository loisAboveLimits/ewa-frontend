"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { ApplicationStatus } from "@/lib/auth";
import { ADMIN_STATUSES, adminCopy } from "@/lib/adminCopy";

type State = "idle" | "saving" | "saved" | "failed" | "forbidden";

/** POSTs to this site's admin API, then refreshes the page's data from Drupal. */
function useSave() {
  const router = useRouter();
  const { locale } = useI18n();
  const [state, setState] = useState<State>("idle");

  const save = async (url: string, body: Record<string, unknown>) => {
    setState("saving");
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, lang: locale }),
      });
      if (res.status === 401) {
        // the session ended: sign in again, then come back (an API route, not a page)
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`/api/auth/logout?lang=${locale}&next=${encodeURIComponent(window.location.pathname)}`);
        return false;
      }
      if (res.status === 403) {
        setState("forbidden");
        return false;
      }
      if (!res.ok) throw new Error(String(res.status));
      setState("saved");
      router.refresh();
      window.setTimeout(() => setState((s) => (s === "saved" ? "idle" : s)), 2500);
      return true;
    } catch {
      setState("failed");
      return false;
    }
  };
  return { locale, state, save };
}

function Feedback({ state }: { state: State }) {
  const { locale } = useI18n();
  const c = adminCopy[locale];
  if (state === "idle") return null;
  const text = state === "saving" ? c.saving : state === "saved" ? c.saved : state === "forbidden" ? c.forbidden : c.failed;
  return (
    <span role={state === "failed" || state === "forbidden" ? "alert" : "status"} className={`adm-feedback is-${state}`}>
      {text}
    </span>
  );
}

/** Account Status of a trainee: saved as soon as another option is chosen. */
export function AccountStatusSelect({ uid, status, compact = false, label }: { uid: number; status: ApplicationStatus; compact?: boolean; label?: string }) {
  const { locale, state, save } = useSave();
  const c = adminCopy[locale];
  const [value, setValue] = useState(status);
  const id = useId();

  const change = async (next: ApplicationStatus) => {
    const previous = value;
    setValue(next);
    if (!(await save(`/api/admin/trainees/${uid}/status`, { status: next }))) setValue(previous);
  };

  return (
    <div className={`adm-status-control${compact ? " is-compact" : ""}`}>
      <label htmlFor={id} className={compact ? "sr-only" : "adm-label"}>{label ?? c.accountStatus}</label>
      <select
        id={id}
        value={value}
        disabled={state === "saving"}
        onChange={(e) => change(e.target.value as ApplicationStatus)}
        className={`adm-select is-${value}`}
      >
        {ADMIN_STATUSES.map((s) => (
          <option key={s} value={s}>{c.status[s]}</option>
        ))}
      </select>
      <Feedback state={state} />
    </div>
  );
}

/** One application: its Status and the optional "Confirm seat by" date, saved together. */
export function ApplicationEditor({ id, status, confirmBy }: { id: number; status: ApplicationStatus; confirmBy: string | null }) {
  const { locale, state, save } = useSave();
  const c = adminCopy[locale];
  const [value, setValue] = useState(status);
  const [date, setDate] = useState(confirmBy ?? "");
  const statusId = useId();
  const dateId = useId();
  const changed = value !== status || date !== (confirmBy ?? "");

  return (
    <form
      className="adm-app-form"
      onSubmit={(e) => {
        e.preventDefault();
        save(`/api/admin/applications/${id}`, { status: value, confirm_by: date });
      }}
    >
      <div className="adm-field">
        <label htmlFor={statusId} className="adm-label">{c.applicationStatus}</label>
        <select id={statusId} value={value} onChange={(e) => setValue(e.target.value as ApplicationStatus)} className={`adm-select is-${value}`}>
          {ADMIN_STATUSES.map((s) => (
            <option key={s} value={s}>{c.status[s]}</option>
          ))}
        </select>
      </div>
      <div className="adm-field">
        <label htmlFor={dateId} className="adm-label">{c.confirmBy}</label>
        <input id={dateId} type="date" value={date} onChange={(e) => setDate(e.target.value)} className="adm-input" />
      </div>
      <div className="adm-app-save">
        <button type="submit" disabled={!changed || state === "saving"} className="app-btn-orange">
          {state === "saving" ? c.saving : c.save}
        </button>
        <Feedback state={state === "saving" ? "idle" : state} />
      </div>
    </form>
  );
}
