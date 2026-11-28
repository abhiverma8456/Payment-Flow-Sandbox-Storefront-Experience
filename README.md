# FlowPay — Payment Flow Sandbox & Storefront Experience

A browser-based storefront and payment simulator built with HTML, CSS, JavaScript, and Supabase. It includes a product catalog, cart, checkout, simulated payment outcomes, and a customer transaction dashboard.

> This is an educational sandbox. It does not connect to a real payment provider or process real money. Do not enter real payment or sensitive personal information.

## Configure Supabase

1. In Supabase, open **Project Settings → API Keys** and copy the project's **publishable key** (or legacy `anon` key).
2. In `js/common.js`, replace `YOUR_SUPABASE_PUBLISHABLE_KEY` in `SUPABASE_KEY` with that key.
   - Never use or expose the `service_role` key in browser code.
3. Open the Supabase SQL Editor and run [`supabase/setup.sql`](supabase/setup.sql). It creates the expected tables, enables row-level security, adds owner-scoped policies, and seeds the six demo products.
   - If you already created these tables, compare their column names and types with the SQL first. The script adds a missing `user_id` column to existing orders and transactions tables, and a missing `customer` JSON column to existing orders tables. `CREATE TABLE IF NOT EXISTS` does not add other missing columns.
   - Review any existing RLS policies on these tables. Supabase combines permissive policies, so remove or tighten old policies that grant broader access.
4. In **Authentication → Providers → Email**, disable **Confirm email** for direct account creation. In **Authentication → URL Configuration**, set the local app URL as the Site URL and allow it as a Redirect URL.

## Run the project

1. Open this folder in VS Code.
2. Start a static web server. For example, use the VS Code Live Server extension and open `index.html`, or run:

   ```bash
   npx serve .
   ```

3. Open the local URL shown by the server.

The app calls Supabase directly; no local JSON Server is used. `db.json` remains only as the original sample fixture.

## Database schema

- `products`: identity `id`, `name`, `description`, `price`, `emoji`, `stock`
- `orders`: identity `id`, `user_id`, `customer` (JSON), `items` (JSON), `total`, `total_amount` (legacy compatibility), `status`, `created_at`, `transaction_id`
- `transactions`: identity `id`, `user_id`, `order_id`, `customer_name`, `amount`, `status`, `scenario`, `created_at`, `message`

Database columns use `snake_case`; the browser helper maps them to the app's `camelCase` fields. Accounts are managed by Supabase Auth; the app does not read or write a public `users` table. RLS lets visitors read products and lets signed-in customers access only their own orders and transactions.

## Account and payment behavior

- Create an account with an email, Indian mobile number, and password. Supabase Auth handles passwords; the mobile number is saved as user metadata for checkout.
- Sign in with email and password. Phone sign-in would require a separately configured Supabase phone-auth provider.
- Orders and simulated transactions are stored in Supabase and tied to the signed-in user. The dashboard shows that user's own transactions.
- Payment outcomes (success, declined, timeout) are simulated only.
- Cart contents are stored in browser `localStorage`.
