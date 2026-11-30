import Image from "next/image";
import DrupalDirectors, { DrupalManagement } from "@/components/directors/DrupalDirectors";
import Breadcrumbs from "@/components/Breadcrumbs";
import Link from "@/components/i18n/Link";
import PageBanner from "@/components/ui/PageBanner";
import SectionTitle from "@/components/ui/SectionTitle";
import LogoTicker from "@/components/ui/LogoTicker";
import { getI18n, pageMetadata } from "@/lib/i18n/server";
import { pagePaths } from "@/lib/pages";

import DrupalContent from "@/components/drupal/DrupalContent";
import DrupalSection from "@/components/drupal/DrupalSection";
import ChairmanMessage from "@/components/about/ChairmanMessage";

export const generateMetadata = () => pageMetadata("about");

const values = [
  { key: "excellence", icon: "excellence" },
  { key: "integrity", icon: "integrity" },
  { key: "collaboration", icon: "collaboration" },
  { key: "impact", icon: "impact" },
  { key: "safeEthics", icon: "safe-ethics" },
  { key: "professionalism", icon: "professionalism" },
] as const;

export default async function About() {
  const { t } = await getI18n();
  const a = t.about;

  return (

    <div className="w-full wrapper bg-white">

      {/*<!--banner-->*/}
      <PageBanner page="about" image="/imgs/banners/banner-about.png" title={t.pages.about.title} subtitle={t.pages.about.desc} />

      {/*<!--breadcrumbs-->*/}
      <section className="breadcrumps">
        <div className="spacer-20"></div>
        <div className="container mx-auto h-full px-4">
          <Breadcrumbs />
        </div>
        <div className="spacer-20"></div>
      </section>

      {/*<!--about-->*/}
      {/* content of Drupal page node 3 by language; the hand-written section is shown when
          Drupal has no content in this language (or is down) */}

        <DrupalContent
          nid={3}
          id="about"
          fallback={
            <section id="about" className="relative lg:pb-[15%]">

              <div className="spacer-20"></div>

              <div className="container mx-auto px-4 relative">

                <div className="flex flex-col md:flex-row">

                  <div className="md:w-1/2 py-4 md:p-8">

                    <SectionTitle>{a.title}</SectionTitle>

                    <div className="spacer-20"></div>

                    <p className="fnt-green text-base!">{a.intro}</p>

                    <div className="spacer-20"></div>

                    <div className="box box-orange px-6 py-8 md:px-8 md:py-12">
                      <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-start">
                        <div className="sm:w-[20%] shrink-0">
                          <Image src="/imgs/icons/vision.svg" alt="" width={150} height={150} className="mx-auto h-auto w-16 sm:w-auto"/>
                        </div>
                        <div className="sm:w-[80%]">
                          <h4 className="text-2xl! font-bold">{a.visionTitle}</h4>
                          <p>{a.vision}</p>
                        </div>
                      </div>
                    </div>

                    <div className="spacer-20"></div>

                  </div>

                  <div className="md:w-1/2 py-4 md:p-8">
                    <div className="box bg-[url(/imgs/bgs/about-sec1.jpg)] bg-cover bg-center h-full min-h-[260px] md:min-h-[110%]"></div>
                  </div>

                </div>

                {/* Mission: floats over the next section on large screens, stacks on smaller ones */}
                <div className="mission-div mt-4 lg:mt-0 lg:absolute lg:top-[93%] lg:w-[60%] framed">

                  <div className="box box-orange px-6 py-8 md:px-8 md:py-12">
                      <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-start">
                        <div className="sm:w-[15%] shrink-0">
                          <Image src="/imgs/icons/mission.svg" alt="" width={150} height={150} className="mx-auto h-auto w-16 sm:w-auto"/>
                        </div>
                        <div className="sm:w-[85%]">
                          <h4 className="text-2xl! font-bold">{a.missionTitle}</h4>
                          <p>{a.mission}</p>
                        </div>
                      </div>
                  </div>
                </div>

              </div>

 
            </section>
          }
        />

       {/*<!--values-->*/}
        <DrupalSection 
          nid={30} 
          id="values" 
          showSubTitle={false} 
          showTitle={false}
          fallback={
            <section id="values">
              <div className="spacer-40"></div>

              <div className="container mx-auto px-4">

                  <SectionTitle>{a.valuesTitle}</SectionTitle>

                  <div className="spacer-40"></div>

                  <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
                    {values.map((v) => (
                      <div key={v.key} className="text-center">
                        <Image src={`/imgs/icons/${v.icon}.svg`} alt="" width={150} height={150} className="mx-auto h-auto w-24 md:w-auto"/>
                        <p className="fnt-green font-bold">{a.values[v.key]}</p>
                      </div>
                    ))}
                  </div>

              </div>

              <div className="spacer-40"></div>
            </section>
          }

         />




      {/*<!--team: Chairman Message (components/about/ChairmanMessage.tsx; the message comes from the
          chairman's Drupal Team entry)-->*/}
      <ChairmanMessage />



      {/*<!--directors: Drupal Team content, Team Type "Board Member" — panorama, photos not stretched-->*/}
      <section id="directors" className="relative">
        <div className="spacer-40"></div>

        {/* teal, light italic, aligned to the start of the content (design) — .team-heading in app/custom.css */}
        <div className="container mx-auto px-4">
          <h2 className="team-heading">{a.boardTitle}</h2>
        </div>

        <div className="spacer-40"></div>

        <div className="container mx-auto px-4">
          <DrupalDirectors />
        </div>

        <div className="spacer-40"></div>
      </section>

      {/*<!--management: Team Type "Management" / "CEO" — slider with white fades at both sides-->*/}
      <section id="management" className="relative">
        {/* teal, light italic, aligned to the start of the content (design) — .team-heading in app/custom.css */}
        <div className="container mx-auto px-4">
          <h2 className="team-heading">{a.managementTitle}</h2>
        </div>

        <div className="spacer-40"></div>

        <div className="container mx-auto px-4">
          <DrupalManagement />
        </div>

        <div className="spacer-80"></div>
      </section>


      {/*<!--timeline-->

        <DrupalSection 
          nid={36} 
          id="values" 
          showSubTitle={false} 
          showTitle={false}
          fallback={
            <section id="timeline">
              <div className="spacer-40"></div>

              <div className="container mx-auto px-4">

                <SectionTitle>{a.timelineTitle}</SectionTitle>

                <div className="text-center">
                  <p className="font-thin fnt-green text-[20px]! md:text-[28px]! px-2 py-8 md:p-8">{a.timelineText}</p>

                  <div className="flex justify-center">
                    <ArrowLink href="#" color="orange" className="fnt-orange text-[22px]! md:text-[25px]!">
                      {t.common.download}
                    </ArrowLink>
                  </div>
                </div>

              </div>

              <div className="spacer-40"></div>
            </section>
          }

         />      

    */}

      {/*<!--sponsors: title + description, logo ticker, "become a sponsor" call to action-->*/}
      <section id="sponsors">
        <div className="spacer-40"></div>

        <div className="container mx-auto px-4">
          <SectionTitle>{a.sponsorsTitle}</SectionTitle>
          <p className="sponsors-desc">{a.sponsorsDesc}</p>
        </div>

        <div className="spacer-20"></div>

        {/* partner logos from Drupal: right → left in English, left → right in Arabic */}
        <div className="container mx-auto px-4">
          <LogoTicker nid={22} alt={t.common.partner} />
        </div>

        <div className="spacer-40"></div>

        <div className="container mx-auto px-4 text-center">
          <h3 className="sponsors-cta-title">{a.sponsorsCtaTitle}</h3>
          <Link href={pagePaths.sponsors} className="sponsors-cta">
            {a.sponsorsCta}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>

        <div className="spacer-80"></div>
      </section>

    </div>
  );
}
