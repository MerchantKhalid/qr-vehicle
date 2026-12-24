# QR Vehicle Contact

A QR-based platform that lets people contact a vehicle's owner without seeing the owner's phone number or email. Built for Portugal first, in Portuguese and English.

The owner adds a vehicle, prints its QR sticker and attaches it. A visitor scans it, with no app or account, and sends an anonymous message, requests a callback or starts a masked call.

## Features

- **Authentication:** registration, email verification, login, password reset, account deletion
- **Vehicles:** cars, motorcycles, scooters, bicycles, vans and trucks (up to 20 per account)
- **QR codes:** PNG and printable PDF sticker (80 × 100 mm), on/off switch
- **Messaging:** private reply links, owner inbox, email notifications, blocking and abuse reports
- **Calling:** masked calls through Twilio (optional), with a callback request as fallback
- **Admin:** abuse reports, user suspension, QR code control

## Tech stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, PostgreSQL, Prisma 6, Zod, bcryptjs, pdf-lib and qrcode.

## Getting started

Requirements: Node.js 20 or later and PostgreSQL.

```bash
npm ci
cp .env.example .env        # then edit the values
npx prisma generate
npx prisma migrate deploy
npm run dev                 # http://localhost:3000
```

Without `RESEND_API_KEY`, verification and reset links are printed in the terminal.

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `APP_URL` | Yes | Public base URL, no trailing slash. **It is encoded into every QR code.** |
| `RESEND_API_KEY` | In production | [Resend](https://resend.com) API key |
| `MAIL_FROM` | With Resend | Sender on a verified domain |
| `TWILIO_ACCOUNT_SID` | No | Masked calling (all three Twilio values are needed) |
| `TWILIO_AUTH_TOKEN` | No | |
| `TWILIO_FROM_NUMBER` | No | |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | For push alerts | Create both keys with `npx web-push generate-vapid-keys`; rebuild after changing |
| `VAPID_PRIVATE_KEY` | For push alerts | |

Never commit `.env`.

### Create an administrator

Register and confirm your email, then run this SQL:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Generate the Prisma client and build |
| `npm start` | Run the production build |
| `npm run typecheck` | TypeScript check |

## Project structure

```text
prisma/            schema and SQL migrations
src/app/           pages and server actions
  q/[token]/       public scan page
  c/[token]/       visitor's private conversation
  vehicles/        vehicle and QR management
  messages/        owner inbox
  account/         phone number and account deletion
  admin/           administrator area
src/lib/           auth, database, email, rate limits, calls, translations
e2e*.py            browser tests
```

## Deployment (Vercel and Neon)

1. Create a PostgreSQL database, ideally in the EU.
2. Apply migrations with the direct (non-pooled) connection string:
   `DATABASE_URL='<direct-url>' npx prisma migrate deploy`
3. Add the environment variables in Vercel, using the pooled `DATABASE_URL`.
4. Deploy with `npx vercel --prod`.

Run step 2 again whenever a release adds a migration. Vercel's Hobby plan is for non-commercial use only.

## Testing

The browser tests **modify and delete data**. Run them only against an empty, disposable local database at `postgresql://qr:qr@localhost:5432/qr`, with `.env` pointing to it, `APP_URL=http://localhost:3000` and no email or Twilio keys.

They need Python 3, `playwright` (with Chromium), `opencv-python-headless`, `psql` and `pdftoppm`.

```bash
npm run build
python3 e2e.py && python3 e2e_m2.py && python3 e2e_m5.py && python3 e2e_m6.py && python3 e2e_m7.py
```

Check the output for `FAIL` lines. Twilio is mocked, so real calls and email delivery are not covered.

## Security

Passwords are hashed with bcrypt, session and email tokens are stored hashed, ownership is checked on the server and sensitive actions are rate limited. Client IP limits assume a trusted proxy such as Vercel sets `x-forwarded-for`.

## Before public launch

- [ ] Privacy notice, terms and message retention policy (GDPR review)
- [ ] Verified email domain and final `APP_URL`
- [ ] Real tests of email, phone scanning and calling
- [ ] Review `npm audit` findings
- [ ] Dedicated "My QR Codes" and "Notifications" pages

## License

Proprietary. All rights reserved.
