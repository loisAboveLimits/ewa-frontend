import Image from "next/image";
import Link from "@/components/i18n/Link";
import SectionTitle from "@/components/ui/SectionTitle";
import { getI18n } from "@/lib/i18n/server";
import { pagePaths } from "@/lib/pages";

/**
 * Join Us › Become a Trainee (Join_Us design):
 *   left  — "Apply to EWA Academy" (teal) and "Already applied?" (light teal) cards
 *   right — "How it works": four steps on an orange line; step 1 ("Choose a program") is
 *           highlighted with "you are here", because this page is where the journey starts
 *   the EWA logo in a white circle sits where the three cards meet (desktop only).
 * Text: join.trainee in the dictionaries. Styles: .bt-* in app/custom.css.
 */
export default async function BecomeTrainee() {
  const { t } = await getI18n();
  const c = t.join.trainee;
  const current = 0; // "you are here": step 1

  return (
    <section id="trainee">
      <div className="spacer-40"></div>

      <div className="container mx-auto px-4">
        <SectionTitle>{t.join.traineeTitle}</SectionTitle>

        <div className="spacer-40"></div>

        <div className="bt-grid">
          {/* Apply */}
          <div className="bt-card bt-apply">
            <h3 className="bt-title">{c.applyTitle}</h3>
            <p className="bt-text">{c.applyText}</p>
            <Link href={pagePaths.programs} className="bt-btn">
              {c.applyCta} <span aria-hidden className="rtl-flip">→</span>
            </Link>
          </div>

          {/* Already applied */}
          <div className="bt-card bt-applied">
            <h3 className="bt-title">{c.appliedTitle}</h3>
            <p className="bt-text">{c.appliedText}</p>
            <Link href={pagePaths.dashboard} className="bt-btn">
              {c.appliedCta} <span aria-hidden className="rtl-flip">→</span>
            </Link>
          </div>

          {/* How it works */}
          <div className="bt-card bt-how">
            <h3 className="bt-title">{c.howTitle}</h3>
            <ol className="bt-steps">
              {c.steps.map((step, i) => (
                <li key={step.title} className={i === current ? "is-current" : undefined} aria-current={i === current ? "step" : undefined}>
                  <span className="bt-num" aria-hidden>{i + 1}</span>
                  <div>
                    <p className="bt-step-title">
                      {step.title}
                      {i === current && <span className="bt-here">{c.youAreHere}</span>}
                    </p>
                    <p className="bt-step-text">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* logo where the cards meet */}
          <Image
            src="/imgs/logos/logo-circle-white.svg"
            alt=""
            aria-hidden
            width={150}
            height={150}
            className="bt-logo"
          />
        </div>
      </div>

      <div className="spacer-40"></div>
    </section>
  );
}
