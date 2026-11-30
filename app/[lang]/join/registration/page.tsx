import Image from "next/image";
import Breadcrumbs from "@/components/Breadcrumbs";
import SignupForm from "@/components/registration/SignupForm";
import PageBanner from "@/components/ui/PageBanner";
import { getI18n, pageMetadata } from "@/lib/i18n/server";
import { getProgram } from "@/lib/programsApi";

export const generateMetadata = () => pageMetadata("registration");

/*
 * Create your Account (/join/registration).
 *  - Coming from a program's "Apply" button (?program=<slug>): the program's details on the left
 *    ("You are applying to…"), the form on the right, the EWA logo where they meet.
 *  - Without a program: only the form, without the logo.
 * The form creates the Drupal account (components/registration/SignupForm.tsx → /api/auth/signup).
 * The earlier multi-step registration (components/registration/RegistrationForm.tsx + steps/)
 * is kept in the project, not shown here for now.
 */
export default async function Registration({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { locale, t } = await getI18n();
  const d = t.programDetail;
  const raw = (await searchParams).program;
  const slug = typeof raw === "string" && /^[a-z0-9-]+$/i.test(raw) ? raw.toLowerCase() : "";
  const live = slug ? await getProgram(slug, locale) : null;

  const program = live
    ? {
        slug,
        title: live.title,
        subtitle: live.subTitle || [live.terms.industry?.name, live.terms.duration?.name].filter(Boolean).join(" - "),
        details: [
          { label: d.type, value: live.terms.program_type?.name },
          { label: d.location, value: live.location },
          { label: d.eligibility, value: live.terms.eligibility?.name },
          { label: d.nextIntake, value: live.nextIntake },
        ].filter((row): row is { label: string; value: string } => !!row.value),
      }
    : null;

  return (
    <div className="w-full wrapper bg-white">

      {/*<!--banner-->*/}
      <PageBanner page="registration" image="/imgs/banners/banner-programs.png" title={t.pages.registration.title} subtitle={t.pages.registration.desc} />

      {/*<!--breadcrumbs-->*/}
      <section className="breadcrumps">
        <div className="spacer-20"></div>
        <div className="container mx-auto h-full px-4">
          <Breadcrumbs />
        </div>
        <div className="spacer-20"></div>
      </section>

      {/*<!--create account-->*/}
      <section id="content-body">
        <div className="spacer-40"></div>

        <div className="container mx-auto px-4">
          {program ? (
            <div className="su-grid">
              <div className="su-card su-applying">
                <p className="su-pill">{t.registration.signup.applyingTo}</p>
                <h2 className="su-program">{program.title}</h2>
                {program.subtitle && <p className="su-program-sub">{program.subtitle}</p>}
              </div>

              {program.details.length > 0 && (
                <dl className="su-card su-details">
                  {program.details.map((row) => (
                    <div key={row.label}>
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              <SignupForm program={{ slug: program.slug, title: program.title }} />

              {/* logo where the cards meet */}
              <Image src="/imgs/logos/logo-circle-white.svg" alt="" aria-hidden width={150} height={150} className="su-logo" />
            </div>
          ) : (
            <div className="su-single">
              <SignupForm />
            </div>
          )}
        </div>

        <div className="spacer-80"></div>
      </section>

    </div>
  );
}
