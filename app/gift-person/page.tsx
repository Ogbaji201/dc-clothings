import { createClient } from "@/lib/supabase/server";
import Header from "../components/Header";
import GiftProductGrid from "../components/GiftProductGrid";
import Footer from "../components/Footer";

export default async function GiftPersonPage() {
  const supabase = await createClient();

  const { data: products, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      slug,
      description,
      base_price,
      stock_quantity,
      is_featured,
      categories (
        name,
        slug
      ),
      product_images (
        image_url,
        alt_text,
        is_primary
      )
    `)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gift products loading error:", error);
  }

  return (
    <>
      <Header />

      <main className="shop-page gift-page">
        <section className="shop-hero gift-hero">
          <div className="shop-hero-content">
            <p className="shop-eyebrow">DC CLOTHINGS</p>

            <h1>
              Give Something
              <br />
              Thoughtful.
            </h1>

            <p className="shop-introduction">
              Make someone feel special with a gift from
              DC Clothings. Choose their favourite pieces
              and let us deliver them directly.
            </p>

            <p className="gift-hero-note">
              Choose your gifts below. You can add a
              recipient and personal message during checkout.
            </p>
          </div>
        </section>

        <section className="shop-products-section">
          <div className="gift-section-heading">
            <p className="shop-eyebrow">THE GIFT COLLECTION</p>
            <h2>Choose a Gift</h2>
            <p>
              Explore our collection and select the items
              you would love to send.
            </p>
          </div>

          <GiftProductGrid products={products ?? []} />
        </section>
      </main>

      <Footer />
    </>
  );
}