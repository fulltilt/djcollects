# Store

Next.js 16 storefront for sealed Japanese Pokémon TCG booster boxes (singles coming): landing page, about, shop/categories/product pages, markdown blog, cart, Stripe Checkout, and an email interest list with a first-visit popup.

## Setup

```bash
npm install
cp .env.example .env.local   # fill in Stripe test keys + ADMIN_TOKEN
npm run dev
```

Stripe webhooks locally (needs the [Stripe CLI](https://docs.stripe.com/stripe-cli)):

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Test card: `4242 4242 4242 4242`, any future date, any CVC.

## Update the live site

The production site runs in Docker Compose on the server. Connect to the server over the VPN, then run these commands from the project directory:

```bash
git pull origin main
docker compose up -d --build app
docker compose logs -f app
```

The build replaces the running app container with the updated version. The SQLite database is stored in the persistent `store_data` volume and is kept during this update. Do not add `-v` to `docker compose down` or run `docker compose down -v`, because that removes the database volume.

Keep the server's `.env.production` file private and make sure the Compose service loads it. It should contain the live Stripe settings, a strong `ADMIN_TOKEN`, `NEXT_PUBLIC_SITE_URL`, and the SMTP settings below. Never commit this file.

## Subscribers and email

Open `/admin` on the live site and enter the server's `ADMIN_TOKEN` to view, add, edit, or remove addresses. The token is kept in page memory only; re-enter it after refreshing or reopening the page. Public signups are saved to SQLite, trigger a notification to `NOTIFY_EMAIL`, and receive a welcome email through the same SMTP account. Welcome email is sent only when an address is first added through the public signup form; repeated signups and addresses added from the admin portal do not send another welcome message.

For production, configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, and `NOTIFY_EMAIL` in `.env.production`. The configured sender must be authorized by the SMTP provider. Set a long, stable `UNSUBSCRIBE_SECRET` there to sign unsubscribe links; if omitted, `ADMIN_TOKEN` is used as the signing key. Keep the unsubscribe secret unchanged so existing email links keep working. If SMTP is not configured, subscribers are still saved, but emails are skipped and a warning is logged.

Each new public signup gets a random number from 0 through 256, saved on the subscriber record and included in the welcome email and your signup notification. View it in the “Welcome number” column at `/admin` or in the subscriber CSV export. Existing subscribers show “Not saved” because their earlier numbers were not stored. Welcome emails also include a signed unsubscribe link. Opening the link displays a confirmation page; the address is removed only after the recipient confirms.

## Where things live

| What                      | Where                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------ |
| Store name, tagline, nav  | `src/lib/site.ts`                                                                    |
| Products & categories     | `src/lib/products.ts` (`kind: "sealed"` or `"single"`; images in `public/products/`) |
| Signup notification email | `src/lib/mailer.ts` (SMTP settings in `.env.local`)                                  |
| Blog posts                | `content/blog/*.md` (front matter: `title`, `date`, `excerpt`)                       |
| Email popup               | `src/components/EmailPopup.tsx`                                                      |
| Database (SQLite)         | `src/lib/db.ts` → `data/store.db` (tables: `subscribers`, `orders`, `order_items`)   |
| Subscribers / orders      | `src/lib/subscribers.ts`, `src/lib/orders.ts`                                        |
| Export email list         | `curl -H "Authorization: Bearer $ADMIN_TOKEN" localhost:3000/api/subscribers`        |
| Checkout / webhook        | `src/app/api/checkout`, `src/app/api/webhooks/stripe`                                |

## Before launch

- Set `ALWAYS_SHOW = false` in `src/components/EmailPopup.tsx` (currently on for testing).
- There is no automated database backup script. For a local database, use `sqlite3 data/store.db ".backup backup.db"`. To manually back up the live Docker database to a file beside the project directory, run these from the server's project directory:

	```bash
	docker compose exec -T app node -e 'const db = require("better-sqlite3")("/var/lib/store/store.db"); db.backup("/tmp/store-backup.db").then(() => { db.close(); console.log("Backup complete"); });'
	docker compose cp app:/tmp/store-backup.db ../store-backup.db
	```

	Copy the backup off the server and store it securely. For multiple servers or serverless hosts, move to Postgres.
- Sync subscribers to an email provider (Resend, Mailchimp, Klaviyo…) to actually send campaigns.
- Extend fulfillment in the Stripe webhook (confirmation email, decrement stock). Paid orders are already saved.
- Enable Stripe Tax and configure shipping rates if needed.
- Replace placeholder copy, product photos, privacy policy, and terms.
- Add rate limiting to `/api/subscribe` and `/api/checkout`.
- Set `NEXT_PUBLIC_SITE_URL` to your production domain.
