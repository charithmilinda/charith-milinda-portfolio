import { deleteTestimonial, reorderTestimonials, saveTestimonial } from "@/actions/admin/content";
import { PageHeader } from "@/components/admin/AdminShell";
import { CollectionEditor, type CollectionItem } from "@/components/admin/CollectionEditor";
import { requireAdmin } from "@/lib/auth";
import { storageUrl } from "@/lib/data";
import { BUCKETS } from "@/lib/env";

export const instant = false;
export const metadata = { title: "Testimonials" };

export default async function TestimonialsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("testimonials")
    .select("id, person_name, job_title, company, testimonial, profile_image, is_active")
    .order("display_order");
  const items = (data ?? []).map((t) => ({
    ...t,
    profile_image_url: storageUrl(t.profile_image, BUCKETS.site),
    who: [t.job_title, t.company].filter(Boolean).join(", "),
  })) as CollectionItem[];

  return (
    <>
      <PageHeader eyebrow="Homepage" title="Testimonials" />
      <p className="-mt-4 mb-6 max-w-2xl text-muted">
        Only add real words from real clients or colleagues, with their permission. New testimonials start hidden; switch one on when it&apos;s ready. The section stays
        hidden on your homepage until at least one is visible.
      </p>
      <CollectionEditor
        items={items}
        noun="testimonial"
        titleField="person_name"
        subtitleField="who"
        activeLabels={["Visible", "Hidden"]}
        emptyText="No testimonials yet. The homepage hides this section."
        deleteText={'The testimonial from {title} (and their photo) will be deleted for good.'}
        newDefaults={{ is_active: false }}
        fields={[
          { name: "person_name", label: "Name", type: "text", max: 120, required: true },
          { name: "job_title", label: "Job title", type: "text", max: 120 },
          { name: "company", label: "Company", type: "text", max: 120 },
          { name: "profile_image", label: "Photo (optional)", type: "image", folder: "testimonials", hint: "Square photos look best." },
          { name: "testimonial", label: "What they said", type: "textarea", max: 1500, required: true },
          { name: "is_active", label: "Visible", type: "switch" },
        ]}
        onSave={saveTestimonial}
        onDelete={deleteTestimonial}
        onReorder={reorderTestimonials}
      />
    </>
  );
}
