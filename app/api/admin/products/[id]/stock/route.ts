import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const stockQuantity = Number(
      body.stock_quantity
    );

    if (
      !Number.isInteger(stockQuantity) ||
      stockQuantity < 0
    ) {
      return NextResponse.json(
        {
          error:
            "Stock quantity must be a whole number greater than or equal to 0.",
        },
        { status: 400 }
      );
    }

    const adminSupabase = createAdminClient();

    const { data: product, error: productError } =
      await adminSupabase
        .from("products")
        .select(
          "id, name, stock_quantity, inventory_mode"
        )
        .eq("id", id)
        .single();

    if (productError || !product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    if (product.inventory_mode === "variant") {
      return NextResponse.json(
        {
          error:
            "This product uses Variant Stock. Update stock through the product variants instead.",
        },
        { status: 400 }
      );
    }

    const { data: updatedProduct, error: updateError } =
      await adminSupabase
        .from("products")
        .update({
          stock_quantity: stockQuantity,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select(
          "id, name, stock_quantity, inventory_mode"
        )
        .single();

    if (updateError) {
      console.error(
        "Error updating stock:",
        updateError
      );

      return NextResponse.json(
        {
          error:
            "Unable to update product stock.",
        },
        { status: 500 }
      );
    }

    // --------------------------------------------------
    // Invalidate cached pages
    // --------------------------------------------------

    revalidatePath("/admin/inventory");
    revalidatePath("/admin/products");
    revalidatePath("/admin/products/[id]", "page");
    revalidatePath(`/admin/products/${id}`);
    revalidatePath("/shop/[slug]", "page");
    revalidatePath("/products/[slug]", "page");
    revalidatePath("/shop");
    revalidatePath("/collections");
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      product: updatedProduct,
    });
  } catch (error) {
    console.error(
      "Unexpected stock update error:",
      error
    );

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}