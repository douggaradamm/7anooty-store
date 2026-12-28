export type Locale = "en" | "fr" | "ar";

export type SiteSettings = {
  store_name: string;
  logo_url: string | null;
  currency: string;
  default_locale: Locale;
  contact_email: string | null;
  contact_phone: string | null;
  whatsapp_number: string | null;
  address: string | null;
  city: string | null;
  social_links: Record<string, string>;
  delivery_settings: { fee?: number; note?: string };
  opening_hours: Record<string, string>;
  maintenance_mode: boolean;
};

export type HomepageContent = {
  hero_title: string;
  hero_subtitle: string;
  hero_image_url: string | null;
  hero_cta_label: string;
  about_title: string;
  about_body: string;
  footer_content: string;
  banners: Array<{ title: string; body?: string; image_url?: string; href?: string }>;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  is_featured: boolean;
  is_visible: boolean;
};

export type ProductImage = {
  id?: string;
  image_url: string;
  alt_text: string | null;
  position: number;
};

export type ProductVariation = {
  id?: string;
  name: string;
  sku: string | null;
  price_delta: number;
  stock_quantity: number;
  is_available: boolean;
};

export type Product = {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  stock_quantity: number;
  is_available: boolean;
  is_featured: boolean;
  status: "draft" | "published";
  created_at: string;
  category?: Pick<Category, "id" | "name" | "slug"> | null;
  product_images?: ProductImage[];
  product_variations?: ProductVariation[];
};

export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "completed" | "cancelled";

export type StoreOrder = {
  id: string;
  order_number: string;
  status: OrderStatus;
  total: number;
  subtotal: number;
  delivery_fee: number;
  currency: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string;
  delivery_address: string;
  city: string;
  created_at: string;
  order_items?: Array<{
    id: string;
    product_name: string;
    quantity: number;
    unit_price: number;
    variation_name: string | null;
  }>;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  store_name: "7anooty",
  logo_url: null,
  currency: "MAD",
  default_locale: "en",
  contact_email: null,
  contact_phone: null,
  whatsapp_number: null,
  address: null,
  city: null,
  social_links: {},
  delivery_settings: {},
  opening_hours: {},
  maintenance_mode: false,
};

export const DEFAULT_HOMEPAGE: HomepageContent = {
  hero_title: "Welcome to 7anooty",
  hero_subtitle: "Add your store story, banner image, and call to action from the admin dashboard.",
  hero_image_url: null,
  hero_cta_label: "Explore the shop",
  about_title: "About the store",
  about_body: "",
  footer_content: "",
  banners: [],
};

