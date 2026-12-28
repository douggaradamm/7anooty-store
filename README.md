# 7anooty store

A Next.js App Router storefront and admin dashboard for a local store. It shows a small starter catalog in MAD and reads the saved catalog/content from Supabase when the project is connected. The dashboard has no public registration route.

## Requirements

- Node.js 20.9 or newer
- A Supabase project
- npm

## Run locally

1. Copy .env.example to .env.local.
2. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY from Supabase project API settings.
3. Run the SQL in supabase/schema.sql in the Supabase SQL Editor.
4. Create the initial admin user manually in Supabase Authentication, then insert that user's UUID into public.admin_members using the SQL comment at the end of the schema file.
5. Install and run: npm install, then npm run dev.

Open http://localhost:3000. The admin route is /admin; it redirects signed-out visitors to /admin/login.

## Supabase setup

The schema creates products, categories, images, variations, customers, orders, order items, site settings, homepage content, testimonials, newsletter signups, contact messages, and an admin membership table. It enables RLS on each table and adds a public read path only for published storefront content. Admin mutations require an authenticated user whose ID is in admin_members.

The store-assets bucket is public for image delivery and limits uploaded files to 5 MB and image formats. Only administrators can upload, update, or delete objects. Public buckets serve object URLs to visitors; they do not expose admin database operations.

The app does not claim to be connected until the Supabase environment variables and schema are configured. With no environment variables, the public site renders empty states and the admin login displays a setup message.

## Admin and store content

- /admin/overview shows database-backed counts and recent orders.
- /admin/products and /admin/categories manage catalog data.
- /admin/orders updates order status.
- /admin/customers shows customer records and order history.
- /admin/content edits homepage copy, banners, and testimonials.
- /admin/settings edits store identity, currency, language, contact details, links, delivery, and hours.

Product and category images upload to Supabase Storage through the signed-in browser client. Database writes still pass through authenticated server actions and RLS.

## Checkout behavior

Checkout validates the submitted cart against current published products and prices on the server. It stores a pending order and customer snapshots in Supabase. It does not collect payment. Payment provider integration can be added later. Orders created this way are visible in the admin dashboard.

## Languages and currency

English, French, and Arabic UI labels are included. Arabic sets document direction to RTL. The store currency defaults to MAD. Content created by an administrator is stored as entered, so custom store copy is not auto-translated.

## Important configuration note

This workspace has no Supabase credentials yet. Until you configure the two variables above and run the SQL, live catalog writes, login, image uploads, and checkout persistence remain unavailable. Nothing is stored in a temporary product array.


