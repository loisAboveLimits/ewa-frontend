import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import { getProgram } from "@/lib/programsApi";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageBanner from "@/components/ui/PageBanner";
import ProgramModules, { type Module } from "@/components/ProgramModules";
import { ProgramApplyButton } from "@/components/trainee/ApplicationActions";
import { fmt, type Localized } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { getI18n } from "@/lib/i18n/server";

/* ------------------------------------------------------------------ */
/*  Program data – swap for a CMS / lib/programs.ts lookup later       */
/* ------------------------------------------------------------------ */
const programs: Localized<{
  title: string;
  subtitle: string;
  description: string;
  duration: string;
  type: string;
  eligibility: string;
  nextIntake: string;
  location: string;
}> = {
  en: {
    title: "Facilities Management",
    subtitle: "Industrial Field - 24 Months Program",
    description:
      "The Facilities Management Diploma is a two-year program that prepares students to maintain, operate, and manage the buildings and technical systems that keep industrial and energy facilities running safely and efficiently. Through a mix of classroom learning and hands-on training, students build practical skills in facility operations, preventive maintenance, safety, and team coordination. Graduates are ready to start careers as facilities technicians and supervisors, supporting the reliable day-to-day performance of industrial sites, power plants, and large commercial properties.",
    duration: "Twenty Four Months",
    type: "Diploma",
    eligibility: "High School Diploma",
    nextIntake: "23rd September",
    location: "On-Site (Main Campus)",
  },
  ar: {
    title: "إدارة المرافق",
    subtitle: "المجال الصناعي - برنامج مدته 24 شهرًا",
    description:
      "دبلوم إدارة المرافق برنامج مدته سنتان يؤهّل المتدربين لصيانة المباني والأنظمة التقنية وتشغيلها وإدارتها، وهي الأنظمة التي تحافظ على تشغيل المنشآت الصناعية ومنشآت الطاقة بأمان وكفاءة. ومن خلال الجمع بين التعلّم في القاعات والتدريب العملي، يكتسب المتدربون مهارات تطبيقية في تشغيل المرافق والصيانة الوقائية والسلامة وتنسيق فرق العمل. ويكون الخريجون مستعدين لبدء مسيرتهم المهنية فنيين ومشرفين للمرافق، داعمين الأداء اليومي الموثوق للمواقع الصناعية ومحطات الطاقة والمنشآت التجارية الكبرى.",
    duration: "أربعة وعشرون شهرًا",
    type: "دبلوم",
    eligibility: "شهادة الثانوية العامة",
    nextIntake: "23 سبتمبر",
    location: "حضوري (الحرم الرئيسي)",
  },
};

const programMeta = {
  image: "/imgs/slides/slide1.jpg",
  credits: "3",
  applyHref: "/join/registration",
};

function buildModules(t: Dictionary["programDetail"]): Module[] {
  const placeholderCourse = (n: number) => ({
    name: fmt(t.course, { n }),
    items: Array.from({ length: 3 }, () => ({ name: t.moduleName, credits: "[X]" })),
  });
  return [1, 2, 3, 4].map((n) => ({
    title: fmt(t.module, { n }),
    courses: [placeholderCourse(1), placeholderCourse(2)],
  }));
}

type PageProps = { params: Promise<{ slug: string }> };

/** Everything the page shows, from Drupal or (when Drupal can't be reached) the sample above. */
type ProgramView = {
  title: string;
  subtitle: string;
  /** HTML (Drupal Content field) or plain text (sample) */
  html?: string;
  description?: string;
  duration: string;
  type: string;
  eligibility: string;
  nextIntake: string;
  credits: string;
  location: string;
  mapLink: { url: string; title: string } | null;
  image: string;
  applyHref: string;
  modules: Module[];
};

/** A field value, or "" when it is empty (only spaces / tags, or a "—" placeholder). */
const clean = (value?: string | null) => {
  const text = (value ?? "").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
  return text === "" || text === "—" || text === "-" ? "" : (value ?? "").trim();
};
/** Drupal HTML that has no visible text (e.g. "<p></p>" or "<p>&nbsp;</p>") counts as empty. */
const hasText = (html?: string) => Boolean(html && clean(html));

