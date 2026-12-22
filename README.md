# Insta Care Clinic · Mokattam — website + dashboard

Bilingual (Arabic RTL / English) website and staff dashboard for **مركز Insta care الطبي · المقطم** (Dr. Ahmed Shoukry), opening 1 January 2027.

Built with React 19 + Vite + TypeScript + Tailwind v4, **GSAP** (ScrollTrigger, `useGSAP`), **Lenis** smooth scroll (driven by the GSAP ticker), **React Bits** components and patterns from **21st.dev**.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static output in dist/
```

Dashboard: `/admin` (see "Bookings database" for the password).

## What's inside

**Website** (`src/pages/site`)
- Home: preloader, WebGL Aurora hero with word-by-word blur headline and rotating specialty names, velocity marquee, scroll-scrubbed manifesto, three promises (set appointment · known cost · one place), scroll-expanding media reveal, interactive specialty accordion, count-up stats, pinned horizontal "your visit" journey, doctors, 3D container-scroll lab section, FAQ, CTA, curtain-reveal footer.
- `/specialties` and `/specialties/:slug` for all 10 specialties (services, doctors, FAQs, other specialties).
- `/center` (story, values, the space, standards, location), `/doctors` and `/doctors/:id` (profile, what they treat, weekly schedule, next open days that pre-fill booking), `/contact` (map), `/book` (3-step booking that lands straight in the dashboard).
- Floating WhatsApp button (uses the number set in the dashboard; falls back to the booking form).

**Dashboard** (`src/pages/admin`)
- Overview: enquiries, booking rate, show-up rate, average response time (flags > 15 min), no-shows, daily bookings, sources, per-specialty chart, upcoming appointments.
- Bookings: filters, inline status, one-click WhatsApp reminder with a pre-written message, add/edit, CSV export.
- Enquiries: same columns as `03 - شيت تتبع الاستفسارات.xlsx` (source, first time, response minutes, outcome, attended, 24h follow-up, day-before reminder, review asked, referral asked), per-specialty summary, CSV export.
- Schedule: week view (Saturday start).
- Doctors and Specialties: bilingual editing, on/off switch per specialty (off = hidden from the whole site and the booking form; only Dentistry, Dermatology & Aesthetics and Weight Management are on at launch), working days, "awaiting center confirmation" flags.
- Site settings: name, address, phone, WhatsApp, hours, map, socials, opening date, announcement bar; dashboard password.

## Component sources
| Where | Source |
|---|---|
| `components/reactbits/*` (Aurora, BlurText, ShinyText, CountUp, SpotlightCard, Magnet, ScrollReveal) | React Bits, TS + Tailwind variants, copied from the official repo |
| `ScrollExpandMedia`, `ImageAccordion`, `ContainerScroll`, `TextRotate`, footer reveal, hover-expand dashboard sidebar, `.glass` buttons | Rebuilt from 21st.dev community patterns (Scroll media expansion hero, Interactive Image Accordion, Container Scroll Animation, Text Rotate, Motion Footer, Sidebar, Liquid Glass Button) on GSAP + Lenis. The 21st.dev registry needs a signed-in account to pull the originals. |

Arabic text is only animated by word or by block, never per letter, so letters stay joined.

## Brand & content rules applied
- Palette chosen by the client (4 Dec 2026): Charcoal `#222831`, Slate Navy `#283B48`, Turquoise `#00A6C0` (with `#00788B` for text on light), Stone `#D8D7CE`. Official Brand Guidelines v1.1 logo SVGs in `public/brand/`. Tajawal (Arabic), Barlow (body), Barlow Semi Condensed (headings). Official SVG logos in `public/brand/`; favicon is the navy app icon. Primary button = Sky fill, navy text, pill. Sticky WhatsApp = navy, bottom-left.
- Fixed name: «مركز Insta care الطبي · المقطم».
- No prices shown by default (fee goes in the confirmation message). Each specialty has a "Show price" switch for when the center approves.
- No promised results, no drug names, no before/after.

## Still needed from the center (placeholders now)
- Exact names of specialties 4–10 (flagged "awaiting confirmation" in the dashboard), full doctor names, photos from the 17–18 Dec filming days.
- Address (5th or 6th district), approved WhatsApp number, phone, working hours, domain.
- Stock photos are from Unsplash until real photos arrive (Dashboard → Specialties / Doctors → image URL).

## Bookings database
Bookings and enquiries are saved on the server by `public/api/index.php` (PHP 7.4+, SQLite). Nothing about patients is kept in the browser or in this repo.

- **Where:** `instacare-private/clinic.sqlite`, next to the site's document root and outside it, so it cannot be downloaded. Daily copies for the last 14 days are in `instacare-private/backups/` (made when the dashboard is used). Override the folder with `INSTACARE_DATA`.
- **Public actions:** send a booking, and see which times are taken on a day (no names or numbers). The server checks every booking again, so one time cannot be booked twice.
- **Health answers:** the form also asks (optional) about chronic conditions, pregnancy and extra notes. Staff see them in Dashboard → Bookings. They are left out of the CSV export and the WhatsApp reminder. The list is in `src/data/health.ts` and `CONDITIONS` in `public/api/index.php`; keep the two in step.
- **Staff actions:** everything else needs the dashboard password. It is stored only as a hash, sign-in lasts 12 hours, and wrong attempts are limited.
- **First password, or a forgotten one:** put `setup.json` in `instacare-private/` with `{"hash": "<sha256 of a random code>", "expires": <unix time>}` and open `/admin#setup=<code>`. The link works once.
- **Locally:** run `npm run api` and `npm run dev` side by side.
- The GitHub Pages copy has no PHP. There, the booking form offers WhatsApp and a call instead, and the dashboard cannot be opened.

Site content edited in the dashboard (doctors, specialties, packages, settings) is still kept only in the browser it was edited in.

## Hosting
- **Live site:** Bluehost, built with `VITE_BASE=/ npm run build`.
- **GitHub Pages:** every push to `main` builds the site and publishes it to the `gh-pages` branch (Settings → Pages → Deploy from a branch → `gh-pages` / root). Vercel `vercel.json` and Netlify `_redirects` are also included.
