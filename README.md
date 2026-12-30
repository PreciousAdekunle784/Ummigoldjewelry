# UMMIGOLD JEWELRY

The online shop and its dashboard. Next.js, TypeScript, Tailwind CSS, Supabase and Stripe.

## Before you open the shop

The site ships with sample content so you can see it working. Replace or confirm all of this first:

- **Products, prices, weights and stock** are samples. Product codes start with `SAMPLE`.
- **Pictures** are computer renderings, not photographs of your jewellery. The shop labels them "Sample image" until you upload your own in Dashboard → Products, Collections and Site content.
- **Brand story and promises** (14-day returns, insured delivery, delivery times and prices, free delivery level) are drafts.
- **Policies** (shipping, returns, privacy, terms) are drafts. Have someone qualified check them.
- **Contact details and social links** are empty and stay hidden until you add them in Dashboard → Site content.
- **Testimonials** stay hidden until you publish real ones.

## Deploy a preview first (no database)

Deploy the repository with no environment variables and the shop runs as a preview. Every page and the sample pieces can be browsed, and a bar at the top says ordering opens soon. The cart, checkout, accounts, contact form and dashboard explain that they are not open yet, nothing is stored, and search engines are asked to stay away.

To turn it into the real shop, follow the steps below, add the environment variables to your host and redeploy.

## Set it up

1. Create a project at [supabase.com](https://supabase.com).
2. Install and create the database:
   ```sh
   npm install
   npx supabase login
   npx supabase link --project-ref YOUR-PROJECT-REF
   npx supabase db push --include-seed   # leave out --include-seed for an empty shop
   ```
3. `cp .env.example .env.local` and fill it in.
4. In Supabase → Authentication → URL configuration, set the site URL and add `https://YOUR-DOMAIN/account/callback` as a redirect URL. For customer sign-up emails at any volume, also set up custom SMTP there.
5. Give yourself the dashboard: `npm run admin:grant -- you@example.com 'a long password'`
6. `npm run dev`, then open `http://localhost:3000` and `http://localhost:3000/admin`.

### Put it online

Import the repository in Vercel (or any Node host), add the same variables with `NEXT_PUBLIC_SITE_URL` set to your real address, and deploy.

### Take card payments

Card payment appears at checkout only when both Stripe keys are set.

1. Put your secret key in `STRIPE_SECRET_KEY`.
2. In Stripe → Webhooks, add `https://YOUR-DOMAIN/api/webhooks/stripe` with the events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` and `checkout.session.expired`. Put the signing secret in `STRIPE_WEBHOOK_SECRET`.
3. Place a test-mode order before you switch to live keys.

An order becomes "paid" only when Stripe confirms it, or when you record a bank transfer in the dashboard.

### Send email

Set `RESEND_API_KEY` and `EMAIL_FROM` to send order and contact emails. Without them the shop still works, and orders and messages are in the dashboard.

## How it is organised

| Path | What it is |
| --- | --- |
| `src/app/(store)` | Shop pages |
| `src/app/admin` | Dashboard |
| `src/components/shop`, `admin`, `ui` | Components |
| `src/lib/actions` | Everything that changes data |
| `src/lib/payments` | Ways to pay |
| `src/lib/site-content.ts` | Editable text and pictures, with their defaults |
| `supabase/migrations` | Tables, security rules, pricing and order functions |

Prices, discounts, delivery and stock are always worked out in the database, never taken from the browser. Row level security keeps dashboard data to the accounts in `admin_users`.

**Add a way to pay** (Paystack, PayPal, Klarna): implement `PaymentProvider` from `src/lib/payments/types.ts` in a new file, list it in `src/lib/payments/index.ts`, and add a webhook route that verifies the provider's signature and calls `confirmPayment()`.

## Test it

Needs Docker. The tests write to the database they run against, so only use a local one.

```sh
npm run db:start            # prints the local keys for .env.local
npm run build && npm start
npm run test:e2e            # in a second terminal
```
