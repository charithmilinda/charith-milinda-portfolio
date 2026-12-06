import { deleteService, reorderServices, saveService } from "@/actions/admin/content";
import { PageHeader } from "@/components/admin/AdminShell";
import { CollectionEditor, type CollectionItem } from "@/components/admin/CollectionEditor";
import { requireAdmin } from "@/lib/auth";

export const instant = false;
export const metadata = { title: "Services" };

export default async function ServicesPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("services").select("id, title, description, icon, is_active").order("display_order");

  return (
    <>
      <PageHeader eyebrow="Homepage" title="Services" />
      <p className="-mt-4 mb-6 max-w-2xl text-muted">The &quot;What I do&quot; section on your homepage.</p>
      <CollectionEditor
        items={(data ?? []) as CollectionItem[]}
        noun="service"
        titleField="title"
        subtitleField="description"
        emptyText="No services yet. The homepage hides this section until you add one."
        deleteText={'"{title}" will be removed from your homepage.'}
        newDefaults={{ is_active: true, icon: "clipboard-check" }}
        fields={[
          { name: "title", label: "Title", type: "text", max: 80, required: true },
          { name: "icon", label: "Icon", type: "icon" },
          { name: "description", label: "Description", type: "textarea", max: 400 },
          { name: "is_active", label: "Visible", type: "switch" },
        ]}
        onSave={saveService}
        onDelete={deleteService}
        onReorder={reorderServices}
      />
    </>
  );
}
