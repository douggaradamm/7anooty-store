import { redirect } from "next/navigation";
import { getAdminRole } from "@/lib/admin-session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function getAdminSession() {
  const role = await getAdminRole();
  if (!role) return null;
  return { role, user: { id: `code-${role}`, email: role === "admin" ? "Administrator" : "Kill switch" } };
}

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session || session.role !== "admin") redirect("/admin/login");
  const client = createAdminSupabaseClient();
  if (!client) redirect("/admin/login?error=config");
  return { client, user: session.user };
}

export async function requireKillswitch() {
  const session = await getAdminSession();
  if (!session || session.role !== "killswitch") redirect("/admin/login");
  const client = createAdminSupabaseClient();
  if (!client) redirect("/admin/login?error=config");
  return { client };
}

