import Link from "@/components/i18n/Link";
import Image from "next/image";
import Breadcrumbs from "@/components/Breadcrumbs";
import DrupalCareers from "@/components/DrupalCareers";
import PageBanner from "@/components/ui/PageBanner";
import SectionTitle from "@/components/ui/SectionTitle";
import { getI18n, pageMetadata } from "@/lib/i18n/server";

import DrupalSection from "@/components/drupal/DrupalSection";
import BecomeTrainee from "@/components/join/BecomeTrainee";

export const generateMetadata = () => pageMetadata("join");

export default async function Join() {
  const { t } = await getI18n();
  const j = t.join;

  const requirements = [
    { icon: "ksa", label: <>{j.requirements.citizen}</> },
    { icon: "grad-cap-big", label: <><span className="ltr-text">{j.requirements.highSchoolA}</span><br />{j.requirements.highSchoolB}</> },
    { icon: "vision-big", label: <>{j.requirements.ageA}<br />{j.requirements.ageB}</> },
  ];

  return (

    <div className="w-full wrapper bg-white">

      {/*<!--banner-->*/}
      <PageBanner page="join" image="/imgs/banners/banner-join.png" title={t.pages.join.title} subtitle={t.pages.join.desc} />

      {/*<!--breadcrumbs-->*/}
      <section className="breadcrumps">
        <div className="spacer-20"></div>
        <div className="container mx-auto h-full px-4">
          <Breadcrumbs />
        </div>
        <div className="spacer-20"></div>
      </section>

      {/*<!--trainee-->*/}
      {/* Join_Us design — components/join/BecomeTrainee.tsx */}
      <BecomeTrainee />

      {/*<!--requirements-->
        <DrupalSection 
          nid={71} 
          id="requirements" 
          showSubTitle={false} 
          showTitle={false}
          fallback={
            <section id="requirements">
              <div className="spacer-40"></div>

              <div className="container mx-auto px-4">

                <h2 className="font-bold title fnt-green">{j.requirementsTitle}</h2>

                <div className="spacer-40"></div>

                <div className="mx-auto grid max-w-4xl grid-cols-2 items-start gap-6 md:grid-cols-4">
                  {requirements.map((r) => (
                    <div key={r.icon} className="text-center">
                      <Image src={`/imgs/icons/${r.icon}.svg`} alt="" width={150} height={150} className="mx-auto h-auto w-24 md:w-auto"/>
                      <p className="fnt-green font-bold">{r.label}</p>
                    </div>
                  ))}

                  <Link href="#" className="text-center">
                    <Image src="/imgs/icons/plus.svg" alt="" width={150} height={150} className="mx-auto h-auto w-24 md:w-auto"/>
                    <p className="fnt-green font-bold">{t.common.more}</p>
                  </Link>
                </div>

              </div>

              <div className="spacer-40"></div>
            </section>
          }

         />

      */}



      {/*<!--careers-->*/}
      <section id="careers">
        <div className="spacer-40"></div>

        <div className="container mx-auto px-4">

          <SectionTitle>{j.careersTitle}</SectionTitle>

          <div className="spacer-40"></div>

          {/* careers from Drupal (content type "careers"), built-in jobs if none */}
          <DrupalCareers />

          <div className="spacer-80"></div>
        </div>

        <div className="spacer-40"></div>
      </section>

    </div>
  );
}
