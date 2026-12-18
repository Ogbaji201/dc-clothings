import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { unstable_noStore as noStore } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { canViewOrder } from "@/lib/account/canViewOrder";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type OrderPageProps = {
  params: Promise<{
    id: string;
  }>;
};

function formatStatus(status: string | null) {
  if (!status) return "—";
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default async function AccountOrderPage({
  params,
}: OrderPageProps) {
  noStore();

  const { id } = await params;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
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
        product_id,
        variant_id,
        product_name,
        size,
        color,
        quantity,
        unit_price,
        total_price,
        original_unit_price,
        discount_amount
      )
    `)
    .eq("id", id)
    .single();

  if (error || !order) {
    notFound();
  }

  const allowed = await canViewOrder(
    order,
    user.id,
    user.email
  );

  if (!allowed) {
    notFound();
  }

  const items = order.order_items ?? [];

  return (
    <main className="account-order-page">
      <Link href="/account" className="account-back-link">
        ← Back to account
      </Link>

      <div className="account-order-header">
        <div>
          <h1>
            Order {order.order_number ?? order.id}
          </h1>
          <p>
            Placed on{" "}
            {new Date(order.created_at).toLocaleDateString(
              "en-NG"
            )}
          </p>
        </div>

        <div className="account-order-statuses">
          <span
            className={`order-status order-status-${order.order_status}`}
          >
            {formatStatus(order.order_status)}
          </span>

          <span
            className={`payment-status payment-status-${order.payment_status}`}
          >
            {formatStatus(order.payment_status)}
          </span>
        </div>
      </div>

      <section className="account-order-section">
        <h2>Delivery details</h2>

        <p>
          <strong>{order.customer_name}</strong>
        </p>
        <p>{order.customer_email}</p>
        <p>{order.customer_phone}</p>
        <p>
          {order.delivery_address}
          {order.delivery_city
            ? `, ${order.delivery_city}`
            : ""}
          {order.delivery_state
            ? `, ${order.delivery_state}`
            : ""}
        </p>

        <p>
          Fulfillment:{" "}
          {formatStatus(order.fulfillment_method)}
        </p>

        {order.is_gift && (
          <div className="account-gift-details">
            <h3>Gift details</h3>
            <p>
              Recipient:{" "}
              {order.gift_recipient_name ?? "—"}
            </p>
            <p>
              Phone: {order.gift_recipient_phone ?? "—"}
            </p>
            {order.gift_message && (
              <p>Message: {order.gift_message}</p>
            )}
          </div>
        )}
      </section>

      <section className="account-order-section">
        <h2>Items</h2>

        <div className="admin-table-wrapper">
          <table className="admin-table account-order-items">
            <thead>
              <tr>
                <th>Item</th>
                <th>Variant</th>
                <th>Qty</th>
                <th>Unit price</th>
                <th>Discount</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item: any) => (
                <tr key={item.id}>
                  <td>{item.product_name}</td>

                  <td>
                    {[item.color, item.size]
                      .filter(Boolean)
                      .join(" / ") || "—"}
                  </td>

                  <td>{item.quantity}</td>

                  <td>
                    ₦
                    {Number(
                      item.unit_price ?? 0
                    ).toLocaleString("en-NG")}
                  </td>

                  <td>
                    {Number(
                      item.discount_amount ?? 0
                    ) > 0
                      ? `-₦${Number(
                          item.discount_amount
                        ).toLocaleString("en-NG")}`
                      : "—"}
                  </td>

                  <td>
                    ₦
                    {Number(
                      item.total_price ?? 0
                    ).toLocaleString("en-NG")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="account-order-section account-order-totals">
        <h2>Summary</h2>

        <div className="account-total-row">
          <span>Subtotal</span>
          <span>
            ₦
            {Number(order.subtotal ?? 0).toLocaleString(
              "en-NG"
            )}
          </span>
        </div>

        {Number(order.discount_amount ?? 0) > 0 && (
          <div className="account-total-row">
            <span>
              Discount
              {order.promotion_name
                ? ` (${order.promotion_name})`
                : ""}
              {Number(order.discount_percentage ?? 0) >
              0
                ? ` — ${order.discount_percentage}%`
                : ""}
            </span>
            <span>
              -₦
              {Number(
                order.discount_amount ?? 0
              ).toLocaleString("en-NG")}
            </span>
          </div>
        )}

        <div className="account-total-row">
          <span>Delivery fee</span>
          <span>
            ₦
            {Number(order.delivery_fee ?? 0).toLocaleString(
              "en-NG"
            )}
          </span>
        </div>

        <div className="account-total-row account-total-grand">
          <span>Total</span>
          <span>
            ₦
            {Number(order.total_amount ?? 0).toLocaleString(
              "en-NG"
            )}
          </span>
        </div>

        {order.payment_reference && (
          <p className="account-payment-reference">
            Payment reference: {order.payment_reference}
          </p>
        )}

        {order.notes && (
          <p className="account-order-notes">
            Notes: {order.notes}
          </p>
        )}
      </section>

      <div className="account-order-actions">
        <a
          href={`/api/account/orders/${order.id}/invoice`}
          className="account-invoice-button"
        >
          Download invoice (PDF)
        </a>
      </div>
    </main>
  );
}