/** Cached per request, so the metadata and the page share one Drupal call. */
const loadProgram = cache(async (slug: string) => {
  const { locale, t } = await getI18n();
  const live = await getProgram(slug, locale);
  if (live === null) notFound();
  if (live === undefined) {
    // Drupal not reachable / no programs endpoint: the built-in sample program
    return {
      ...programs[locale],
      ...programMeta,
      mapLink: null,
      modules: buildModules(t.programDetail),
    } satisfies ProgramView;
  }
  const subtitle =
    live.subTitle ||
    [live.terms.program_type?.name, live.terms.industry?.name].filter(Boolean).join(" - ");
  return {
    title: live.title,
    subtitle,
    html: live.content,
    description: live.summary,
    // empty fields stay "" and are hidden on the page
    duration: clean(live.terms.duration?.name),
    type: clean(live.terms.program_type?.name),
    eligibility: clean(live.terms.eligibility?.name),
    nextIntake: clean(live.nextIntake),
    credits: clean(live.credits),
    location: clean(live.location),
    mapLink: live.mapLink,
    image: live.image,
    // Create your Account page with this program's details ("You are applying to…")
    applyHref: `${programMeta.applyHref}?program=${encodeURIComponent(slug)}`,
    modules: live.modules,
  } satisfies ProgramView;
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const program = await loadProgram(slug);
  return { title: program.title, description: program.description || program.subtitle };
}

/* ------------------------------------------------------------------ */
/*  Icons                                                              */
/* ------------------------------------------------------------------ */
const iconProps = {
  className: "h-9 w-9 md:h-11 md:w-11 shrink-0 text-[#0D7779]",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

const ClockIcon = () => (
  <svg {...iconProps} aria-hidden="true">
    <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" />
    <path d="M3 3.5V7h3.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

const CalendarIcon = () => (
  <svg {...iconProps} aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
);

const CertificateIcon = () => (
  <svg {...iconProps} aria-hidden="true">
    <path d="M14 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6" />
    <path d="M8 8h8M8 12h4" />
    <circle cx="18" cy="16" r="2.5" />
    <path d="m16.8 18.2-.8 3.3 2-1 2 1-.8-3.3" />
  </svg>
);

const ModulesMark = () => (
  <svg viewBox="0 0 40 80" className="h-14 w-7 md:h-20 md:w-10 shrink-0" aria-hidden="true">
    <path d="M24 2c8 6 6 22-4 26C14 20 16 8 24 2Z" fill="#14989A" />
    <path d="M14 34c14 4 22 22 12 42C10 70 2 48 14 34Z" fill="#14989A" />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */
function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-4">
      {icon}
      <div>
        <h3 className="text-xl md:text-2xl font-semibold text-[#0D7779] leading-tight">{label}</h3>
        <p className="text-sm md:text-base text-[#0D7779]">{value}</p>
      </div>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <h3 className="text-xl md:text-2xl font-semibold text-[#0D7779] leading-tight">{label}</h3>
      <p className="mt-1 text-sm md:text-base text-[#0D7779]">{value}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default async function ProgramDetail({ params }: PageProps) {
  const { slug } = await params;
  const { t } = await getI18n();
  const d = t.programDetail;
  const program: ProgramView = await loadProgram(slug);
  const modules = program.modules;

  // empty fields are hidden; a box whose fields are all empty is hidden, and its neighbour
  // then takes the full width
  const infoRows = [
    { key: "duration", icon: <ClockIcon />, label: d.duration, value: program.duration },
    { key: "type", icon: <CalendarIcon />, label: d.type, value: program.type },
    { key: "eligibility", icon: <CertificateIcon />, label: d.eligibility, value: program.eligibility },
  ].filter((r) => r.value);
  const details = [
    { key: "nextIntake", label: d.nextIntake, value: program.nextIntake },
    { key: "credits", label: d.credits, value: program.credits },
  ].filter((r) => r.value);
  const showLocation = Boolean(program.location || program.mapLink);
  const showImage = Boolean(program.image);
  const showCard = infoRows.length > 0;
  const descriptionHtml = hasText(program.html) ? program.html : "";
  const descriptionText = descriptionHtml ? "" : (program.description ?? "").trim();
  const showDescription = Boolean(descriptionHtml || descriptionText);
  const showDetails = details.length > 0 || showLocation;
  const showModules = modules.length > 0;
  /** lg width of a box: 8 / 4 next to its neighbour, the full 12 when the neighbour is hidden */
  const span = (wide: boolean, neighbour: boolean) => (!neighbour ? "lg:col-span-12" : wide ? "lg:col-span-8" : "lg:col-span-4");

  return (
    <div className="w-full wrapper bg-white">

      {/*<!--banner-->*/}
      <PageBanner image="/imgs/banners/banner-programs.png" title={program.title} subtitle={program.subtitle} />

      {/*<!--breadcrumps-->*/}
      <section className="breadcrumps">
        <div className="spacer-20"></div>
        <div className="container mx-auto h-full px-4">
          <Breadcrumbs currentTitle={program.title} />
        </div>
        <div className="spacer-20"></div>
      </section>

      {/*<!--content-body-->*/}
      <section id="content-body" className="">
        <div className="spacer-40"></div>

        <div className="container mx-auto px-4">

          {/*<!--content body start here-->*/}

          {/* Overview: image | info card / description | details */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-12">

            {/* Image */}
            {showImage && (
            <div className={span(true, showCard)}>
              <div className="relative aspect-[16/9] md:aspect-[16/7] w-full overflow-hidden rounded-ss-[60px] rounded-ee-[60px] md:rounded-ss-[90px] md:rounded-ee-[90px]">
                <Image
                  src={program.image}
                  alt={program.title}
                  fill
                  priority
                  sizes="(min-width: 1024px) 66vw, 100vw"
                  // Drupal images load as they are: Next 16 refuses to optimize images from localhost
                  unoptimized={/^(https?:\/\/|\/drupal-files\/)/.test(program.image)}
                  className="object-cover"
                />
              </div>
            </div>
            )}

            {/* Info card */}
            {showCard && (
            <aside className={span(false, showImage)}>
              <div className="h-full rounded-se-[60px] rounded-es-[60px] border-2 border-[#14989A] border-b-[#F07B52] border-s-[#F07B52] bg-[#C8ECEA] px-6 py-8 md:rounded-se-[90px] md:rounded-es-[90px] md:px-12 md:py-10">
                <div className={`flex gap-6 h-full ${showImage ? "flex-col justify-center" : "flex-col sm:flex-row sm:flex-wrap sm:justify-between"}`}>
                  {infoRows.map((r) => (
                    <InfoRow key={r.key} icon={r.icon} label={r.label} value={r.value} />
                  ))}
                </div>
              </div>
            </aside>
            )}

            {/* Description */}
            {showDescription && (
            <div className={span(true, showDetails)}>
              {descriptionHtml ? (
                // Drupal "Content" field: intro, "What you will learn" list, career paths
                <div
                  className="program-content text-base md:text-lg font-semibold leading-relaxed text-[#0D7779]"
                  dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                />
              ) : (
                <p className="text-base md:text-lg font-semibold leading-relaxed text-[#0D7779]">
                  {descriptionText}
                </p>
              )}
            </div>
            )}

            {/* Details + CTA */}
            {showDetails && (
            <div className={`${span(false, showDescription)} grid grid-cols-2 gap-6 sm:grid-cols-3 ${showDescription ? "lg:flex lg:flex-col lg:px-16" : ""}`}>
              {details.map((r) => (
                <DetailItem key={r.key} label={r.label} value={r.value} />
              ))}
              {showLocation && (
              <div>
                {program.location ? <DetailItem label={d.location} value={program.location} /> : (
                  <h3 className="text-xl md:text-2xl font-semibold text-[#0D7779] leading-tight">{d.location}</h3>
                )}
                {program.mapLink && (
                  <a
                    href={program.mapLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 text-sm md:text-base font-semibold text-[#F07B52] underline-offset-4 hover:underline"
                  >
                    <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
                      <circle cx="12" cy="9.5" r="2.5" />
                    </svg>
                    {d.viewMap}
                    <span className="sr-only"> ({d.opensNewTab})</span>
                  </a>
                )}
              </div>
              )}
            </div>
            )}
          </div>

          {/* Modules heading + Apply (the heading and list are hidden when there are no modules) */}
          <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-x-10">
            {showModules && (
            <div className="order-2 lg:order-1 lg:col-span-8 flex items-center gap-4">
              <ModulesMark />
              <h2 className="text-2xl md:text-4xl font-semibold text-[#0D7779]">{d.modules}</h2>
            </div>
            )}
            <div className={`order-1 lg:order-2 lg:col-span-4 lg:self-start ${showModules ? "" : "lg:col-start-9"}`}>
              {/* visitors: Create your Account · signed in: applied straight away (Under Review) */}
              <ProgramApplyButton
                program={slug}
                href={program.applyHref}
                label={d.apply}
                className="block w-full rounded-2xl bg-[#F07B52] px-6 py-4 text-center text-lg md:text-xl font-semibold text-white transition hover:bg-[#e2683d] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#F07B52]/40"
              />
            </div>
          </div>

          {/* Accordion */}
          {showModules && (
          <div className="mt-8">
            <ProgramModules modules={modules} creditsLabel={d.creditsSuffix} />
          </div>
          )}

        </div>

        <div className="spacer-40"></div>
      </section>
    </div>
  );
}
