import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const ALLOWED_PREFIXES = new Set(["products", "categories", "site"]);

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const client = createAdminSupabaseClient();
  if (!client) return NextResponse.json({ error: "Supabase server access is not configured." }, { status: 503 });

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  const file = formData.get("file");
  const prefix = String(formData.get("prefix") || "site");
  if (!(file instanceof File) || !ALLOWED_TYPES.has(file.type) || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "Choose a supported image up to 5 MB." }, { status: 400 });
  }
  if (!ALLOWED_PREFIXES.has(prefix)) return NextResponse.json({ error: "Upload location is not allowed." }, { status: 400 });

  const extension = file.type === "image/jpeg" ? "jpg" : file.type.slice("image/".length);
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-").replace(/\.+/g, ".").slice(-100);
  const path = `${prefix}/${randomUUID()}-${safeName || `image.${extension}`}`;
  const { error } = await client.storage.from("store-assets").upload(path, Buffer.from(await file.arrayBuffer()), {
    cacheControl: "3600",
    contentType: file.type,
    upsert: false,
  });
  if (error) return NextResponse.json({ error: "Image upload failed." }, { status: 500 });
  const { data } = client.storage.from("store-assets").getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl });
}

