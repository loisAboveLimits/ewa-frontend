// Home page "Programs" section: one tab per program type, each with a short text, an
// Explore link and its courses as a card slider.
// From Drupal: homeProgramsFromDrupal() (tabs = vocabulary "programs", cards = content type
// "programs"). The SAMPLE CONTENT below is used when Drupal can't be reached.
import type { Locale, Localized } from "@/lib/i18n/config";
import type { ProgramsData } from "@/lib/programsApi";

export type ProgramTypeKey = "diploma" | "short" | "summer" | "qualification";
type Field = "industrial" | "energy" | "safety" | "water";
type Duration = { n: number; unit: "months" | "weeks" };

export type HomeProgramCard = {
  id: string;
  title: string;
  field: string; // already translated, e.g. "Industrial Field"
  duration: string; // already translated, e.g. "24 Months Program"
  image: string;
  href: string;
};

export type HomeProgramType = {
  /** ProgramTypeKey for the sample content, the term ID for Drupal data */
  key: string;
  tab: string;
  title: string;
  description: string;
  href: string;
  cards: HomeProgramCard[];
};

type CourseBase = { id: string; field: Field; duration: Duration; image: string };

const IMAGES = [
  "/imgs/bgs/campus-tech.png",
  "/imgs/bgs/campus-simulation.png",
  "/imgs/bgs/campus-spaces.png",
  "/imgs/bgs/about-sec1.jpg",
  "/imgs/bgs/glance.jpg",
  "/imgs/bgs/home-courses.jpg",
  "/imgs/bgs/why-sec1.jpg",
];
const img = (i: number) => IMAGES[i % IMAGES.length];

/** the courses under each tab (titles below, per language) */
const COURSES: Record<ProgramTypeKey, CourseBase[]> = {
  diploma: [
    { id: "facilities-management", field: "industrial", duration: { n: 24, unit: "months" }, image: img(0) },
    { id: "instrumentation-control", field: "industrial", duration: { n: 24, unit: "months" }, image: img(1) },
    { id: "renewable-energy", field: "energy", duration: { n: 24, unit: "months" }, image: img(3) },
    { id: "diesel-engine", field: "energy", duration: { n: 24, unit: "months" }, image: img(2) },
    { id: "electrical-power", field: "energy", duration: { n: 24, unit: "months" }, image: img(5) },
    { id: "water-treatment", field: "water", duration: { n: 24, unit: "months" }, image: img(6) },
  ],
  short: [
    { id: "firefighting-basics", field: "safety", duration: { n: 2, unit: "weeks" }, image: img(4) },
    { id: "first-aid-cpr", field: "safety", duration: { n: 1, unit: "weeks" }, image: img(2) },
    { id: "instrument-troubleshooting", field: "industrial", duration: { n: 3, unit: "weeks" }, image: img(1) },
    { id: "plc-basics", field: "industrial", duration: { n: 4, unit: "weeks" }, image: img(0) },
    { id: "confined-space", field: "safety", duration: { n: 1, unit: "weeks" }, image: img(5) },
  ],
  summer: [
    { id: "young-engineers", field: "energy", duration: { n: 4, unit: "weeks" }, image: img(3) },
    { id: "solar-discovery", field: "energy", duration: { n: 3, unit: "weeks" }, image: img(6) },
    { id: "water-science-lab", field: "water", duration: { n: 3, unit: "weeks" }, image: img(2) },
    { id: "robotics-automation", field: "industrial", duration: { n: 4, unit: "weeks" }, image: img(0) },
    { id: "safety-juniors", field: "safety", duration: { n: 2, unit: "weeks" }, image: img(4) },
  ],
  qualification: [
    { id: "maintenance-technician", field: "industrial", duration: { n: 6, unit: "months" }, image: img(1) },
    { id: "power-plant-operator", field: "energy", duration: { n: 9, unit: "months" }, image: img(5) },
    { id: "desalination-operator", field: "water", duration: { n: 9, unit: "months" }, image: img(6) },
    { id: "hse-supervisor", field: "safety", duration: { n: 6, unit: "months" }, image: img(4) },
    { id: "electrical-technician", field: "energy", duration: { n: 6, unit: "months" }, image: img(3) },
  ],
};

