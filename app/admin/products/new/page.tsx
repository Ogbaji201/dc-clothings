import { unstable_noStore as noStore } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import NewProductForm from "../../components/NewProductForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function NewProductPage() {
  noStore();

  const supabase = createAdminClient();

  const {
    data: categories,
    error,
  } = await supabase
    .from("categories")
    .select("id, name")
    .order("name", {
      ascending: true,
    });

  if (error) {
    console.error(
      "Error loading product categories:",
      error
    );
  }

  return (
    <NewProductForm
      categories={categories ?? []}
    />
  );
}