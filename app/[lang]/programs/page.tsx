import Breadcrumbs from "@/components/Breadcrumbs";
import PageBanner from "@/components/ui/PageBanner";
import ProgramsBrowser from "@/components/filter/ProgramsBrowser";
import { getI18n, pageMetadata } from "@/lib/i18n/server";
import { getProgramsData } from "@/lib/programsApi";

export const generateMetadata = () => pageMetadata("programs");

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Programs({ searchParams }: PageProps) {
  // a menu link to another filter (/programs?type=9 → ?type=11) while on this page starts the
  // browser again with that filter (its own filter clicks only update the address, no reload)
  const sp = await searchParams;
  const filterKey = ["type", "industry", "duration", "eligibility", "q", "page"].map((k) => String(sp[k] ?? "")).join("|");
  const { locale, t } = await getI18n();
  // programs + taxonomy filters from Drupal (built-in sample list if Drupal is down)
  const { programs, filters } = await getProgramsData(locale);

  return (

    <div className="w-full wrapper bg-white">

      {/*<!--banner-->*/}
      <PageBanner page="programs" image="/imgs/banners/banner-programs.png" title={t.pages.programs.title} subtitle={t.pages.programs.desc} />

      {/*<!--breadcrumbs-->*/}
      <section className="breadcrumps">
        <div className="spacer-20"></div>
        <div className="container mx-auto h-full px-4">
          <Breadcrumbs />
        </div>
        <div className="spacer-20"></div>
      </section>

      {/*<!--programs-->*/}
      <section id="programs" className="relative pb-[5%]">

        <div className="spacer-40"></div>

        <div className="container mx-auto px-4">

          {/* search, filter (collapsible on small screens) and the programs, 6 per page */}
          <ProgramsBrowser key={filterKey} programs={programs} filters={filters} />

        </div>

        <div className="spacer-40"></div>
      </section>

    </div>
  );
}
