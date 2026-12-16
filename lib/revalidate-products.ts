import { revalidatePath } from "next/cache";

export function revalidateProductPages(slug?: string) {
  // Admin pages
  revalidatePath("/admin/products");
  revalidatePath("/admin/inventory");

  // Storefront pages (adjust if your routes differ)
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/collections");

  // Dynamic product routes
  revalidatePath("/shop/[slug]", "page");
  revalidatePath("/products/[slug]", "page");
  revalidatePath("/collections/[slug]", "page");

  if (slug) {
    revalidatePath(`/shop/${slug}`);
    revalidatePath(`/products/${slug}`);
  }
}