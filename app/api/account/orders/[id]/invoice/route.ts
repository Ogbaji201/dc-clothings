import { NextResponse } from "next/server";
import {
  renderToBuffer,
  type DocumentProps,
} from "@react-pdf/renderer";
import { createElement, type ReactElement } from "react";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { InvoiceDocument } from "@/lib/pdf/InvoiceDocument";

export const runtime = "nodejs";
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
      total_amount,
      created_at,
      order_items (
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

  const invoiceOrder = {
    order_number: order.order_number,
    created_at: order.created_at,
    order_status: order.order_status,
    payment_status: order.payment_status,
    payment_reference: order.payment_reference,
    customer_name: order.customer_name,
    customer_email: order.customer_email,
    customer_phone: order.customer_phone,
    delivery_address: order.delivery_address,
    delivery_city: order.delivery_city,
    delivery_state: order.delivery_state,
    subtotal: Number(order.subtotal ?? 0),
    delivery_fee: Number(order.delivery_fee ?? 0),
    discount_amount: Number(order.discount_amount ?? 0),
    promotion_name: order.promotion_name,
    total_amount: Number(order.total_amount ?? 0),
    items: (order.order_items ?? []).map((item: any) => ({
      product_name: item.product_name,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      unit_price: Number(item.unit_price ?? 0),
      total_price: Number(item.total_price ?? 0),
      discount_amount: Number(item.discount_amount ?? 0),
    })),
  };

  const pdfBuffer = await renderToBuffer(
    createElement(InvoiceDocument, {
      order: invoiceOrder,
    }) as ReactElement<DocumentProps>
  );

  const filename = `DCClothings-Invoice-${
    order.order_number ?? order.id
  }.pdf`;

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}