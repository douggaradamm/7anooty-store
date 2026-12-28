"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin, requireKillswitch } from "@/lib/auth";
import { clearAdminSession, matchesAccessCode, setAdminSession } from "@/lib/admin-session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DEFAULT_SETTINGS, type OrderStatus, type ProductImage } from "@/lib/types";

export type ActionState = { error?: string; success?: string };

const emailSchema = z.string().trim().email().max(254);
const jsonObject = z.record(z.string(), z.unknown());
function parseJson<T>(value: FormDataEntryValue | null, fallback: T): T | null {
  if (typeof value !== "string" || value.trim() === "") return fallback;
  try { return JSON.parse(value) as T; } catch { return null; }
}

export async function loginAdminAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const accessCode = String(formData.get("access_code") || "");
  const adminCode = process.env.ADMIN_ACCESS_CODE;
  const killswitchCode = process.env.KILLSWITCH_ACCESS_CODE;
  if (!adminCode || !killswitchCode) return { error: "Admin access codes are not configured yet." };
  if (accessCode.length < 20 || accessCode.length > 200) return { error: "Access code is incorrect." };

  if (matchesAccessCode(accessCode, killswitchCode)) {
    await setAdminSession("killswitch");
    redirect("/admin/kill-switch");
  }
  if (matchesAccessCode(accessCode, adminCode)) {
    await setAdminSession("admin");
    redirect("/admin/overview");
  }
  return { error: "Access code is incorrect." };
}

export async function logoutAdminAction() {
  await clearAdminSession();
  redirect("/admin/login");
}

export async function toggleMaintenanceModeAction() {
  const { client } = await requireKillswitch();
  const { data: settings, error: readError } = await client
    .from("site_settings").select("maintenance_mode").eq("id", 1).maybeSingle();
  if (readError || !settings) redirect("/admin/kill-switch?error=read");
  const maintenanceMode = !settings.maintenance_mode;
  const { error: updateError } = await client
    .from("site_settings").update({ maintenance_mode: maintenanceMode }).eq("id", 1);
  if (updateError) redirect("/admin/kill-switch?error=save");
  revalidatePath("/", "layout");
  revalidatePath("/admin/kill-switch");
  redirect(`/admin/kill-switch?state=${maintenanceMode ? "on" : "off"}`);
}

const productInput = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(1).max(180),
  slug: z.string().trim().min(1).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().max(10000).optional().default(""),
  price: z.coerce.number().min(0).max(100000000),
  compare_at_price: z.preprocess(
    (value) => value === "" || value === null || value === undefined ? undefined : value,
    z.coerce.number().min(0).max(100000000).optional()
  ),
  category_id: z.union([z.string().uuid(), z.literal("")]).optional(),
  stock_quantity: z.coerce.number().int().min(0).max(10000000),
  is_available: z.string().optional(),
  is_featured: z.string().optional(),
  status: z.enum(["draft", "published"]),
});

const variationInput = z.array(z.object({
  name: z.string().trim().min(1).max(120),
  sku: z.string().trim().max(120).nullable().optional(),
  price_delta: z.coerce.number().min(-100000).max(100000),
  stock_quantity: z.coerce.number().int().min(0).max(10000000),
  is_available: z.boolean().default(true),
})).max(80);