/** Arabic counted nouns: 1 أسبوع, 2 أسبوعان, 3–10 أسابيع, 11+ أسبوعًا (same for months) */
function arDuration({ n, unit }: Duration): string {
  const w = unit === "weeks";
  if (n === 1) return w ? "دورة أسبوع واحد" : "برنامج شهر واحد";
  if (n === 2) return w ? "دورة أسبوعين" : "برنامج شهرين";
  if (n <= 10) return w ? `دورة ${n} أسابيع` : `برنامج ${n} أشهر`;
  return w ? `دورة ${n} أسبوعًا` : `برنامج ${n} شهرًا`;
}
const enDuration = ({ n, unit }: Duration) =>
  unit === "weeks" ? `${n} ${n === 1 ? "Week" : "Weeks"} Course` : `${n} Months Program`;

const copy: Localized<{
  heading: string;
  explore: string;
  prev: string;
  next: string;
  fields: Record<Field, string>;
  types: Record<ProgramTypeKey, { tab: string; title: string; description: string }>;
  courses: Record<string, string>;
}> = {
  en: {
    heading: "Programs",
    explore: "Explore",
    prev: "Previous courses",
    next: "Next courses",
    fields: { industrial: "Industrial Field", energy: "Energy Field", safety: "Safety Field", water: "Water Field" },
    types: {
      diploma: {
        tab: "Diploma Programs",
        title: "Diploma Programs",
        description:
          "The Diploma Program is designed to provide training to high school graduates to prepare them for entry-level jobs. The program offers participants with academic and job skills training to ensure that they have the abilities necessary to be successful in their future jobs.",
      },
      short: {
        tab: "Short Courses",
        title: "Short Courses",
        description:
          "Focused courses of a few days to a few weeks that build or refresh specific technical and safety skills for people already working in the energy and water industry.",
      },
      summer: {
        tab: "Summer Courses",
        title: "Summer Courses",
        description:
          "Hands-on summer programs that introduce students to the energy and water sector, with practical workshops in our labs and training spaces.",
      },
      qualification: {
        tab: "Qualification Programs",
        title: "Qualification Programs",
        description:
          "Programs that qualify technicians to the professional standards required by the national industry, combining classroom learning with on-the-job assessment.",
      },
    },
    courses: {
      "facilities-management": "Facilities Management",
      "instrumentation-control": "Instrumentation & Control",
      "renewable-energy": "Renewable Energy Technology",
      "diesel-engine": "Diesel Engine Operation",
      "electrical-power": "Electrical Power Systems",
      "water-treatment": "Water Treatment Operations",
      "firefighting-basics": "Firefighting Basics",
      "first-aid-cpr": "First Aid & CPR",
      "instrument-troubleshooting": "Instrument Troubleshooting",
      "plc-basics": "PLC Programming Basics",
      "confined-space": "Confined Space Entry",
      "young-engineers": "Young Engineers Camp",
      "solar-discovery": "Solar Energy Discovery",
      "water-science-lab": "Water Science Lab",
      "robotics-automation": "Robotics & Automation",
      "safety-juniors": "Safety First Juniors",
      "maintenance-technician": "Certified Maintenance Technician",
      "power-plant-operator": "Power Plant Operator",
      "desalination-operator": "Desalination Plant Operator",
      "hse-supervisor": "HSE Supervisor",
      "electrical-technician": "Electrical Technician",
    },
  },
  ar: {
    heading: "البرامج",
    explore: "استكشف",
    prev: "البرامج السابقة",
    next: "البرامج التالية",
    fields: { industrial: "المجال الصناعي", energy: "مجال الطاقة", safety: "مجال السلامة", water: "مجال المياه" },
    types: {
      diploma: {
        tab: "برامج الدبلوم",
        title: "برامج الدبلوم",
        description:
          "صُمّم برنامج الدبلوم لتدريب خريجي الثانوية العامة وتأهيلهم لوظائف المستوى المبتدئ، إذ يقدّم للمتدربين تدريبًا أكاديميًا ومهاريًا يضمن امتلاكهم القدرات اللازمة للنجاح في وظائفهم المستقبلية.",
      },
      short: {
        tab: "الدورات القصيرة",
        title: "الدورات القصيرة",
        description:
          "دورات مركّزة تمتد من أيام إلى أسابيع، تبني أو تجدّد مهارات تقنية ومهارات سلامة محددة للعاملين في قطاع الطاقة والمياه.",
      },
      summer: {
        tab: "الدورات الصيفية",
        title: "الدورات الصيفية",
        description:
          "برامج صيفية تطبيقية تعرّف الطلاب بقطاع الطاقة والمياه من خلال ورش عمل عملية في مختبراتنا ومساحات التدريب.",
      },
      qualification: {
        tab: "برامج التأهيل",
        title: "برامج التأهيل",
        description:
          "برامج تؤهل الفنيين وفق المعايير المهنية التي تتطلبها الصناعة الوطنية، وتجمع بين التعلّم في القاعات والتقييم في بيئة العمل.",
      },
    },
    courses: {
      "facilities-management": "إدارة المرافق",
      "instrumentation-control": "أجهزة القياس والتحكم",
      "renewable-energy": "تقنية الطاقة المتجددة",
      "diesel-engine": "تشغيل محركات الديزل",
      "electrical-power": "أنظمة القوى الكهربائية",
      "water-treatment": "عمليات معالجة المياه",
      "firefighting-basics": "أساسيات مكافحة الحريق",
      "first-aid-cpr": "الإسعافات الأولية والإنعاش القلبي",
      "instrument-troubleshooting": "تشخيص أعطال أجهزة القياس",
      "plc-basics": "أساسيات برمجة PLC",
      "confined-space": "الدخول إلى الأماكن المحصورة",
      "young-engineers": "معسكر المهندسين الصغار",
      "solar-discovery": "اكتشاف الطاقة الشمسية",
      "water-science-lab": "مختبر علوم المياه",
      "robotics-automation": "الروبوتات والأتمتة",
      "safety-juniors": "السلامة أولًا للناشئين",
      "maintenance-technician": "فني صيانة معتمد",
      "power-plant-operator": "مشغّل محطة توليد",
      "desalination-operator": "مشغّل محطة تحلية",
      "hse-supervisor": "مشرف الصحة والسلامة والبيئة",
      "electrical-technician": "فني كهرباء",
    },
  },
};

