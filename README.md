# 7anooty store

A Next.js App Router storefront and admin dashboard for a local store. It shows a small starter catalog in MAD and reads the saved catalog/content from Supabase when the project is connected. The dashboard has no public registration route.

## Requirements

- Node.js 20.9 or newer
- A Supabase project
- npm

## Run locally

1. Copy .env.example to .env.local.
2. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY from Supabase project API settings, plus SUPABASE_SERVICE_ROLE_KEY for server-side admin operations.
3. Run the SQL in supabase/schema.sql in the Supabase SQL Editor.
4. Set ADMIN_ACCESS_CODE and KILLSWITCH_ACCESS_CODE to long, distinct server-only values.
5. Install and run: npm install, then npm run dev.

Open http://localhost:3000. Admin is available at /admin with a single access-code field; the regular code opens the dashboard and the kill-switch code opens /admin/kill-switch.

## Supabase setup

The schema creates products, categories, images, variations, customers, orders, order items, site settings, homepage content, testimonials, newsletter signups, contact messages, and the maintenance-mode setting. It enables RLS on each table and adds a public read path only for published storefront content. Admin mutations run on the server through the service role after validating the signed access-code session.

The store-assets bucket is public for image delivery and limits uploaded files to 5 MB and image formats. Only administrators can upload, update, or delete objects. Public buckets serve object URLs to visitors; they do not expose admin database operations.

The app does not claim to be connected until the Supabase environment variables and schema are configured. With no environment variables, the public site renders empty states and the admin login displays a setup message.

## Admin and store content

- /admin/overview shows database-backed counts and recent orders.
- /admin/products and /admin/categories manage catalog data.
- /admin/orders updates order status.
- /admin/customers shows customer records and order history.
- /admin/content edits homepage copy, banners, and testimonials.
- /admin/settings edits store identity, currency, language, contact details, links, delivery, and hours.

Product and category images upload through a server route that validates the admin session before using the service role key.

## Checkout behavior

Checkout validates the submitted cart against current published products and prices on the server. It stores a pending order and customer snapshots in Supabase. It does not collect payment. Payment provider integration can be added later. Orders created this way are visible in the admin dashboard.

## Languages and currency

English, French, and Arabic UI labels are included. Arabic sets document direction to RTL. The store currency defaults to MAD. Content created by an administrator is stored as entered, so custom store copy is not auto-translated.

## Important configuration note

The public storefront hides admin links. Its route is /admin. The kill switch pauses public pages with a maintenance screen while preserving admin access. The starter catalog remains available as a preview until the Supabase project and server-only keys are configured.


