import Image from "next/image";
import DrupalStories from "@/components/stories/DrupalStories";
import MediaCarousel from "@/components/Media";
import Breadcrumbs from "@/components/Breadcrumbs";
import DrupalTestimonials from "@/components/orbit/DrupalTestimonials";
import { getTeam } from "@/components/orbit/team";
import PageBanner from "@/components/ui/PageBanner";
import SectionTitle from "@/components/ui/SectionTitle";
import ArrowLink from "@/components/ui/ArrowLink";
import { getI18n, pageMetadata } from "@/lib/i18n/server";
import { getMediaSection } from "@/lib/mediaPosts";
import { MAX_SLIDER_POSTS } from "@/lib/news";

/** Up to 5 random Media Center posts (all categories) for the media carousel; null → built-in slides */
async function randomMediaPosts(locale: string) {
  const posts = await getMediaSection("posts", "all", locale);
  if (!posts?.length) return null;
  const shuffled = [...posts];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, MAX_SLIDER_POSTS);
}

export const generateMetadata = () => pageMetadata("community");

export default async function Community() {
  const { locale, t } = await getI18n();
  const s = t.sections;

  return (

    <div className="w-full wrapper bg-white">

      {/*<!--banner-->*/}
      <PageBanner page="community" image="/imgs/banners/banner-community.png" title={t.pages.community.title} subtitle={t.pages.community.desc} />

      {/*<!--breadcrumbs-->*/}
      <section className="breadcrumps">
        <div className="spacer-20"></div>
        <div className="container mx-auto h-full px-4">
          <Breadcrumbs />
        </div>
        <div className="spacer-20"></div>
      </section>

      {/*<!--media center-->*/}
      <section id="media-center" className="relative">

        <div className="spacer-40"></div>

        <div className="container mx-auto px-4">

          <SectionTitle>{t.community.mediaTitle}</SectionTitle>

          <div className="spacer-40"></div>

          {/* random Media Center posts, picked on the server (a new mix on every visit) */}
          <MediaCarousel items={(await randomMediaPosts(locale)) ?? undefined} />

          <div className="spacer-80"></div>

          <div className="flex justify-center">
            <ArrowLink href="/media-center" color="orange" className="fnt-orange">
              {t.common.viewMore}
            </ArrowLink>
          </div>

        </div>

        <div className="spacer-40"></div>
      </section>

      {/*<!--stories-->*/}
      <section id="stories">
        <div className="spacer-20"></div>

        <div className="container mx-auto px-4">
          <SectionTitle>
            {s.storiesA}<br />{s.storiesB} <span className="fnt-orange">{s.storiesHighlight}</span>
          </SectionTitle>
        </div>

        <div className="spacer-40"></div>

        {/* main images of the Success Stories posts (term 3), built-in photos if none */}
        <div className="container mx-auto px-4">
          <DrupalStories />
        </div>

         <div className="spacer-80"></div>
      </section>

      {/*<!--testimonies-->*/}
      <section id="testimonies">
        <div className="spacer-20"></div>

        <div className="container mx-auto px-4">
          <SectionTitle>
            {s.testimonialsA}<br />{s.testimonialsB} <span className="fnt-orange">{s.testimonialsHighlight}</span> {s.testimonialsC}
          </SectionTitle>
        </div>

        <div className="spacer-40"></div>

        {/* slider on phones, rotating orbit from tablets up */}
        {/* testimonies from Drupal by language (built-in team if Drupal has none) */}
        <DrupalTestimonials
          fallback={getTeam(locale)}
          label={s.testimonialsA}
          center={
            <Image src="/imgs/logos/logo-circle-white.svg" alt="EWA" width={344} height={306} priority className="h-auto w-full" />
          }
        />

         <div className="spacer-80"></div>
      </section>

    </div>
  );
}
