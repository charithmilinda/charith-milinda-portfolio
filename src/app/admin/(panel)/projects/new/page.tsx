import { NewProjectForm } from "@/components/admin/NewProjectForm";
import { PageHeader } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";

export const instant = false;
export const metadata = { title: "New project" };

export default async function NewProjectPage() {
  const { supabase } = await requireAdmin();
  const { data: categories } = await supabase.from("categories").select("id, name, slug").order("display_order");
  return (
    <>
      <PageHeader eyebrow="Projects" title="New project" />
      <NewProjectForm categories={categories ?? []} />
    </>
  );
}
