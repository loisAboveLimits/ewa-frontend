"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/i18n/Link";
import { useI18n } from "@/components/i18n/I18nProvider";
import { USER_COOKIE } from "@/lib/authCookies";
import { localizeHref } from "@/lib/i18n/config";

const text = {
  en: {
    confirm: "Confirm my seat",
    confirming: "Confirming…",
    apply: "Apply to this program",
    applying: "Sending…",
    failed: "Something went wrong. Please try again.",
  },
  ar: {
    confirm: "تأكيد مقعدي",
    confirming: "جارٍ التأكيد…",
    apply: "قدّم على هذا البرنامج",
    applying: "جارٍ الإرسال…",
    failed: "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
  },
};

/** POSTs to this site's API; a signed-out trainee is sent to sign in again. */
function usePost() {
  const { locale } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const post = async (url: string, body: Record<string, unknown>, done: () => void) => {
    setBusy(true);
    setError(false);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, lang: locale }),
      });
      if (res.status === 401) {
        // an API route (clears the sign-in cookies), not a page
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`/api/auth/logout?lang=${locale}&next=${encodeURIComponent("/portals/dashboard")}`);
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      done();
    } catch {
      setError(true);
      setBusy(false);
    }
  };
  return { locale, busy, error, post };
}

/** "Confirm my seat" on an accepted application (Trainee Dashboard). */
export function ConfirmSeatButton({ id }: { id: number }) {
  const router = useRouter();
  const { locale, busy, error, post } = usePost();
  const c = text[locale];
  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button
        type="button"
        disabled={busy}
        onClick={() => post(`/api/applications/${id}/confirm`, {}, () => router.refresh())}
        className="app-btn-orange"
      >
        {busy ? c.confirming : c.confirm}
      </button>
      {error && <p role="alert" className="text-sm font-semibold text-[#C9532C]">{c.failed}</p>}
    </div>
  );
}

/** The header's sign-in cookie (ewa_user) is there: signed in. */
const hasSignInCookie = () => new RegExp(`(?:^|; )${USER_COOKIE}=`).test(document.cookie);
const noSubscribe = () => () => {};

/**
 * "Apply" on a program page. Visitors go to Create your Account (href). A signed-in trainee
 * (header cookie ewa_user) applies straight away: the application is added to their account as
 * "Under Review" for an administrator to approve or reject, then the dashboard opens.
 */
export function ProgramApplyButton({ program, href, label, className }: { program: string; href: string; label: string; className: string }) {
  const { locale, busy, error, post } = usePost();
  const signedIn = useSyncExternalStore(noSubscribe, hasSignInCookie, () => false);
  const c = text[locale];

  if (!signedIn) {
    return <Link href={href} className={className}>{label}</Link>;
  }
  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={() => post("/api/applications", { program }, () => window.location.assign(localizeHref("/portals/dashboard", locale)))}
        className={`${className} cursor-pointer disabled:cursor-progress disabled:opacity-70`}
      >
        {busy ? c.applying : label}
      </button>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-[#C9532C]">{c.failed}</p>}
    </>
  );
}

/** Signed-in trainee on a program's Apply page: sends the application, then opens the dashboard. */
export function ApplyProgramButton({ program }: { program: string }) {
  const { locale, busy, error, post } = usePost();
  const c = text[locale];
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        disabled={busy}
        onClick={() => post("/api/applications", { program }, () => window.location.assign(localizeHref("/portals/dashboard", locale)))}
        className="app-btn-orange app-btn-lg w-full"
      >
        {busy ? c.applying : c.apply}
      </button>
      {error && <p role="alert" className="text-sm font-semibold text-[#C9532C]">{c.failed}</p>}
    </div>
  );
}