export function getHomePrograms(locale: Locale) {
  const c = copy[locale];
  const duration = locale === "ar" ? arDuration : enDuration;
  const types: HomeProgramType[] = (Object.keys(COURSES) as ProgramTypeKey[]).map((key) => ({
    key,
    ...c.types[key],
    href: "/programs",
    cards: COURSES[key].map((course) => {
      const title = c.courses[course.id] ?? course.id;
      return {
        id: `${key}-${course.id}`,
        title,
        field: c.fields[course.field],
        duration: duration(course.duration),
        image: course.image,
        // the Programs page, already searching for this course
        href: `/programs?q=${encodeURIComponent(title)}`,
      };
    }),
  }));
  return { heading: c.heading, explore: c.explore, prev: c.prev, next: c.next, types };
}

export type HomePrograms = ReturnType<typeof getHomePrograms>;

/**
 * The home tabs from Drupal:
 *   tab / title / text  — the Program Type term (name, description), in the term's order
 *   Explore             — the term's URL field, or the Programs page filtered on that type
 *   cards               — the programs of that type: title, industry, duration, image, link
 * Types without programs are left out. Returns null when there is nothing to show
 * (then the page uses the sample content).
 */
export function homeProgramsFromDrupal(locale: Locale, data: ProgramsData): HomePrograms | null {
  if (!data.live) return null;
  const c = copy[locale];
  const types: HomeProgramType[] = data.programTypes
    .map((type) => ({
      key: String(type.tid),
      tab: type.name,
      title: type.name,
      description: type.description,
      href: type.url || `/programs?type=${type.tid}`,
      cards: data.programs
        .filter((p) => p.terms.program_type?.tid === type.tid)
        .map<HomeProgramCard>((p) => ({
          id: p.id,
          title: p.title,
          field: p.terms.industry?.name ?? "",
          duration: p.terms.duration?.name ?? "",
          image: p.image,
          href: p.link,
        })),
    }))
    .filter((type) => type.cards.length > 0);
  if (!types.length) return null;
  return { heading: c.heading, explore: c.explore, prev: c.prev, next: c.next, types };
}
