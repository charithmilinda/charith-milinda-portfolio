import { saveSettings } from "@/actions/admin/settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { FormField, SaveForm } from "@/components/admin/forms";
import { LinksInput } from "@/components/admin/inputs";
import { Card, Input, Textarea } from "@/components/ui/form";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/data";
import { readSettings } from "@/lib/admin";

export const instant = false;
export const metadata = { title: "Contact Information" };

export default async function ContactInfoPage() {
  const { supabase } = await requireAdmin();
  const { get, s, list } = await readSettings(supabase);
  const c = get("contact");
  const socials = Array.isArray(c.social_links)
    ? (c.social_links as { label?: unknown; url?: unknown }[]).filter((l) => typeof l?.label === "string" && typeof l?.url === "string").map((l) => ({ label: l.label as string, url: l.url as string }))
    : [];

  return (
    <>
      <PageHeader eyebrow="Content" title="Contact Information" />
      <p className="-mt-4 mb-6 max-w-2xl text-muted">Shown on the Contact page, in the footer and in the red contact panel. Anything left empty is simply not shown.</p>
      <Card className="max-w-3xl">
        <SaveForm action={saveSettings.bind(null, "contact")}>
          <FormField name="headline" label="Contact headline" required hint="One line per row.">
            <Textarea id="headline" name="headline" defaultValue={(list(c.headline).length ? list(c.headline) : DEFAULT_SETTINGS.contact.headline).join("\n")} rows={3} className="font-display text-xl uppercase" />
          </FormField>
          <div className="grid gap-6 md:grid-cols-2">
            <FormField name="email" label="Email" hint="Also where you'd reply to inquiries from.">
              <Input id="email" name="email" type="email" defaultValue={s(c.email)} maxLength={254} />
            </FormField>
            <FormField name="phone" label="Phone">
              <Input id="phone" name="phone" type="tel" defaultValue={s(c.phone)} maxLength={40} placeholder="+94 …" />
            </FormField>
            <FormField name="location" label="Location">
              <Input id="location" name="location" defaultValue={s(c.location)} maxLength={120} placeholder="e.g. Colombo, Sri Lanka" />
            </FormField>
            <FormField name="linkedin" label="LinkedIn profile">
              <Input id="linkedin" name="linkedin" type="url" defaultValue={s(c.linkedin)} maxLength={300} placeholder="https://www.linkedin.com/in/…" />
            </FormField>
          </div>
          <FormField name="social_links" label="Other links (optional)" htmlFor="">
            <LinksInput name="social_links" initial={socials} />
          </FormField>
        </SaveForm>
      </Card>
    </>
  );
}
