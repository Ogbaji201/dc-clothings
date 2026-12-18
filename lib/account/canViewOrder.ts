import { createAdminClient } from "@/lib/supabase/admin";

export async function canViewOrder(
  order: {
    customer_id: string | null;
    customer_email: string | null;
  },
  userId: string,
  userEmail?: string | null
) {
  // 1. Email match (covers guest orders later linked by email)
  if (
    userEmail &&
    order.customer_email &&
    order.customer_email.toLowerCase() === userEmail.toLowerCase()
  ) {
    return true;
  }

  // 2. Customer row linked to this auth user
  if (!order.customer_id) return false;

  const admin = createAdminClient();

  const { data: customer, error } = await admin
    .from("customers")
    .select("user_id")
    .eq("id", order.customer_id)
    .maybeSingle();

  if (error || !customer) {
    return false;
  }

  return customer.user_id === userId;
}