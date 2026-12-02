


import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { getAdminDashboardData } from "./actions";
import AnalyticsDashboard from "./components/AnalyticsDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const adminEmail = process.env.ADMIN_EMAIL
    ?.trim()
    .toLowerCase();

  if (
    !user?.email ||
    !adminEmail ||
    user.email.trim().toLowerCase() !== adminEmail
  ) {
    redirect("/admin/login");
  }

  const dashboardData = await getAdminDashboardData("30days");

  return (
    <main className="admin-page">
      <div className="admin-container">

        <div className="admin-header">
          <div>
            <p className="admin-eyebrow">
              DC CLOTHINGS / ADMIN
            </p>

            <h1>Dashboard</h1>

            <p>Welcome back, {user.email}</p>
          </div>
        </div>

        <AnalyticsDashboard
          initialData={dashboardData}
        />

      </div>
    </main>
  );
}
