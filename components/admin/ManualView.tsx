import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import AdminFrame from "@/components/admin/AdminFrame";
import { manual, type ManualBlock } from "@/components/admin/manualContent";
import { drupalAdminUrl } from "@/lib/admin";
import { adminCopy } from "@/lib/adminCopy";
import { ADMIN_PATH } from "@/lib/authCookies";
import type { Locale } from "@/lib/i18n/config";

/** "**bold**" → <strong> */
function rich(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>
  );
}

function Block({ block, drupal }: { block: ManualBlock; drupal: string }) {
  if ("p" in block) return <p className="adm-man-p">{rich(block.p)}</p>;
  if ("steps" in block) {
    return (
      <ol className="adm-man-steps">
        {block.steps.map((s, i) => <li key={i}>{rich(s)}</li>)}
      </ol>
    );
  }
  if ("list" in block) {
    return (
      <ul className="adm-man-list">
        {block.list.map((s, i) => <li key={i}>{rich(s)}</li>)}
      </ul>
    );
  }
  if ("tip" in block) {
    return (
      <p className="adm-man-tip">
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z" /></svg>
        <span>{rich(block.tip)}</span>
      </p>
    );
  }
  if ("table" in block) {
    return (
      <div className="adm-man-table">
        <table>
          <thead>
            <tr>{block.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
          </thead>
          <tbody>
            {block.table.rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (j === 0 ? <th key={j} scope="row" data-label={block.table.head[j]}>{rich(cell)}</th> : <td key={j} data-label={block.table.head[j]}>{rich(cell)}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (!drupal) return null;
  return (
    <ul className="adm-man-links">
      {block.links.map((l) => (
        <li key={l.path}>
          <a href={`${drupal}${l.path}`} target="_blank" rel="noopener noreferrer">
            {l.label}
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Backend manual view: contents + sections (text in components/admin/manualContent.ts). */
export default function ManualView({ locale }: { locale: Locale }) {
  const c = adminCopy[locale];
  const m = manual[locale];
  const drupal = drupalAdminUrl();

  return (
    <AdminFrame trail={[{ title: c.title, path: ADMIN_PATH }, { title: m.title, path: `${ADMIN_PATH}/manual` }]}>
      <div className="adm-man">
        {/* contents */}
        <aside className="adm-man-toc">
          <nav aria-labelledby="man-contents">
            <h2 id="man-contents">{m.contents}</h2>
            <ol>
              {m.sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}><span aria-hidden>{i + 1}</span>{s.title}</a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <div className="flex min-w-0 flex-col gap-8 md:gap-10">
          <header>
            <div className="app-heading !mb-3">
              <Image src="/imgs/icons/title.svg" alt="" aria-hidden width={45} height={114} className="h-auto w-[22px] shrink-0 sm:w-[28px] lg:w-[34px]" />
              <h2>{m.title}</h2>
            </div>
            <p className="adm-man-intro">{m.intro}</p>
          </header>

          {m.sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="adm-man-section">
              <div className="adm-man-head">
                <span aria-hidden className="adm-man-num">{i + 1}</span>
                <div className="min-w-0">
                  <h3 id={`${s.id}-title`}>{s.title}</h3>
                  <p>{s.summary}</p>
                </div>
              </div>
              <div className="adm-man-body">
                {s.blocks.map((b, j) => <Block key={j} block={b} drupal={drupal} />)}
              </div>
            </section>
          ))}
        </div>
      </div>
    </AdminFrame>
  );
}
