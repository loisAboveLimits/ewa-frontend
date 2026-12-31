import Image from "next/image";
import { notFound } from "next/navigation";
import DrupalStories from "@/components/stories/DrupalStories";
import ContactForm from "@/components/Contact";
import BannerActions from "@/components/home/BannerActions";
import HeroScrollRadius from "@/components/home/HeroScrollRadius";
import DrupalTestimonials from "@/components/orbit/DrupalTestimonials";
import { getTeam } from "@/components/orbit/team";
import ProgramsTabs from "@/components/home/ProgramsTabs";
import { getHomePrograms, homeProgramsFromDrupal } from "@/lib/homePrograms";
import { getProgramsData } from "@/lib/programsApi";
import PageBanner from "@/components/ui/PageBanner";
import SectionTitle from "@/components/ui/SectionTitle";
import LogoTicker from "@/components/ui/LogoTicker";
import ArrowLink from "@/components/ui/ArrowLink";
import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { SITE_TITLE } from "@/lib/i18n/config";
import { getPageMeta } from "@/lib/banners";

import DrupalSection from "@/components/drupal/DrupalSection";

/* Home: the tab title is "Energy & Water Academy | أكاديمية الطاقة والمياه" in both languages
   (absolute = no " | site name" suffix); description from the Drupal sub title */
export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getI18n();
  const { description } = await getPageMeta("home", locale);
  return { title: { absolute: SITE_TITLE }, ...(description && { description }) };
}

/* sections
<DrupalSection nid={12} />                                  // main title + sub title + content
<DrupalSection nid={12} showSubTitle={false} />             // main title + content
<DrupalSection nid={12} showTitle={false} />                // sub title + content
<DrupalSection nid={12} showContent={false} />              // main title + sub title only
<DrupalSection nid={12} title={t.about.valuesTitle} />      // your title, Drupal sub title + content
<DrupalSection nid={12} title="Our Values" subTitle={<>Built on <span className="fnt-green">trust</span></>} />
*/

export default async function Home() {
  const { locale, t } = await getI18n();
  const s = t.sections;
  // Programs tabs: program types (taxonomy "programs") + their programs, from Drupal
  const homePrograms = homeProgramsFromDrupal(locale, await getProgramsData(locale));


  return (

    <div className="w-full wrapper bg-white">

      <PageBanner
        page="home"
        image="/imgs/banners/banner-home.png"
        align="center"
        gallerySlider
        titleClassName="home-hero-title"
        accentLastLine
        title={<><span className="text-white">{t.home.bannerLine1}</span><br /><span className="fnt-orange">{t.home.bannerLine2}</span></>}
        actions={<BannerActions locale={locale} />}
      />
      <HeroScrollRadius />


      {/*<!--about-->*/}
      <DrupalSection nid={2} id="about" showSubTitle={false} showTitle={false} />

      {/*<!--programs: a tab per program type (Drupal taxonomy "programs") + its programs as cards (lib/homePrograms.ts)-->*/}
      <section id="programs">
        <div className="container mx-auto px-4">
          <SectionTitle>{getHomePrograms(locale).heading}</SectionTitle>
          <div className="spacer-40"></div>
          <ProgramsTabs programs={homePrograms} />
        </div>
        <div className="spacer-80"></div>
      </section>

      {/*<!--media center: newest posts of every category, panorama slider (title + excerpt on hover)-->*/}
      <section id="stories">
        <div className="container mx-auto px-4">
          <SectionTitle>{t.pages.media.title}</SectionTitle>
        </div>

       
        <div className="container mx-auto px-4">
          <DrupalStories category="all" />
        </div>
      </section>

      {/*<!--testimonies-->*/}
      <section id="testimonies">
        <div className="spacer-20"></div>

        <div className="container mx-auto px-4">
          <SectionTitle>{t.home.testimonialsTitle}</SectionTitle>
        </div>

        {/* testimonies from Drupal by language — slider on phones, rotating orbit from tablets up.
            The built-in team is shown if Drupal has none. */}
        <DrupalTestimonials
          fallback={getTeam(locale)}
          label={s.testimonialsA}
          center={
            <Image src="/imgs/logos/logo-circle-white.svg" alt="EWA" width={344} height={306} priority className="h-auto w-full" />
          }
        />

         <div className="spacer-80"></div>
      </section>


      {/*<!--partners-->*/}
      <section id="partners">
        {/* partner logos — ticker: right → left in English, left → right in Arabic */}
        {/*<LogoTicker logos={[1, 2, 3, 4, 5, 6]} alt={t.common.partner} />*/}
        <div className="container mx-auto px-4">
          <LogoTicker nid={21} alt={t.common.partner} />
        </div>
        <div className="spacer-80"></div>
      </section>

      {/*<!--contact-->
      <section id="contact">
        <div className="spacer-20"></div>

        <div className="container mx-auto px-4">
          <SectionTitle>
            {s.contactA}<br /><span className="fnt-orange">{s.contactHighlight}</span>
          </SectionTitle>
        </div>

        <div className="spacer-40"></div>

        <div className="contactus-form px-4">
          <ContactForm />
        </div>

         <div className="spacer-80"></div>
      </section>
      */}

      {/*<!--contact banner: "Contact Us — stay connected" → Contact page (not in the new home design)-->
      <section id="contact-banner">
        <div className="container mx-auto px-4">
          <ContactBanner locale={locale} />
        </div>

        <div className="spacer-80"></div>
      </section>
      */}

    </div>
  );
}
