import { unstable_noStore as noStore } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import InventoryFilters from "../components/InventoryFilters";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Product = {
  id: string;
  name: string;
  slug: string;
  base_price: number;
  stock_quantity: number;
  inventory_mode: "product" | "variant";
  is_active: boolean;
  is_featured: boolean;
  category_id: string | null;
};

type ProductVariant = {
  id: string;
  product_id: string;
  size: string | null;
  color: string | null;
  stock_quantity: number;
  is_active: boolean;
};

type Category = {
  id: string;
  name: string;
};

type InventoryRow = {
  id: string;
  productId: string;
  variantId: string | null;
  name: string;
  slug: string;
  base_price: number;
  stock_quantity: number;
  inventory_mode: "product" | "variant";
  size: string | null;
  color: string | null;
  is_active: boolean;
  is_featured: boolean;
  category_id: string | null;
};

export default async function AdminInventoryPage() {
  noStore();

  const supabase = createAdminClient();

  const [
    { data: products, error: productsError },
    { data: variants, error: variantsError },
    { data: categories, error: categoriesError },
  ] = await Promise.all([
    supabase
      .from("products")
      .select(
        `
        id,
        name,
        slug,
        base_price,
        stock_quantity,
        inventory_mode,
        is_active,
        is_featured,
        category_id
      `
      )
      .order("name", { ascending: true }),

    supabase
      .from("product_variants")
      .select(
        `
        id,
        product_id,
        size,
        color,
        stock_quantity,
        is_active
      `
      )
      .eq("is_active", true),

    supabase
      .from("categories")
      .select("id, name")
      .order("name", { ascending: true }),
  ]);

  if (productsError) {
    console.error(
      "Error loading inventory products:",
      productsError
    );
  }

  if (variantsError) {
    console.error(
      "Error loading inventory variants:",
      variantsError
    );
  }

  if (categoriesError) {
    console.error(
      "Error loading inventory categories:",
      categoriesError
    );
  }

  const productList = (products ?? []) as Product[];
  const variantList = (variants ?? []) as ProductVariant[];
  const categoryList = (categories ?? []) as Category[];

  const variantsByProduct = new Map<
    string,
    ProductVariant[]
  >();

  for (const variant of variantList) {
    const existingVariants =
      variantsByProduct.get(variant.product_id) ?? [];
    existingVariants.push(variant);
    variantsByProduct.set(
      variant.product_id,
      existingVariants
    );
  }

  const inventoryRows: InventoryRow[] = [];

  for (const product of productList) {
    if (product.inventory_mode === "variant") {
      const productVariants =
        variantsByProduct.get(product.id) ?? [];

      for (const variant of productVariants) {
        inventoryRows.push({
          id: `${product.id}-${variant.id}`,
          productId: product.id,
          variantId: variant.id,
          name: product.name,
          slug: product.slug,
          base_price: Number(product.base_price ?? 0),
          stock_quantity: Number(
            variant.stock_quantity ?? 0
          ),
          inventory_mode: "variant",
          size: variant.size,
          color: variant.color,
          is_active: product.is_active,
          is_featured: product.is_featured,
          category_id: product.category_id,
        });
      }
    } else {
      inventoryRows.push({
        id: product.id,
        productId: product.id,
        variantId: null,
        name: product.name,
        slug: product.slug,
        base_price: Number(product.base_price ?? 0),
        stock_quantity: Number(
          product.stock_quantity ?? 0
        ),
        inventory_mode: "product",
        size: null,
        color: null,
        is_active: product.is_active,
        is_featured: product.is_featured,
        category_id: product.category_id,
      });
    }
  }

  return (
    <main className="admin-page">
      <div className="admin-page-header">
        <div>
          <p className="admin-eyebrow">Inventory</p>
          <h1>Inventory</h1>
          <p className="admin-page-introduction">
            View and manage the stock levels of products
            currently available in the DCClothings catalogue.
          </p>
        </div>
      </div>

      <section className="admin-section">
        <div className="admin-section-header">
          <div>
            <p className="admin-section-eyebrow">
              Product Inventory
            </p>
            <h2>Current Stock</h2>
          </div>
        </div>

        {productsError ||
        variantsError ||
        categoriesError ? (
          <div className="admin-empty-state">
            <h3>Unable to load complete inventory</h3>
            <p>
              There was a problem retrieving products,
              variants or categories. Check the server logs
              and refresh the page.
            </p>
          </div>
        ) : (
          <InventoryFilters
            products={inventoryRows}
            categories={categoryList}
            productCount={productList.length}
          />
        )}
      </section>
    </main>
  );
}