export async function saveProductAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const { client } = await requireAdmin();
  const parsed = productInput.safeParse({
    id: String(formData.get("id") || ""),
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || "",
    price: formData.get("price"),
    compare_at_price: formData.get("compare_at_price") || "",
    category_id: formData.get("category_id") || "",
    stock_quantity: formData.get("stock_quantity"),
    is_available: formData.get("is_available"),
    is_featured: formData.get("is_featured"),
    status: formData.get("status"),
  });
  if (!parsed.success) return { error: "Check the product fields and try again." };

  const images = parseJson<ProductImage[]>(formData.get("images_json"), []);
  const variations = parseJson<unknown>(formData.get("variations_json"), []);
  const parsedVariations = variationInput.safeParse(variations);
  if (!Array.isArray(images) || images.length > 20 || images.some((image) => !image.image_url || !/^https:\/\//.test(image.image_url))) {
    return { error: "Product images must be valid secure URLs." };
  }
  if (!parsedVariations.success) return { error: "Check the product variation rows and try again." };

  const values = parsed.data;
  const payload = {
    name: values.name,
    slug: values.slug,
    description: values.description,
    price: values.price,
    compare_at_price: values.compare_at_price ?? null,
    category_id: values.category_id || null,
    stock_quantity: values.stock_quantity,
    is_available: formData.get("is_available") === "on",
    is_featured: formData.get("is_featured") === "on",
    status: values.status,
    updated_at: new Date().toISOString(),
  };

  let productId = values.id || "";
  let productError;
  if (productId) {
    const result = await client.from("products").update(payload).eq("id", productId).select("id").single();
    productError = result.error;
  } else {
    const result = await client.from("products").insert(payload).select("id").single();
    productId = result.data?.id || "";
    productError = result.error;
  }
  if (productError || !productId) {
    return { error: productError?.code === "23505" ? "That product URL is already in use." : "The product could not be saved." };
  }

  await client.from("product_images").delete().eq("product_id", productId);
  if (images.length) {
    const imageRows = images.map((image, index) => ({
      product_id: productId,
      image_url: image.image_url,
      alt_text: image.alt_text || values.name,
      position: index,
    }));
    const { error } = await client.from("product_images").insert(imageRows);
    if (error) return { error: "The product was saved, but its image list could not be updated." };
  }

  await client.from("product_variations").delete().eq("product_id", productId);
  if (parsedVariations.data.length) {
    const variationRows = parsedVariations.data.map((variation) => ({
      ...variation,
      product_id: productId,
      sku: variation.sku || null,
    }));
    const { error } = await client.from("product_variations").insert(variationRows);
    if (error) return { error: "The product was saved, but its variation list could not be updated." };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  redirect("/admin/products?saved=1");
}

export async function deleteProductAction(formData: FormData) {
  const { client } = await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!z.string().uuid().safeParse(id).success) redirect("/admin/products?error=invalid");
  const { data: images } = await client.from("product_images").select("image_url").eq("product_id", id);
  const paths = (images || []).flatMap((item) => {
    const marker = "/storage/v1/object/public/store-assets/";
    const index = item.image_url.indexOf(marker);
    return index >= 0 ? [decodeURIComponent(item.image_url.slice(index + marker.length))] : [];
  });
  if (paths.length) await client.storage.from("store-assets").remove(paths);
  const { error } = await client.from("products").delete().eq("id", id);
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  redirect(error ? "/admin/products?error=delete" : "/admin/products?deleted=1");
}

const categoryInput = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().max(5000).optional().default(""),
  image_url: z.union([z.string().url(), z.literal("")]).optional().default(""),
  is_featured: z.string().optional(),
  is_visible: z.string().optional(),
});

export async function saveCategoryAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const { client } = await requireAdmin();
  const parsed = categoryInput.safeParse({
    id: String(formData.get("id") || ""),
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || "",
    image_url: formData.get("image_url") || "",
    is_featured: formData.get("is_featured"),
    is_visible: formData.get("is_visible"),
  });
  if (!parsed.success) return { error: "Check the category fields and try again." };
  const values = parsed.data;
  const payload = {
    name: values.name,
    slug: values.slug,
    description: values.description,
    image_url: values.image_url || null,
    is_featured: formData.get("is_featured") === "on",
    is_visible: formData.get("is_visible") === "on",
    updated_at: new Date().toISOString(),
  };
  const result = values.id
    ? await client.from("categories").update(payload).eq("id", values.id)
    : await client.from("categories").insert(payload);
  if (result.error) return { error: result.error.code === "23505" ? "That category URL is already used." : "The category could not be saved." };
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/categories");
  redirect("/admin/categories?saved=1");
}

export async function deleteCategoryAction(formData: FormData) {
  const { client } = await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!z.string().uuid().safeParse(id).success) redirect("/admin/categories?error=invalid");
  const { error } = await client.from("categories").delete().eq("id", id);
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/categories");
  redirect(error ? "/admin/categories?error=delete" : "/admin/categories?deleted=1");
}

