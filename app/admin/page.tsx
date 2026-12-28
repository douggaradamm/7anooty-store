import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (session?.role === "admin") redirect("/admin/overview");
  if (session?.role === "killswitch") redirect("/admin/kill-switch");
  redirect("/admin/login");
}

