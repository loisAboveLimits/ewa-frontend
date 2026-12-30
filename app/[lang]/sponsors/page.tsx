import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import CompanyNeedsForm from "@/components/companyNeeds/CompanyNeedsForm";
import PageBanner from "@/components/ui/PageBanner";
import SectionTitle from "@/components/ui/SectionTitle";
import { getI18n } from "@/lib/i18n/server";
import type { Localized } from "@/lib/i18n/config";

const copy: Localized<{ banner: string; bannerSub: string; crumb: string; badge: string; titleA: string; titleB: string; intro: string }> = {
  en: {
    banner: "Company Needs",
    bannerSub: "Partner with the academy to train the technical staff your company needs.",
    crumb: "Company Needs",
    badge: "Sponsors & partners",
    titleA: "Submit your company's",
    titleB: "technical staff needs",
    intro: "Partner with EWA to build a qualified Saudi workforce for your business. We design and deliver training around your needs, from day one to employment.",
  },
  ar: {
    banner: "احتياج الشركات",
    bannerSub: "اشترك مع الأكاديمية في تدريب الكوادر الفنية التي تحتاجها شركتك.",
    crumb: "احتياج الشركات",
    badge: "الرعاة والشركاء",
    titleA: "قدّم احتياج شركتك",
    titleB: "من الكوادر الفنية",
    intro: "كن شريكاً لأكاديمية الطاقة والمياه في بناء كوادر سعودية مؤهلة لأعمالك. نصمم برامج تدريبية حسب احتياجك وننفذها، من اليوم الأول حتى التوظيف.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getI18n();
  return { title: copy[locale].banner, description: copy[locale].intro };
}

/** Company Needs (/sponsors): sponsors send their technical staff needs; saved in Drupal (webform ewa_company_needs). */
export default async function CompanyNeeds() {
  const { locale } = await getI18n();
  const c = copy[locale];

  return (
    <div className="w-full wrapper bg-white">

      {/*<!--banner-->*/}
      <PageBanner image="/imgs/banners/banner-programs.png" title={c.banner} subtitle={c.bannerSub} />

      <section className="relative">
        <div className="container mx-auto px-4">
          <Breadcrumbs currentTitle={c.crumb} />

          <div className="spacer-20"></div>

          <p className="cn-badge">{c.badge}</p>
          <SectionTitle className="lg:max-w-[70%]">
            {c.titleA}<br /><span className="fnt-orange">{c.titleB}</span>
          </SectionTitle>
          <p className="cn-intro">{c.intro}</p>

          <div className="spacer-40"></div>

          <CompanyNeedsForm />
        </div>

        <div className="spacer-80"></div>
      </section>

    </div>
  );
}
