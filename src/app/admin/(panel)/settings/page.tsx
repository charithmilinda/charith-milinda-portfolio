import { saveSettings } from "@/actions/admin/settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { FormField, ImageUpload, SaveForm } from "@/components/admin/forms";
import { Card, Input, Textarea } from "@/components/ui/form";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_SETTINGS, storageUrl } from "@/lib/data";
import { BUCKETS } from "@/lib/env";
import { readSettings } from "@/lib/admin";

export const instant = false;
export const metadata = { title: "Website Settings" };

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { get, s } = await readSettings(supabase);
  const site = get("site");
  const d = DEFAULT_SETTINGS.site;

  return (
    <>
      <PageHeader eyebrow="Settings" title="Website Settings" />
      <Card className="max-w-4xl">
        <SaveForm action={saveSettings.bind(null, "site")}>
          <div className="grid gap-6 md:grid-cols-2">
            <FormField name="site_name" label="Your name (shown as the logo)" required hint="Shown in capitals in the header, e.g. CHARITH MILINDA.">
              <Input id="site_name" name="site_name" defaultValue={s(site.site_name) || d.site_name} maxLength={80} />
            </FormField>
            <FormField name="site_title" label="Website title" required hint="The title in browser tabs and Google results. Best under 60 characters.">
              <Input id="site_title" name="site_title" defaultValue={s(site.site_title) || d.site_title} maxLength={70} />
            </FormField>
          </div>
          <FormField name="meta_description" label="Website description" required hint="The text under your title in Google results. Best under 160 characters.">
            <Textarea id="meta_description" name="meta_description" defaultValue={s(site.meta_description) || d.meta_description} maxLength={170} />
          </FormField>
          <div className="grid gap-8 md:grid-cols-[220px_1fr]">
            <ImageUpload
              name="favicon_path"
              folder="favicon"
              initialPath={s(site.favicon_path) || null}
              initialUrl={storageUrl(s(site.favicon_path) || null, BUCKETS.site)}
              label="Favicon (browser tab icon)"
              hint="A square PNG, at least 512 × 512. Without one, the red circle is used."
              accept="image/png,image/x-icon,image/webp,image/jpeg"
              crop={{ width: 512, height: 512 }}
              keepPng
              aspect="aspect-square max-w-40"
            />
            <ImageUpload
              name="social_image_path"
              folder="social"
              initialPath={s(site.social_image_path) || null}
              initialUrl={storageUrl(s(site.social_image_path) || null, BUCKETS.site)}
              label="Social sharing image"
              hint="Shown when your website is shared on LinkedIn, WhatsApp, etc. It's cropped to 1200 × 630. Without one, a picture with your name is made automatically."
              crop={{ width: 1200, height: 630 }}
              aspect="aspect-[1200/630]"
            />
          </div>
        </SaveForm>
      </Card>
    </>
  );
}
