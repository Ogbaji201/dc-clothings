import { notFound } from "next/navigation";
import { unstable_noStore as noStore } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import Header from "../../components/Header";
import ProductDetail from "../../components/ProductDetail";
import Footer from "../../components/Footer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function ProductPage({
  params,
}: ProductPageProps) {
  noStore();

  const { slug } = await params;

  const supabase = await createClient();

  const {
    data: product,
    error,
  } = await supabase
    .from("products")
    .select(`
      id,
      name,
      slug,
      description,
      base_price,
      stock_quantity,
      inventory_mode,
      product_images (
        id,
        image_url,
        alt_text,
        is_primary,
        display_order
      ),
      product_variants (
        id,
        size,
        color,
        price,
        stock_quantity,
        is_active
      )
    `)
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (error || !product) {
    notFound();
  }

  return (
    <>
      <Header />

      <main className="product-page">
        <div className="product-breadcrumb">
          <a href="/">Home</a>
          <span>/</span>
          <a href="/shop">Shop</a>
          <span>/</span>
          <span>{product.name}</span>
        </div>

        <ProductDetail product={product} />
      </main>

      <Footer />
    </>
  );
}