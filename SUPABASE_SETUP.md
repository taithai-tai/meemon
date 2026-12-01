# Meemon Commerce setup

> Never paste a Supabase personal access token, database password, service-role
> key, EasySlip key, Turnstile secret, or administrator password into source code,
> an issue, a commit, or a chat. Revoke any credential that has been exposed.

The checked-in website contains no backend secret. The production Supabase
project, EasySlip provider, and Turnstile widget are already connected. New
orders remain disabled only while the receiving bank account is waiting for its
required real test-slip validation.

## 1. Create and migrate Supabase

1. Create a Supabase project in the production region you intend to keep.
2. Link this repository with the Supabase CLI.
3. Apply every migration in `supabase/migrations/` in filename order.
4. Copy `supabase/.env.example` to a private local environment file and fill the values. Never commit that file.
5. Set Edge Function secrets for `EASYSLIP_API_KEY`, `TURNSTILE_SECRET_KEY`, `RATE_LIMIT_SALT`, `MAINTENANCE_SECRET`, `LINE_CHANNEL_ACCESS_TOKEN`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and the Supabase service credentials. `LINE_ADMIN_ORDER_URL` and `STRIPE_CHECKOUT_BASE_URL` are optional production URL overrides.
6. Deploy `checkout`, `admin`, `maintenance`, and `stripe-webhook`. Keep JWT verification enabled for `admin` and `maintenance`; `checkout` is public but enforces origin, Turnstile, rate limits, token hashing, and server-side pricing. `stripe-webhook` is public only so Stripe can call it and rejects requests without a valid Stripe signature.

## Automatic website deployment from GitHub

The repository includes `.github/workflows/deploy.yml`. A push to `main` tests
the data, builds the V2 site, verifies all legacy and V2 route contracts, and
publishes GitHub Pages. The public Supabase URL, publishable key, and Turnstile
site key are included as browser configuration, so no GitHub secret is required
for the website build.

Database migrations and Edge Functions are intentionally not redeployed by the
public website workflow. Their production secrets live only in Supabase. When
backend source changes, deploy it separately with a fresh Supabase access token
and database password from a trusted machine.

The scheduled maintenance workflow still needs these encrypted repository
secrets under **Settings → Secrets and variables → Actions**:

- `SUPABASE_SERVICE_ROLE_KEY`: the private legacy `service_role` JWT. It is used
  only by scheduled maintenance, never by the website.
- `MAINTENANCE_SECRET`: a different new long random value.

`EASYSLIP_API_KEY`, `TURNSTILE_SECRET_KEY`, and `RATE_LIMIT_SALT` are stored
directly as Supabase Edge Function secrets. They are not copied into GitHub.

## Nong Kaan on Meemon V3

Apply the three Nong Kaan migrations in order, from
`20260801001100_kaan_knowledge.sql` through
`20260801001300_kaan_starter_knowledge.sql`. They add the admin knowledge
workspace, server-only instructions, and starter FAQs in Thai and English.

Set `KAAN_API_KEY` in **Supabase → Edge Functions → Secrets**, then deploy
`kaan` and the updated `admin` function to enable the live model and training controls. The `kaan`
function uses the API Passport Chat Completions endpoint and
`qwen3.8-27b-fp8`. The browser uses the website's built-in replies when
the model is unavailable.

In V3 Admin, open **น้องก้าน → สอนน้องก้าน** to add a question and its
verified answer. Save a draft to preview matching in the admin, then publish
the entry to make it available to customer chat. Product cards come from the
Meemon catalog and lead to the site's product page.

The V3 chat opens Meemon services beside the saved conversation. Product
selection, the cart, and order lookup use the site's existing forms. Hosted
PromptPay opens in a separate Stripe Checkout tab after the customer requests
the payment link. Form data stays in the Meemon service, separate from messages
sent to the model.

## Stripe PromptPay

The checkout offers two independent payment methods:

- Bank transfer followed by a private slip upload and EasySlip verification.
- PromptPay QR in Stripe-hosted Checkout. It does not accept a slip and becomes
  paid only after a signed Stripe webhook confirms the exact THB amount.

