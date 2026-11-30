import Image from "next/image";
import AdminFrame from "@/components/admin/AdminFrame";
import { drupalApis, websiteApis, type ApiAccess, type ApiGroup } from "@/components/admin/apiReference";
import { adminCopy } from "@/lib/adminCopy";
import { ADMIN_PATH } from "@/lib/authCookies";
import type { Locale, Localized } from "@/lib/i18n/config";

const copy: Localized<{
  title: string;
  intro: string;
  drupal: string;
  drupalText: string;
  website: string;
  websiteText: string;
  source: string;
  columns: { method: string; path: string; purpose: string; access: string };
  access: Record<ApiAccess, string>;
  legend: Record<ApiAccess, string>;
  placeholders: string;
}> = {
  en: {
    title: "APIs",
    intro: "Every API built for the EWA website and what it is for. The website reads its content from the Drupal APIs; the browser only talks to the website's own APIs, which pass requests on to Drupal with the visitor's session.",
    drupal: "Drupal backend APIs",
    drupalText: "On the backend address, for example {example}. Built in the modules ewa_content_api and ewa_menu_api and in the \"EWA … API's\" Views.",
    website: "Website APIs",
    websiteText: "On the website address (Next.js, folder app/api). The site's forms and buttons call these.",
    source: "Source",
    columns: { method: "Method", path: "Address", purpose: "Purpose", access: "Who can use it" },
    access: { public: "Public", signed_in: "Signed in", admin: "Admins", server: "Website server" },
    legend: {
      public: "anyone; content APIs return published items only",
      signed_in: "a signed-in trainee (their own data only)",
      admin: "administrators only",
      server: "called by the website server, never directly by browsers",
    },
    placeholders: "{lang} = en or ar · {nid} = Drupal node ID · {slug} = short name from the address · {id}, {uid} = application / user ID",
  },
  ar: {
    title: "واجهات API",
    intro: "جميع واجهات API التي بُنيت لموقع الأكاديمية والغرض منها. يقرأ الموقع محتواه من واجهات دروبال، أما المتصفح فيتعامل فقط مع واجهات الموقع نفسه التي تمرّر الطلبات إلى دروبال بجلسة الزائر.",
    drupal: "واجهات لوحة إدارة دروبال",
    drupalText: "على عنوان لوحة الإدارة، مثل {example}. مبنية في الوحدتين {modules} وفي عروض {views}.",
    website: "واجهات الموقع",
    websiteText: "على عنوان الموقع (Next.js، المجلد app/api)، وتستدعيها نماذج الموقع وأزراره.",
    source: "المصدر",
    columns: { method: "الطريقة", path: "العنوان", purpose: "الغرض", access: "من يستخدمها" },
    access: { public: "عام", signed_in: "مسجّل الدخول", admin: "المشرفون", server: "خادم الموقع" },
    legend: {
      public: "الجميع؛ واجهات المحتوى تعيد العناصر المنشورة فقط",
      signed_in: "متدرب مسجّل الدخول (بياناته فقط)",
      admin: "المشرفون فقط",
      server: "يستدعيها خادم الموقع، ولا يستدعيها المتصفح مباشرة",
    },
    placeholders: "{lang} = en أو ar · {nid} = رقم العنصر في دروبال · {slug} = الاسم المختصر في العنوان · {id} و{uid} = رقم الطلب / المستخدم",
  },
};

/** Puts the example address and the module / view names in left-to-right code, so Arabic text reads correctly. */
function withCode(text: string, locale: Locale) {
  const parts: Record<string, string> = {
    example: `{DRUPAL_BASE_URL}/api/programs/${locale}?_format=json`,
    modules: "ewa_content_api, ewa_menu_api",
    views: "EWA … API's",
  };
  return text.split(/(\{example\}|\{modules\}|\{views\})/g).map((part, i) => {
    const key = part.replace(/[{}]/g, "");
    return key in parts && part.startsWith("{") ? <bdi key={i} dir="ltr" className="adm-api-inline">{parts[key]}</bdi> : part;
  });
}

function Group({ group, locale }: { group: ApiGroup; locale: Locale }) {
  const c = copy[locale];
  return (
    <section aria-labelledby={`api-${group.id}`} className="adm-man-section">
      <div className="adm-man-head">
        <div className="min-w-0">
          <h3 id={`api-${group.id}`}>{group[locale]}</h3>
          <p className="adm-api-source">{c.source}: <span dir="ltr">{group.source}</span></p>
        </div>
      </div>
      <div className="adm-api">
        <div className="adm-api-head" aria-hidden>
          <span>{c.columns.method}</span>
          <span>{c.columns.path}</span>
          <span>{c.columns.purpose}</span>
          <span>{c.columns.access}</span>
        </div>
        <ul>
          {group.items.map((api) => (
            <li key={`${api.method} ${api.path}`} className="adm-api-row">
              <span className={`adm-api-method is-${api.method === "POST" ? "post" : "get"}`}>{api.method}</span>
              <code dir="ltr" className="adm-api-path">{api.path}</code>
              <span className="adm-api-purpose">{api[locale]}</span>
              <span className={`adm-api-access is-${api.access}`}>{c.access[api.access]}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** API reference (/portals/admin/api): every Drupal and website API, with its purpose and access. */
export default function ApiView({ locale }: { locale: Locale }) {
  const a = adminCopy[locale];
  const c = copy[locale];
  const count = [...drupalApis, ...websiteApis].reduce((n, g) => n + g.items.length, 0);

  return (
    <AdminFrame trail={[{ title: a.title, path: ADMIN_PATH }, { title: c.title, path: `${ADMIN_PATH}/api` }]}>
      <div className="flex min-w-0 flex-col gap-8 md:gap-10">
        <header>
          <div className="app-heading !mb-3">
            <Image src="/imgs/icons/title.svg" alt="" aria-hidden width={45} height={114} className="h-auto w-[22px] shrink-0 sm:w-[28px] lg:w-[34px]" />
            <h2>{c.title} <span className="adm-api-count">({count})</span></h2>
          </div>
          <p className="adm-man-intro">{c.intro}</p>
          <dl className="adm-api-legend">
            {(Object.keys(c.legend) as ApiAccess[]).map((k) => (
              <div key={k}>
                <dt><span className={`adm-api-access is-${k}`}>{c.access[k]}</span></dt>
                <dd>{c.legend[k]}</dd>
              </div>
            ))}
          </dl>
          <p className="adm-api-note" dir="auto">{c.placeholders}</p>
        </header>

        <div className="flex flex-col gap-6">
          <div>
            <h2 className="adm-h2">{c.drupal}</h2>
            <p className="adm-api-note mt-1">{withCode(c.drupalText, locale)}</p>
          </div>
          {drupalApis.map((g) => <Group key={g.id} group={g} locale={locale} />)}
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <h2 className="adm-h2">{c.website}</h2>
            <p className="adm-api-note mt-1">{c.websiteText}</p>
          </div>
          {websiteApis.map((g) => <Group key={g.id} group={g} locale={locale} />)}
        </div>
      </div>
    </AdminFrame>
  );
}
