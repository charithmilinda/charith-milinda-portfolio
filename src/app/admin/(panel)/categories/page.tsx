import { deleteCategory, reorderCategories, saveCategory } from "@/actions/admin/content";
import { PageHeader } from "@/components/admin/AdminShell";
import { CollectionEditor, type CollectionItem } from "@/components/admin/CollectionEditor";
import { requireAdmin } from "@/lib/auth";

export const instant = false;
export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("categories")
    .select("id, name, slug, description, is_active, projects(count)")
    .order("display_order");
  const items = (data ?? []).map(({ projects, ...c }) => ({
    ...c,
    count: `${(projects as unknown as { count: number }[])?.[0]?.count ?? 0} projects · /projects?category=${c.slug}`,
  })) as unknown as CollectionItem[];

  return (
    <>
      <PageHeader eyebrow="Content" title="Categories" />
      <p className="-mt-4 mb-6 max-w-2xl text-muted">The filters on your Projects page. Hidden categories don&apos;t show as filters, but their projects still appear.</p>
      <CollectionEditor
        items={items}
        noun="category"
        titleField="name"
        subtitleField="count"
        emptyText="No categories yet."
        deleteText={'"{title}" will be deleted. Its projects are kept but will have no category until you choose a new one.'}
        newDefaults={{ is_active: true }}
        fields={[
          { name: "name", label: "Name", type: "text", max: 80, required: true },
          { name: "slug", label: "Web address (slug)", type: "text", max: 120, hint: "Leave empty to make it from the name. Lowercase letters, numbers and dashes." },
          { name: "description", label: "Description", type: "textarea", max: 500, hint: "Optional. For your own reference." },
          { name: "is_active", label: "Visible", type: "switch" },
        ]}
        onSave={saveCategory}
        onDelete={deleteCategory}
        onReorder={reorderCategories}
      />
    </>
  );
}
