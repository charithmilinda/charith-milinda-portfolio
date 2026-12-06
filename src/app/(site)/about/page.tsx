import type { Metadata } from "next";
import { Container, Eyebrow } from "@/components/site/Section";
import { Photo } from "@/components/site/Photo";
import { RichText } from "@/components/site/RichText";
import { ArrowLink } from "@/components/site/ArrowLink";
import { Philosophy } from "@/components/home/Philosophy";
import { Services } from "@/components/home/Services";
import { Statistics } from "@/components/home/Statistics";
import { getServices, getSiteSettings, getStatistics } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteSettings();
  return {
    title: "About",
    description: `About ${site.site_name}: engineering, project management, event fabrication, business operations and digital transformation.`,
    alternates: { canonical: "/about" },
  };
}

export default async function AboutPage() {
  const [settings, services, stats] = await Promise.all([getSiteSettings(), getServices(), getStatistics()]);
  const { about, site } = settings;
  return (
    <>
      <section aria-label="About" className="border-b border-line">
        <Container className="grid items-center gap-12 pb-16 pt-10 md:grid-cols-[1.2fr_1fr] md:pt-14">
          <div className="min-w-0">
            <Eyebrow>About me</Eyebrow>
            <h1 className="mb-8 mt-5 font-display text-[clamp(56px,8vw,120px)] uppercase leading-[0.92]">{site.site_name}</h1>
            {about.biography ? (
              <RichText text={about.biography} className="max-w-[620px] space-y-5 text-base leading-[1.8] text-ink-soft md:text-[17px]" />
            ) : (
              <p className="max-w-[620px] text-base leading-[1.8] text-ink-soft md:text-[17px]">{about.description}</p>
            )}
            <div className="mt-10 flex flex-wrap gap-10">
              <ArrowLink href="/projects" size="md">View projects</ArrowLink>
              <ArrowLink href="/contact" size="md">Get in touch</ArrowLink>
            </div>
          </div>
          <div className="relative h-[420px] md:h-[560px]">
            <div aria-hidden className="absolute right-0 top-0 aspect-square w-[78%] rounded-full bg-accent" />
            <Photo src={about.image_url ?? settings.hero.image_url} alt={`Portrait of ${site.site_name}`} sizes="(min-width: 768px) 40vw, 90vw" priority cutout={!about.image_url} className="absolute bottom-0 left-0 h-[88%] w-[70%]" imgClassName="grayscale" />
          </div>
        </Container>
      </section>
      <Philosophy about={about} name={site.site_name} showLink={false} />
      <Services services={services} />
      <Statistics stats={stats} />
    </>
  );
}
