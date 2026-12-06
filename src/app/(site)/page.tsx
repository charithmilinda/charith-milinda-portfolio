import { Hero } from "@/components/home/Hero";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { Services } from "@/components/home/Services";
import { Statistics } from "@/components/home/Statistics";
import { Philosophy } from "@/components/home/Philosophy";
import { Testimonials } from "@/components/home/Testimonials";
import { ContactSection } from "@/components/home/ContactSection";
import { getFeaturedProjects, getServices, getSiteSettings, getStatistics, getTestimonials } from "@/lib/data";
import { SITE_URL } from "@/lib/env";

export default async function HomePage() {
  const [settings, featured, services, stats, testimonials] = await Promise.all([
    getSiteSettings(),
    getFeaturedProjects(3),
    getServices(),
    getStatistics(),
    getTestimonials(),
  ]);
  const name = settings.site.site_name;

  // Tells search engines who this website is about.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    url: SITE_URL,
    description: settings.site.meta_description,
    ...(settings.hero.image_url ? { image: settings.hero.image_url } : {}),
    ...(settings.contact.linkedin ? { sameAs: [settings.contact.linkedin] } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero hero={settings.hero} name={name} hasWork={featured.length > 0} />
      <FeaturedWork projects={featured} />
      <Services services={services} />
      <Statistics stats={stats} />
      <Philosophy about={settings.about} name={name} />
      <Testimonials items={testimonials} />
      <ContactSection contact={settings.contact} />
    </>
  );
}
