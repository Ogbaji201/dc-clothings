import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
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

  // Find the customer profile linked to this auth user.
  let customerId: string | null = null;

  const { data: customer } = await admin
    .from("customers")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (customer?.id) {
    customerId = customer.id;
  }

  const ordersMap = new Map<string, any>();

  const selectFields = `
    id,
    order_number,
    order_status,
    payment_status,
    total_amount,
    subtotal,
    delivery_fee,
    discount_amount,
    created_at
  `;

  if (customerId) {
    const { data, error } = await admin
      .from("orders")
      .select(selectFields)
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false });

    if (!error && data) {
      data.forEach((order) => ordersMap.set(order.id, order));
    }
  }

  if (user.email) {
    const { data, error } = await admin
      .from("orders")
      .select(selectFields)
      .ilike("customer_email", user.email)
      .order("created_at", { ascending: false });

    if (!error && data) {
      data.forEach((order) => ordersMap.set(order.id, order));
    }
  }

  const orders = Array.from(ordersMap.values()).sort(
    (a, b) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
  );

  return NextResponse.json({ orders });
}