To activate PromptPay:

1. Complete Stripe account activation for a Thailand business and enable
   PromptPay in **Settings → Payment methods**.
2. Put the live Stripe secret key in the Supabase Edge Function secret
   `STRIPE_SECRET_KEY`. Never use a publishable key for this value and never put
   the secret key in GitHub or a `NEXT_PUBLIC_` variable.
3. Create a Stripe webhook endpoint at
   `https://jfbfsarmyzvgtvwqapkf.supabase.co/functions/v1/stripe-webhook` and
   subscribe it to `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`,
   `checkout.session.async_payment_failed`, and `checkout.session.expired`.
4. Copy that endpoint's signing secret to the Supabase secret
   `STRIPE_WEBHOOK_SECRET` and set `STRIPE_CHECKOUT_BASE_URL` to
   `https://www.meemon.net`.
5. Apply migration `20260801001000_stripe_promptpay.sql`, then deploy both the
   updated `checkout` function and the new `stripe-webhook` function.

The browser never receives either Stripe secret. Product prices and totals are
loaded again from the database, the order ID is carried in Stripe metadata, and
the payment finalizer checks the order, payment method, THB currency, exact
satang amount, unique PaymentIntent, and webhook event ID in one database
transaction. Repeated webhook deliveries are safe.

## LINE Broadcast for new orders

`checkout` broadcasts each newly committed order through the Meemon Orders
Messaging API channel. The message contains the order number, status, customer
name, phone, complete shipping address, note, product variants and quantities,
prices, total, and admin-page link. Every LINE account that adds the Official
Account receives the same message. A LINE delivery failure is logged but never
cancels the customer's order.

Keep the long-lived Channel Access Token only in the Supabase Edge Function
secret `LINE_CHANNEL_ACCESS_TOKEN`. Never put it in GitHub, the website, or a
`NEXT_PUBLIC_` variable.

GitHub's scheduled workflow calls maintenance every five minutes, which expires
unpaid orders, retries delayed bank responses, and removes old private slips.
The website deployment verifies all route and build checks before publishing.

## 2. Import catalog and create the first admin

Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `ADMIN_BOOTSTRAP_PASSWORD` in your terminal, then run:

```sh
node scripts/setup-supabase-commerce.mjs
```

This imports 45 products and their option combinations. Products with a price range start as `needs_pricing`; set every SKU price in the admin before opening them for sale. It creates or updates the single username `admin` with the supplied password. The password is never stored in this repository.

## 3. Validate the receiving account

The initial KBank account is inserted as `pending_validation`, never active. In `/v2/admin`, first register the same receiver account in the EasySlip branch, then upload a real low-value test transfer with its exact amount. Only a successful EasySlip account, amount, and duplicate check activates the account.

Changing the receiver follows the same process. Activation is blocked while any order is `pending_payment` or `verifying`; previous orders retain their original account snapshot.

## 4. Build the static website

Run the build directly; production public browser values already have safe
defaults and can be overridden with the three `NEXT_PUBLIC_` variables shown in
`v2/_source/.env.example`. Do not put service-role, EasySlip, Turnstile secret,
or admin passwords in any `NEXT_PUBLIC_` variable.

## 5. Schedule maintenance

The included GitHub workflow invokes the JWT-protected `maintenance` Edge
Function every five minutes with a service authorization token and
`x-maintenance-secret`. If you later move maintenance to a dedicated scheduler,
it can run every minute. It expires unpaid orders, retries delayed bank
responses, and removes private slip images after 30 days.

Before accepting production money, run a staging transfer, verify store identity/contact details, and publish shipping, refund, and privacy policies.

## Customer order recovery

The V2 website stores recent order access tokens under the isolated `meemon:v2:orders` browser key, so a customer can close the payment page and return through `/v2/orders`. When using another device, recovery requires both the complete order number and the Thai mobile number used at checkout. The recovery endpoint is protected by Turnstile and rate limiting and never exposes an order from a phone number alone.

Checkout accepts Thai mobile numbers beginning with 06, 08, or 09 and records `country_code=TH`. The UI and database contract allow shipping addresses in Thailand only.
