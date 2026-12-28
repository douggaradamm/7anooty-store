import { cookies } from "next/headers";
import { normalizeLocale } from "@/lib/i18n";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getLocale() {
  const store = await cookies();
  const selected = store.get("7anooty-locale")?.value;
  if (selected) return normalizeLocale(selected);
  const client = await createServerSupabaseClient();
  if (!client) return "en" as const;
  const { data } = await client.from("site_settings").select("default_locale").eq("id", 1).maybeSingle();
  return normalizeLocale(data?.default_locale);
}
