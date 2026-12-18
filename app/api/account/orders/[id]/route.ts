import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(
  request: Request,
  { params }: RouteContext
) {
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

  const admin = createAdminClient();

  const { data: order, error } = await admin
    .from("orders")
    .select(`
      id,
      order_number,
      order_status,
      payment_status,
      payment_reference,
      customer_id,
      customer_name,
      customer_email,
      customer_phone,
      delivery_address,
      delivery_city,
      delivery_state,
      subtotal,
      delivery_fee,
      discount_amount,
      promotion_name,
      discount_percentage,
      total_amount,
      created_at,
      fulfillment_method,
      is_gift,
      gift_recipient_name,
      gift_recipient_phone,
      gift_message,
      notes,
      order_items (
        id,
        product_name,
        size,
        color,
        quantity,
        unit_price,
        total_price,
        discount_amount
      )
    `)
    .eq("id", id)
    .single();

  if (error || !order) {
    return NextResponse.json(
      { error: "Order not found." },
      { status: 404 }
    );
  }

  const emailMatches =
    !!user.email &&
    !!order.customer_email &&
    order.customer_email.toLowerCase() ===
      user.email.toLowerCase();

  let customerMatches = false;

  if (!emailMatches && order.customer_id) {
    const { data: customer } = await admin
      .from("customers")
      .select("user_id")
      .eq("id", order.customer_id)
      .maybeSingle();

    customerMatches = customer?.user_id === user.id;
  }

  if (!emailMatches && !customerMatches) {
    return NextResponse.json(
      { error: "Order not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    order: {
      ...order,
      items: order.order_items ?? [],
    },
  });
}