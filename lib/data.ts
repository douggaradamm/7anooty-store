import {
  DEFAULT_HOMEPAGE,
  DEFAULT_SETTINGS,
  type Category,
  type HomepageContent,
  type Product,
  type SiteSettings,
} from "@/lib/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { STARTER_CATEGORIES, STARTER_PRODUCTS } from "@/lib/starter-products";

export async function getSettings(): Promise<SiteSettings> {
  const client = await createServerSupabaseClient();
  if (!client) return DEFAULT_SETTINGS;
  const { data } = await client.from("site_settings").select("*").eq("id", 1).maybeSingle();
  return data ? { ...DEFAULT_SETTINGS, ...data } : DEFAULT_SETTINGS;
}

export async function getHomepageContent(): Promise<HomepageContent> {
  const client = await createServerSupabaseClient();
  if (!client) return DEFAULT_HOMEPAGE;
  const { data } = await client.from("homepage_content").select("*").eq("id", 1).maybeSingle();
  return data ? { ...DEFAULT_HOMEPAGE, ...data } : DEFAULT_HOMEPAGE;
}

export async function getCategories(featuredOnly = false): Promise<Category[]> {
  const client = await createServerSupabaseClient();
  if (!client) return featuredOnly ? STARTER_CATEGORIES.filter((category) => category.is_featured) : STARTER_CATEGORIES;
  let query = client.from("categories").select("id,name,slug,description,image_url,is_featured,is_visible").eq("is_visible", true).order("name");
  if (featuredOnly) query = query.eq("is_featured", true);
  const { data, error } = await query;
  return error ? [] : ((data || []) as Category[]);
}

export async function getProducts(options?: {
  featuredOnly?: boolean;
  search?: string;
  category?: string;
  min?: number;
  max?: number;
  sort?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ products: Product[]; count: number }> {
  const client = await createServerSupabaseClient();
  if (!client) {
    let products = STARTER_PRODUCTS.filter((item) => item.status === "published");
    if (options?.featuredOnly) products = products.filter((item) => item.is_featured);
    if (options?.search?.trim()) {
      const term = options.search.trim().toLocaleLowerCase();
      products = products.filter((item) => item.name.toLocaleLowerCase().includes(term));
    }
    if (options?.category) products = products.filter((item) => item.category_id === options.category);
    if (typeof options?.min === "number" && Number.isFinite(options.min)) products = products.filter((item) => item.price >= options.min!);
    if (typeof options?.max === "number" && Number.isFinite(options.max)) products = products.filter((item) => item.price <= options.max!);
    if (options?.sort === "price-asc") products = products.slice().sort((a, b) => a.price - b.price);
    else if (options?.sort === "price-desc") products = products.slice().sort((a, b) => b.price - a.price);
    else products = products.slice().reverse();
    const page = Math.max(1, options?.page || 1);
    const pageSize = Math.min(48, Math.max(1, options?.pageSize || 12));
    const count = products.length;
    const from = (page - 1) * pageSize;
    return { products: products.slice(from, from + pageSize), count };
  }
  const page = Math.max(1, options?.page || 1);
  const pageSize = Math.min(48, Math.max(1, options?.pageSize || 12));
  let query = client.from("products")
    .select("*, category:categories(id,name,slug), product_images(id,image_url,alt_text,position)", { count: "exact" })
    .eq("status", "published");
  if (options?.featuredOnly) query = query.eq("is_featured", true);
  if (options?.search?.trim()) query = query.ilike("name", "%" + options.search.trim().slice(0, 80) + "%");
  if (options?.category) query = query.eq("category_id", options.category);
  if (typeof options?.min === "number" && Number.isFinite(options.min)) query = query.gte("price", options.min);
  if (typeof options?.max === "number" && Number.isFinite(options.max)) query = query.lte("price", options.max);
  if (options?.sort === "price-asc") query = query.order("price", { ascending: true });
  else if (options?.sort === "price-desc") query = query.order("price", { ascending: false });
  else query = query.order("created_at", { ascending: false });
  const from = (page - 1) * pageSize;
  const { data, count, error } = await query.range(from, from + pageSize - 1);
  return { products: error ? [] : ((data || []) as Product[]), count: count || 0 };
}

export async function getAllProductsForAdmin(search = ""): Promise<Product[]> {
  const client = createAdminSupabaseClient();
  if (!client) return [];
  let query = client.from("products")
    .select("*, category:categories(id,name,slug), product_images(id,image_url,alt_text,position)")
    .order("created_at", { ascending: false });
  if (search.trim()) query = query.ilike("name", "%" + search.trim().slice(0, 80) + "%");
  const { data, error } = await query;
  return error ? [] : ((data || []) as Product[]);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const client = await createServerSupabaseClient();
  if (!client) return STARTER_PRODUCTS.find((product) => product.slug === slug) || null;
  const { data } = await client.from("products")
    .select("*, category:categories(id,name,slug), product_images(id,image_url,alt_text,position), product_variations(id,name,sku,price_delta,stock_quantity,is_available)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return (data as Product | null) || null;
}

export async function getFeaturedRelatedProducts(categoryId: string | null, exceptId: string) {
  const result = await getProducts({ featuredOnly: true, pageSize: 12 });
  return result.products.filter((product) => product.id !== exceptId && (!categoryId || product.category_id === categoryId)).slice(0, 3);
}

export async function getTestimonials(publishedOnly = true) {
  const client = publishedOnly ? await createServerSupabaseClient() : createAdminSupabaseClient();
  if (!client) return [];
  let query = client.from("testimonials").select("id,customer_name,quote,attribution,is_published,position").order("position");
  if (publishedOnly) query = query.eq("is_published", true);
  const { data, error } = await query;
  return error ? [] : (data || []);
}

export function formatMoney(amount: number, currency = "MAD", locale = "en") {
  try {
    return new Intl.NumberFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-MA", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return amount.toFixed(2) + " " + currency;
  }
}

