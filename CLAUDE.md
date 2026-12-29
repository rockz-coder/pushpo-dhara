# Pushpodhara Properties — website

Website + admin for **Pushpodhara Properties Ltd.** ("স্বপ্ন সত্যি হবেই…"), Dhaka. The company sells **land only**: plots in one project, **Pushpo Eco City** (3 sectors).

Next.js 16 + Payload CMS 3 + PostgreSQL (Neon). Copied from the Pushpo Homes website (`D:\Pushpo Homes Ltd`, itself copied from the GCL Property site `D:\goldeneye-website`, built from the Payload **website** template) and turned into a land-only site. "Goldeneye" stays only as the internal code name (`ge-` classes, `// Goldeneye:` markers); Pushpo Homes changes are marked `// Pushpo:`, new changes `// Pushpodhara:`.

## Rules
- Work in phases (see `docs/PROGRESS.md`). After each phase: stop, commit, tag `phase-N`, wait for "go on".
- Report in short, easy English: what was built, where to click in the admin, what was assumed. The owner is a WordPress developer.
- **Keep everything from the default template** (Pages, Posts, Media, Categories, Users, Header/Footer, plugins, folder layout). Only ADD. Mark changes inside template files with a `// Pushpodhara:` comment.
- **No extra packages** without asking. Allowed: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` (builder), `@payloadcms/storage-vercel-blob` (Media in Blob when `BLOB_READ_WRITE_TOKEN` is set, `npm run media:to-blob`).
- Single website. No multi-site, no `SITE_ID`.
- Localization: `en` (default) and `bn`, fallback to `en`. All human-readable text fields `localized: true`. Numbers, images, status and codes are not localized. Bangla front end (Phase 2): `/bn/…` routes in `app/(bangla)` sharing `src/views`; helpers in `src/i18n` (server: `setRequestLocale` / `getRequestLocale`; client: `useLocale`, `useT`, `Link` from `@/i18n/client` keeps /bn). Fixed labels: `t('English', 'বাংলা')` pairs; queries pass `locale`; `getCachedGlobal(slug, depth, locale)`.
- TypeScript. After changing collections/fields/admin components run `npm run generate:types` and `npm run generate:importmap`; `npm run build` must pass, `npm run lint` must have no errors.
- Windows, npm. Node `^22.23.5 || ^24.22.3` (Payload requirement).
- `project-sources/` = design files and prompts. Git-ignored. Read only for ideas, never commit. The approved home design is in the GCL folder: `D:\goldeneye-website\project-sources\land-pushpodhara-home`.
- Git: commit + tag each phase on `main`. **Never push unless the owner asks.** Never commit `.env`.
- Env var names come from the template: `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `CRON_SECRET`, `PREVIEW_SECRET`. The owner pastes the database URL into `.env` — never ask for it in chat.
- Never touch the owner's own documents; prefix temporary test data with TEST and delete it.

## The website (complete rebuild, 30 Dec 2026, owner approved the "City model" design)
- **Pages** (Page slugs): home, pushpo-eco-city, pushpo-eco-city-sector-1 / -2 / -3, plots-and-prices, about, why-choose-us, leadership, agents, faq, brochure, contact, privacy-policy, terms; blog `/blog` + `/blog/<slug>` (Posts). All in English and `/bn`.
- **Facts and prices come only from pushpodhara.com, the brochure (price list July 2026) and the Sector maps. Never change or invent them.** No growth or ROI promises; only the client quotes that are on the old website.
- **Prices live in one place:** Pages → Home → block "Sectors and prices" (`geSectors`). Every other page reads them from there (`homePrices()` in `src/components/homeCity/sectors.ts`). Don't type prices into texts.
- **Content script** `npm run website` (`scripts/website`: `home.ts`, `pages.ts`, `posts.ts`, `index.ts`, pictures in `pictures/`). Looks only; `-- --write` adds what is missing; `-- --write --replace=about,header` writes these again (overwrites admin edits of these pages). `npm run website:clean` lists / removes old demo content.
- **Code:** `src/components/homeCity` (`CityPage` renders every page; `Explorer` = 3D first screen, `Showcase`, `PlotChooser`, `Prices`, `Files`, `People`, `Offices`, `Scenes`), 3D city in `model/` (places in `model/places.json`), blocks `src/blocks/page/city.ts` (list `SITE_BLOCKS` = what the page editor offers), views `src/views`. Styles `src/app/(frontend)/{home-city,city-pages,site-header}.css`.
- **Header** `src/Header/SiteHeader.tsx`: floating white bar that unfolds panels; menu items with sub items, text and picture come from the admin (Website → Header). Footer from Website → Footer.
- **Old addresses** (WordPress site and first demo) are redirected in `redirects.ts`.
- **Hidden, not deleted:** the property system of the first demo (Projects, Property Types, Categories, Gallery tags, Properties page) has `admin.hidden: true`; the tables stay so that the live database only gets additions. `/projects` pages no longer exist.
- Forms found by title: "Site visit request", "Contact message" → keep these titles. Leads in Form Submissions.

## Schema and data
- Never drop and add a column/table in the same push (drizzle asks an interactive question and the dev server hangs). Shared blocks need a `dbName` with the parent table.
- Admin: light theme `src/app/(payload)/goldeneye-admin.scss`; custom sidebar `src/components/admin/Nav` (add new collections there); dashboard `src/components/admin/Dashboard`.
- Media `alt` is not localized; `scripts/website/photos.ts` finds a picture by its alt text.

## Design
- White, deep wine text, logo red `#e8452c`, leaf green only in the 3D city. `*word*` in headings = red. Fonts Ysabeau (English headings), Anek Bangla (Bangla headings), Hind Siliguri (Bangla text).
- Logo: `src/components/PushpodharaLogo`, static copy `public/brand/pushpodhara-logo.svg`, favicon `public/favicon.svg` + `.ico`.
- Pictures of homes are ideas ("concept"), photos of the site are real: keep the labels. Photos of leaders are never edited.
