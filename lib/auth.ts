import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getAdminSession() {
  const client = await createServerSupabaseClient();
  if (!client) return null;
  const { data: { user } } = await client.auth.getUser();
  if (!user) return null;
  const { data: membership } = await client.from("admin_members").select("role").eq("user_id", user.id).maybeSingle();
  return membership?.role === "admin" ? { client, user } : null;
}

export async function requireAdmin() {
  const client = await createServerSupabaseClient();
  if (!client) redirect("/admin/login?error=config");
  const { data: { user } } = await client.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: membership } = await client.from("admin_members")
    .select("role").eq("user_id", user.id).maybeSingle();
  if (membership?.role !== "admin") redirect("/admin/login?error=unauthorized");
  return { client, user };
}
