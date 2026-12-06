import { Container } from "@/components/site/Section";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactDetails } from "@/components/contact/ContactDetails";
import type { SiteSettings } from "@/lib/types";

export function ContactSection({ contact, as = "h2" }: { contact: SiteSettings["contact"]; as?: "h1" | "h2" }) {
  const Heading = as;
  const lines = contact.headline;
  const hasDetails = Boolean(contact.email || contact.phone || contact.linkedin || contact.location || contact.social_links.length);
  return (
    <section id="contact" aria-label="Contact" className="relative overflow-hidden border-b border-line">
      <div aria-hidden className="absolute right-[-120px] top-0 hidden h-full w-[620px] rounded-tl-[340px] bg-accent xl:block" />
      <Container className="relative flex flex-col gap-6 py-12 md:flex-row md:gap-10 md:py-[72px]">
        <div className="flex items-center gap-3 font-display text-[22px] uppercase leading-none md:self-center md:vertical-label md:text-[30px]" aria-hidden>
          <span className="size-2 shrink-0 rounded-full bg-accent md:size-[9px]" />
          Let&apos;s Connect
        </div>
        <div className="flex min-w-0 flex-1 flex-wrap items-start gap-12">
          <div className="flex min-w-0 flex-1 basis-[520px] flex-col gap-8">
            <Heading className="font-display text-[clamp(46px,5.4vw,80px)] uppercase leading-[0.98]">
              {lines.map((line, i) => (
                <span key={i} className={i === lines.length - 1 ? "block text-accent" : "block"}>
                  {line}
                </span>
              ))}
            </Heading>
            <ContactForm className="max-w-[640px]" />
            {hasDetails && (
              // Phones: a red panel under the form. Larger screens: on the dark side, under the form,
              // clear of the red shape on the right.
              <div className="-mx-5 w-[calc(100%+40px)] rounded-tl-[160px] bg-accent px-6 py-12 pl-14 lg:mx-0 lg:w-full lg:max-w-[640px] lg:rounded-none lg:border-t lg:border-line lg:bg-transparent lg:px-0 lg:pt-8 lg:pb-0">
                <ContactDetails contact={contact} className="lg:grid lg:grid-cols-2 lg:gap-x-8 lg:gap-y-5" />
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