const settingsSchema = z.object({
  store_name: z.string().trim().min(1).max(120),
  logo_url: z.union([z.string().url(), z.literal("")]).optional().default(""),
  currency: z.string().trim().length(3),
  default_locale: z.enum(["en", "fr", "ar"]),
  contact_email: z.union([emailSchema, z.literal("")]).optional().default(""),
  contact_phone: z.string().trim().max(40).optional().default(""),
  whatsapp_number: z.string().trim().max(40).optional().default(""),
  address: z.string().trim().max(500).optional().default(""),
  city: z.string().trim().max(120).optional().default(""),
});

export async function saveSettingsAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const { client } = await requireAdmin();
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: "Check the store settings and try again." };
  const social = parseJson<unknown>(formData.get("social_links"), {});
  const delivery = parseJson<unknown>(formData.get("delivery_settings"), {});
  const hours = parseJson<unknown>(formData.get("opening_hours"), {});
  if (!jsonObject.safeParse(social).success || !jsonObject.safeParse(delivery).success || !jsonObject.safeParse(hours).success) {
    return { error: "Social links, delivery settings, and hours must be valid JSON objects." };
  }
  const payload = {
    id: 1,
    ...parsed.data,
    logo_url: parsed.data.logo_url || null,
    contact_email: parsed.data.contact_email || null,
    contact_phone: parsed.data.contact_phone || null,
    whatsapp_number: parsed.data.whatsapp_number || null,
    address: parsed.data.address || null,
    city: parsed.data.city || null,
    social_links: social,
    delivery_settings: delivery,
    opening_hours: hours,
    updated_at: new Date().toISOString(),
  };
  const { error } = await client.from("site_settings").upsert(payload, { onConflict: "id" });
  if (error) return { error: "Store settings could not be saved." };
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  return { success: "Settings saved." };
}

const homepageSchema = z.object({
  hero_title: z.string().trim().min(1).max(180),
  hero_subtitle: z.string().max(2000),
  hero_image_url: z.union([z.string().url(), z.literal("")]).optional().default(""),
  hero_cta_label: z.string().trim().min(1).max(80),
  about_title: z.string().trim().min(1).max(180),
  about_body: z.string().max(5000),
  footer_content: z.string().max(2000),
});

export async function saveHomepageAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const { client } = await requireAdmin();
  const parsed = homepageSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: "Check the homepage fields and try again." };
  const banners = parseJson<unknown>(formData.get("banners"), []);
  const testimonialData = parseJson<unknown>(formData.get("testimonials"), []);
  const bannerSchema = z.array(z.object({
    title: z.string().min(1).max(180),
    body: z.string().max(1000).optional(),
    image_url: z.string().url().optional().or(z.literal("")),
    href: z.string().max(300).optional(),
  })).max(8);
  const testimonialSchema = z.array(z.object({
    customer_name: z.string().trim().min(1).max(120),
    quote: z.string().trim().min(1).max(2000),
    attribution: z.string().max(160).optional(),
    is_published: z.boolean().default(false),
    position: z.number().int().min(0).max(1000).default(0),
  })).max(40);
  const safeBanners = bannerSchema.safeParse(banners);
  const safeTestimonials = testimonialSchema.safeParse(testimonialData);
  if (!safeBanners.success || !safeTestimonials.success) return { error: "Banners or testimonials contain invalid JSON fields." };

  const { error } = await client.from("homepage_content").upsert({
    id: 1,
    ...parsed.data,
    hero_image_url: parsed.data.hero_image_url || null,
    banners: safeBanners.data,
    updated_at: new Date().toISOString(),
  }, { onConflict: "id" });
  if (error) return { error: "Homepage content could not be saved." };

  const { data: existing } = await client.from("testimonials").select("id");
  const { error: deleteError } = await client.from("testimonials").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  if (deleteError) return { error: "Homepage content was saved, but testimonials could not be replaced." };
  if (safeTestimonials.data.length) {
    const { error: insertError } = await client.from("testimonials").insert(safeTestimonials.data);
    if (insertError) {
      if (existing?.length) return { error: "Homepage content was saved, but testimonials could not be replaced." };
      return { error: "Homepage content was saved, but testimonials could not be added." };
    }
  }
  revalidatePath("/", "layout");
  revalidatePath("/admin/content");
  return { success: "Website content saved." };
}

