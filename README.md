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

Import the repository in Vercel (or any Node host), add the same variables with `SITE_URL` set to your real address, and deploy.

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

## How it moves

One idea runs through the site: the curve of a bangle. Sections rise as arcs, pictures open as circles, buttons fill with a curve, and the homepage passes through a turning ring.

- `src/app/globals.css`, under MOTION: reveals, page curtain, intro, cursor and hover effects. Plain CSS wherever CSS can do it.
- `src/components/motion/runtime.tsx`: the one place that runs reveals, section arcs, parallax, the cursor, magnetic buttons and page changes.
- `src/components/motion/scene.ts`: `useScene` runs a GSAP scene for as long as its element is on the page and undoes it afterwards. GSAP is the only animation library and loads after the page is usable.
- `src/components/home/`: the homepage chapters. Their words and pictures are edited under Admin, Site content.

To animate something new, add an attribute: `data-reveal="up"`, `data-reveal="mask"`, `data-parallax="8"`, `data-drift="40"`, `data-magnetic` or `data-cursor="View"`. For a headline, use `<Words text="…" />`.

Hidden starting states exist only while `<html data-motion="on">` is set. It is never set for visitors who ask for less motion, and it is removed if scripts fail, so nothing can stay invisible. Cart, checkout, account and admin change pages instantly.

The ring sequence is `public/samples/ring/`: 64 transparent frames, `l00` to `l63` for large screens, every second one plus the last as `s…` for phones, and `still.webp` for everyone else. Replace them with frames of a real piece, keeping the last one facing the camera.

## Test it

Needs Docker. The tests write to the database they run against, so only use a local one.

```sh
npm run db:start            # prints the local keys for .env.local
npm run build && npm start
npm run test:e2e            # in a second terminal
```
