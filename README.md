# NepalGo

**All of Nepal in one platform.** Hotels, treks, tours, transport, guides and safety tools for travelers, with portals for vendors, creators and an admin. Available in English, Nepali, Hindi, Swedish and Chinese.

> Status: work in progress. Payments run in **test mode only** (fake money). No real money is processed.

## Features

**For travelers**

- Cinematic 3D scrolling home page (Himalayan, Hilly and Terai journey)
- Search and filter listings by region and category
- Listing pages with photos, ratings, verified-traveler reviews and creator videos
- Booking requests with "pay now" or "pay later", WhatsApp chat with the vendor
- AI trip planner that recommends only real, approved listings
- AI translator with pronunciation, voice playback and a big "show to person" screen
- Watch gallery with creator videos
- SOS page: emergency numbers for Nepal, GPS location sharing, emergency contacts saved on the device only

**For vendors:** business profile, listings with photo upload, booking inbox (confirm or cancel)
**For creators:** share video links and attach them to listings
**For the admin:** approve vendors, listings and creator content, see all bookings

## Tech stack

| Area      | Tool                                    |
| --------- | --------------------------------------- |
| Framework | Next.js (App Router), React, TypeScript |
| Styling   | Tailwind CSS                            |
| 3D        | Three.js                                |
| Database  | PostgreSQL on Neon, with Prisma 6       |
| Login     | Auth.js (email and password, roles)     |
| Languages | next-intl                               |
| Photos    | Cloudinary                              |
| Payments  | Stripe (test mode)                      |
| AI        | Groq (Llama models, free tier)          |
| Hosting   | Vercel                                  |

## Getting started

You need Node.js 20 or newer and a free Neon account.

```bash
git clone https://github.com/YOUR-USERNAME/nepalgo.git
cd nepalgo
npm install
```

Create your environment file from the example and fill in the values:

```bash
# macOS / Linux
cp .env.example .env
# Windows (PowerShell or cmd)
copy .env.example .env
```

Create the database tables and start the app:

```bash
npx prisma migrate dev
npm run dev
```

Open http://localhost:3000.

> Use **Prisma 6** (`prisma@6` and `@prisma/client@6`). The project is written for it.

### Make yourself the admin

1. Sign up at `/en/signup` as a traveler.
2. Run `npx prisma studio`, open the `User` table and change your `role` to `ADMIN`.
3. Log in again and open `/en/admin`.

### Environment variables

| Name                                     | What it is                                               |
| ---------------------------------------- | -------------------------------------------------------- |
| `DATABASE_URL`                         | Neon connection string (pooled)                          |
| `DIRECT_URL`                           | Neon connection string (direct, used for migrations)     |
| `AUTH_SECRET`                          | Long random text for login sessions                      |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`    | Cloudinary cloud name                                    |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Cloudinary unsigned upload preset                        |
| `STRIPE_SECRET_KEY`                    | Stripe **test** key, must start with `sk_test_`  |
| `APP_URL`                              | The site address, for example `http://localhost:3000`  |
| `GROQ_API_KEY`                         | Groq API key for the planner and translator              |
| `GROQ_MODEL`                           | Groq model name, for example `llama-3.3-70b-versatile` |

Never commit your real `.env` file.

## Project structure

```
src/
  app/[locale]/        pages, one folder per language-aware route
    admin/ vendor/ creator/   the three portals (role protected)
    explore/ listings/ bookings/ planner/ translate/ watch/ sos/
  components/          shared UI (forms, 3D scene, portal shell)
  lib/                 database, actions, payments, AI helpers
  i18n/                language routing and message loading
messages/              translations: xx.json and xx.extra.json per language
prisma/schema.prisma   database tables
```

## Roles and portals

| Role        | Signs up as                 | Portal       |
| ----------- | --------------------------- | ------------ |
| `USER`    | Traveler                    | public site  |
| `VENDOR`  | Vendor                      | `/vendor`  |
| `CREATOR` | Content creator             | `/creator` |
| `ADMIN`   | Set by hand in the database | `/admin`   |

Nobody can sign up as admin. Every protected page and action checks the role on the server.

## Languages

Texts live in `messages/<lang>.json` and `messages/<lang>.extra.json`. To add a language, add it to `src/i18n/routing.ts`, the language lists in `src/components/LangSwitcher.tsx` and `src/lib/actions.ts`, and create both message files.

Translations should be reviewed by native speakers before launch. The vendor, creator and admin portal pages are not translated yet (only their menus).

## Payments (test mode)

Stripe Checkout runs in test mode. Use card `4242 4242 4242 4242` with any future date and any 3 digits. The app refuses to start a payment if the key does not begin with `sk_test_`.

## AI features and limits

The trip planner and translator call Groq. Each user gets 8 AI requests per day and the whole site 40 per day, tracked in the `AiRequest` table.

## Safety

The SOS page lists Nepal's emergency numbers (police 100, ambulance 102, fire 101, Tourist Police 1144), verified against Nepal Police and government travel advice. NepalGo is **not a rescue service**. The page cannot call or alert anyone by itself. Emergency contacts are stored in the browser only.

## Deploy

1. Push to GitHub.
2. Import the repository in Vercel.
3. Add all environment variables above (set `APP_URL` to your Vercel address).
4. Deploy. `postinstall` runs `prisma generate` automatically.

## Roadmap

- [X] Phase 1: platform, roles, listings, booking, deploy
- [X] Phase 2: test payments, reviews, AI planner and translator, creator hub, 5 languages
- [X] 3D cinematic home page, SOS page
- [ ] Live and offline maps (PWA)
- [ ] Weather and altitude alerts, AI trek guide
- [ ] Production database, real payments, security review, translated portals

## License

Choose a license before making the repository public (for example MIT

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
