import { ArrowLink } from "@/components/site/ArrowLink";
import { Container, Eyebrow } from "@/components/site/Section";

export function NotFoundContent() {
  return (
    <Container className="relative flex min-h-[70vh] flex-col justify-center gap-8 overflow-hidden py-20">
      <div aria-hidden className="absolute -right-20 top-10 size-[360px] rounded-full bg-accent opacity-90" />
      <Eyebrow className="relative">Error 404</Eyebrow>
      <h1 className="relative font-display text-[clamp(56px,9vw,132px)] uppercase leading-[0.92]">
        Page<br />not found
      </h1>
      <p className="relative max-w-md text-muted">This page doesn&apos;t exist, or the project hasn&apos;t been published yet.</p>
      <ArrowLink href="/projects" className="relative">See all projects</ArrowLink>
    </Container>
  );
}