const contactSchema = z.object({
  name: z.string().trim().min(1).max(160),
  email: emailSchema,
  phone: z.string().trim().max(40).optional().default(""),
  message: z.string().trim().min(10).max(5000),
});

export async function contactMessageAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: "Please enter your name, a valid email, and a message of at least 10 characters." };
  const client = await createServerSupabaseClient();
  if (!client) return { error: "Connect Supabase before sending contact messages." };
  const { error } = await client.from("contact_messages").insert(parsed.data);
  return error ? { error: "Your message could not be sent right now." } : { success: "Your message has been sent." };
}

export async function newsletterAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const email = emailSchema.safeParse(formData.get("email"));
  if (!email.success) return { error: "Please enter a valid email address." };
  const client = await createServerSupabaseClient();
  if (!client) return { error: "Connect Supabase before subscribing." };
  const { error } = await client.from("newsletter_subscribers").insert({ email: email.data.toLowerCase() });
  if (error?.code === "23505") return { success: "You’re already on the list." };
  return error ? { error: "Subscription could not be saved." } : { success: "You’re on the list." };
}

const checkoutSchema = z.object({
  name: z.string().trim().min(1).max(160),
  phone: z.string().trim().min(6).max(40),
  email: z.union([emailSchema, z.literal("")]).optional().default(""),
  address: z.string().trim().min(4).max(500),
  city: z.string().trim().min(1).max(120),
  note: z.string().trim().max(1000).optional().default(""),
});

const checkoutItemsSchema = z.array(z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(50),
  variationId: z.string().uuid().nullable().optional(),
})).min(1).max(30);

export async function placeOrderAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = checkoutSchema.safeParse(Object.fromEntries(formData.entries()));
  const rawItems = parseJson<unknown>(formData.get("cart_json"), []);
  const items = checkoutItemsSchema.safeParse(rawItems);
  if (!parsed.success || !items.success) return { error: "Please check your delivery details and cart." };
  const client = await createServerSupabaseClient();
  if (!client) return { error: "Orders cannot be saved until Supabase is connected." };
  const settingsClient = client;
  const { data: settings } = await settingsClient.from("site_settings").select("currency,delivery_settings").eq("id", 1).maybeSingle();
  const deliveryFee = Number(settings?.delivery_settings?.fee || 0);
  const { data, error } = await client.rpc("place_store_order", {
    p_customer: {
      name: parsed.data.name,
      email: parsed.data.email || null,
      phone: parsed.data.phone,
      address: parsed.data.address,
      city: parsed.data.city,
      note: parsed.data.note || null,
    },
    p_items: items.data.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
      variation_id: item.variationId || null,
    })),
    p_delivery_fee: Number.isFinite(deliveryFee) && deliveryFee >= 0 ? deliveryFee : 0,
    p_currency: settings?.currency || DEFAULT_SETTINGS.currency,
  });
  if (error) return { error: error.message.includes("stock") ? "One item no longer has enough stock. Refresh your cart and try again." : "Your order could not be placed. Please check the cart and try again." };
  const result = data as { order_number?: string } | null;
  if (!result?.order_number) return { error: "The order was created without a confirmation number. Please contact the store." };
  redirect("/order/confirmation?number=" + encodeURIComponent(result.order_number));
}

export async function updateOrderStatusAction(formData: FormData) {
  const { client } = await requireAdmin();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as OrderStatus;
  if (!z.string().uuid().safeParse(id).success || !["pending", "confirmed", "processing", "shipped", "completed", "cancelled"].includes(status)) {
    redirect("/admin/orders?error=invalid");
  }
  const { error } = await client.from("orders").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/admin/orders");
  revalidatePath("/admin/overview");
  redirect(error ? "/admin/orders?error=update" : "/admin/orders?saved=1");
}


