import { saveSettings } from "@/actions/admin/settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { FormField, ImageUpload, SaveForm } from "@/components/admin/forms";
import { RichTextArea } from "@/components/admin/inputs";
import { Card, CardTitle, Input, Textarea } from "@/components/ui/form";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_SETTINGS, storageUrl } from "@/lib/data";
import { BUCKETS } from "@/lib/env";
import { readSettings } from "@/lib/admin";

export const instant = false;
export const metadata = { title: "About / Profile" };

export default async function ProfilePage() {
  const { supabase } = await requireAdmin();
  const { get, s, list } = await readSettings(supabase);
  const hero = get("hero");
  const about = get("about");
  const d = DEFAULT_SETTINGS;
  const linesOf = (v: unknown, fallback: string[]) => (list(v).length ? list(v) : fallback).join("\n");

  return (
    <>
      <PageHeader eyebrow="Content" title="About / Profile" />
      <div className="flex flex-col gap-8">
        <Card>
          <CardTitle>Homepage hero (top of the homepage)</CardTitle>
          <SaveForm action={saveSettings.bind(null, "hero")} className="mt-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="flex flex-col gap-6">
                <FormField name="label" label="Small label above the headline">
                  <Input id="label" name="label" defaultValue={s(hero.label) || d.hero.label} maxLength={60} />
                </FormField>
                <FormField name="headline" label="Headline" required hint="One line per row, as it appears on the page (up to 6 lines).">
                  <Textarea id="headline" name="headline" defaultValue={linesOf(hero.headline, d.hero.headline)} rows={5} className="font-display text-xl uppercase" />
                </FormField>
                <FormField name="description" label="Short introduction">
                  <Textarea id="description" name="description" defaultValue={s(hero.description) || d.hero.description} maxLength={300} />
                </FormField>
                <div className="grid gap-6 sm:grid-cols-2">
                  <FormField name="button_label" label="Button text">
                    <Input id="button_label" name="button_label" defaultValue={s(hero.button_label) || d.hero.button_label} maxLength={40} />
                  </FormField>
                  <FormField name="side_words" label="Words down the side" hint="One per line.">
                    <Textarea id="side_words" name="side_words" defaultValue={linesOf(hero.side_words, d.hero.side_words)} rows={4} />
                  </FormField>
                </div>
              </div>
              <ImageUpload
                name="image_path"
                folder="hero"
                initialPath={s(hero.image_path) || null}
                initialUrl={storageUrl(s(hero.image_path) || null, BUCKETS.site)}
                label="Hero photo (optional)"
                hint="A portrait or project photo shown inside the red circle. Without one, the circle stays plain red."
                aspect="aspect-square"
              />
            </div>
          </SaveForm>
        </Card>

        <Card>
          <CardTitle>About (philosophy section and About page)</CardTitle>
          <SaveForm action={saveSettings.bind(null, "about")} className="mt-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="flex flex-col gap-6">
                <FormField name="label" label="Section label">
                  <Input id="about-label" name="label" defaultValue={s(about.label) || d.about.label} maxLength={60} />
                </FormField>
                <FormField name="headline" label="Headline" required hint="One line per row.">
                  <Textarea id="about-headline" name="headline" defaultValue={linesOf(about.headline, d.about.headline)} rows={4} className="font-display text-xl uppercase" />
                </FormField>
                <FormField name="description" label="Short text (homepage)">
                  <Textarea id="about-description" name="description" defaultValue={s(about.description) || d.about.description} maxLength={1200} rows={5} />
                </FormField>
              </div>
              <ImageUpload
                name="image_path"
                folder="about"
                initialPath={s(about.image_path) || null}
                initialUrl={storageUrl(s(about.image_path) || null, BUCKETS.site)}
                label="Your photo (optional)"
                hint="Shown on the About page."
                aspect="aspect-[4/5]"
              />
            </div>
            <FormField name="biography" label="Full biography (About page)" hint="Your story, experience and background. Use the buttons for headings and lists.">
              <RichTextArea id="biography" name="biography" defaultValue={s(about.biography)} maxLength={10000} rows={14} placeholder="Write about your background, experience and the kind of work you do…" />
            </FormField>
          </SaveForm>
        </Card>
      </div>
    </>
  );
}
