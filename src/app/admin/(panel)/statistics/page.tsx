import { deleteStatistic, reorderStatistics, saveStatistic } from "@/actions/admin/content";
import { PageHeader } from "@/components/admin/AdminShell";
import { CollectionEditor, type CollectionItem } from "@/components/admin/CollectionEditor";
import { requireAdmin } from "@/lib/auth";

export const instant = false;
export const metadata = { title: "Statistics" };

export default async function StatisticsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("statistics").select("id, label, value, is_active").order("display_order");
  const items = (data ?? []).map((s) => ({ ...s, shown: s.value ? `Shows: ${s.value}` : "No number yet, so it's hidden" })) as CollectionItem[];

  return (
    <>
      <PageHeader eyebrow="Homepage" title="Statistics" />
      <p className="-mt-4 mb-6 max-w-2xl text-muted">
        The numbers on your homepage. A statistic only appears once you type a real number for it, so nothing made-up is ever shown.
      </p>
      <CollectionEditor
        items={items}
        noun="statistic"
        titleField="label"
        subtitleField="shown"
        emptyText="No statistics yet. The homepage hides this section until one has a number."
        deleteText={'"{title}" will be deleted.'}
        newDefaults={{ is_active: true }}
        fields={[
          { name: "label", label: "Label", type: "text", max: 80, required: true, placeholder: "e.g. Projects Delivered" },
          { name: "value", label: "Number", type: "text", max: 20, placeholder: "e.g. 120+", hint: "Leave empty to hide it." },
          { name: "is_active", label: "Visible", type: "switch" },
        ]}
        onSave={saveStatistic}
        onDelete={deleteStatistic}
        onReorder={reorderStatistics}
      />
    </>
  );
}
