import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontSize: 9,
    fontFamily: "Helvetica",
    color: "#1a1a1a",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  brand: {
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  muted: {
    color: "#555",
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "bold",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  twoCols: {
    flexDirection: "row",
    gap: 16,
  },
  col: {
    flex: 1,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    paddingBottom: 4,
    marginBottom: 4,
    fontWeight: "bold",
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#e5e5e5",
    paddingVertical: 5,
  },
  cellItem: { flex: 2.5 },
  cellVariant: { flex: 1.5 },
  cellQty: { flex: 0.7, textAlign: "center" },
  cellMoney: { flex: 1.3, textAlign: "right" },
  totals: {
    marginTop: 12,
    alignSelf: "flex-end",
    width: "45%",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 6,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: "#1a1a1a",
    fontWeight: "bold",
    fontSize: 11,
  },
  footer: {
    marginTop: 24,
    fontSize: 8,
    color: "#666",
    borderTopWidth: 0.5,
    borderTopColor: "#ccc",
    paddingTop: 8,
  },
});

type InvoiceItem = {
  product_name: string;
  size: string | null;
  color: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  discount_amount: number;
};

export type InvoiceOrder = {
  order_number: string | null;
  created_at: string;
  order_status: string;
  payment_status: string;
  payment_reference: string | null;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string;
  delivery_address: string;
  delivery_city: string | null;
  delivery_state: string | null;
  subtotal: number;
  delivery_fee: number;
  discount_amount: number;
  promotion_name: string | null;
  total_amount: number;
  items: InvoiceItem[];
};

function money(value: number) {
  // Standard Helvetica in PDF may not render the ₦ glyph.
  // Using "NGN" guarantees it displays correctly.
  return `NGN ${Number(value ?? 0).toLocaleString("en-NG")}`;
}

export function InvoiceDocument({
  order,
}: {
  order: InvoiceOrder;
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>DC CLOTHINGS</Text>
            <Text style={styles.muted}>
              Premium Nigerian clothing
            </Text>
          </View>

          <View>
            <Text style={styles.sectionTitle}>Invoice</Text>
            <Text>No: {order.order_number ?? "—"}</Text>
            <Text>
              Date:{" "}
              {new Date(order.created_at).toLocaleDateString("en-NG")}
            </Text>
            <Text>
              Order status: {order.order_status.replace(/_/g, " ")}
            </Text>
            <Text>
              Payment: {order.payment_status.replace(/_/g, " ")}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.twoCols}>
            <View style={styles.col}>
              <Text style={styles.sectionTitle}>Billed to</Text>
              <Text>{order.customer_name}</Text>
              {order.customer_email && (
                <Text>{order.customer_email}</Text>
              )}
              <Text>{order.customer_phone}</Text>
            </View>

            <View style={styles.col}>
              <Text style={styles.sectionTitle}>
                Delivery address
              </Text>
              <Text>{order.delivery_address}</Text>
              <Text>
                {[order.delivery_city, order.delivery_state]
                  .filter(Boolean)
                  .join(", ")}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.tableHeader}>
            <Text style={styles.cellItem}>Item</Text>
            <Text style={styles.cellVariant}>Variant</Text>
            <Text style={styles.cellQty}>Qty</Text>
            <Text style={styles.cellMoney}>Unit price</Text>
            <Text style={styles.cellMoney}>Discount</Text>
            <Text style={styles.cellMoney}>Total</Text>
          </View>

          {order.items.map((item, index) => (
            <View key={index} style={styles.row}>
              <Text style={styles.cellItem}>
                {item.product_name}
              </Text>
              <Text style={styles.cellVariant}>
                {[item.color, item.size]
                  .filter(Boolean)
                  .join(" / ") || "—"}
              </Text>
              <Text style={styles.cellQty}>
                {item.quantity}
              </Text>
              <Text style={styles.cellMoney}>
                {money(item.unit_price)}
              </Text>
              <Text style={styles.cellMoney}>
                {Number(item.discount_amount ?? 0) > 0
                  ? `-${money(item.discount_amount)}`
                  : "—"}
              </Text>
              <Text style={styles.cellMoney}>
                {money(item.total_price)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text>Subtotal</Text>
            <Text>{money(order.subtotal)}</Text>
          </View>

          {Number(order.discount_amount ?? 0) > 0 && (
            <View style={styles.totalRow}>
              <Text>
                Discount
                {order.promotion_name
                  ? ` (${order.promotion_name})`
                  : ""}
              </Text>
              <Text>-{money(order.discount_amount)}</Text>
            </View>
          )}

          <View style={styles.totalRow}>
            <Text>Delivery fee</Text>
            <Text>{money(order.delivery_fee)}</Text>
          </View>

          <View style={styles.grandTotal}>
            <Text>Total</Text>
            <Text>{money(order.total_amount)}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text>Thank you for shopping with DC Clothings.</Text>
          {order.payment_reference && (
            <Text>
              Payment reference: {order.payment_reference}
            </Text>
          )}
        </View>
      </Page>
    </Document>
  );
}