import type { Metadata } from "next";
import { ContactSection } from "@/components/home/ContactSection";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact",
  description: "Have a project in mind? Send an inquiry.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  return <ContactSection contact={settings.contact} as="h1" />;
}
