# Pushpodhara Properties — website

Website + admin for **Pushpodhara Properties Ltd.** ("স্বপ্ন সত্যি হবেই…"), Dhaka. The company sells **land only** (residential plots) — no flats, no hotel shares.

Next.js 16 + Payload CMS 3 + PostgreSQL (Neon). Copied from the Pushpo Homes website (`D:\Pushpo Homes Ltd`, itself copied from the GCL Property site `D:\goldeneye-website`, built from the Payload **website** template) and turned into a land-only site. "Goldeneye" stays only as the internal code name (`ge-` classes, `// Goldeneye:` markers); Pushpo Homes changes are marked `// Pushpo:`, new changes `// Pushpodhara:`.

## Rules
- Work in phases (see `docs/PROGRESS.md`). After each phase: stop, commit, tag `phase-N`, wait for "go on".
- Report in short, easy English: what was built, where to click in the admin, what was assumed. The owner is a WordPress developer.
- **Keep everything from the default template** (Pages, Posts, Media, Categories, Users, Header/Footer, plugins, folder layout). Only ADD. Mark changes inside template files with a `// Pushpodhara:` comment.
- **No extra packages** without asking. Allowed: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` (builder), `@payloadcms/storage-vercel-blob` (Media in Blob when `BLOB_READ_WRITE_TOKEN` is set, `npm run media:to-blob`).
- Single website. No multi-site, no `SITE_ID`.
- Localization: `en` (default) and `bn`, fallback to `en`. All human-readable text fields `localized: true`. Numbers, images, status and codes are not localized. Bangla front end (Phase 2): `/bn/…` routes in `app/(bangla)` sharing `src/views`; helpers in `src/i18n` (server: `setRequestLocale` / `getRequestLocale`; client: `useLocale`, `useT`, `Link` from `@/i18n/client` keeps /bn). Fixed labels: `t('English', 'বাংলা')` pairs; queries pass `locale`; `getCachedGlobal(slug, depth, locale)`. Bangla demo texts for globals / forms / page SEO: `npm run seed:bangla` (`scripts/seed-bangla-data.ts`).
- TypeScript. After changing collections/fields/admin components run `npm run generate:types` and `npm run generate:importmap`; `npm run build` must pass, `npm run lint` must have no errors.
- Windows, npm. Node `^22.23.5 || ^24.22.3` (Payload requirement).
- `project-sources/` = design files and prompts. Git-ignored. Read only for ideas, never commit. The approved home design is in the GCL folder: `D:\goldeneye-website\project-sources\land-pushpodhara-home`.
- Git: commit + tag each phase on `main`. **Never push unless the owner asks.** Never commit `.env`.
- Env var names come from the template: `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `CRON_SECRET`, `PREVIEW_SECRET`. The owner pastes the database URL into `.env` — never ask for it in chat.
- Never touch the owner's own documents; prefix temporary test data with TEST and delete it.

## Land only
- `src/lib/property/constants.ts`: `SITE_BASE_TYPE = 'land'`, `baseTypeOptions` = Land only. The `BaseType` union still knows `flat` / `hotel` so the shared code compiles — don't offer them in the admin.
- **Project status** (labels Ready plots / Under development / Launching soon; values `ready` / `construction` / `upcoming`) shows on every property; `syncDerivedFields` keeps it for `SITE_BASE_TYPE`. Listing: Status filter always on; `/projects?status=ready` pre-selects.
- No Services / News / Careers pages or menu links (owner). Posts collection stays (template) but is not linked.
- Virtual tour: every project uses the same demo open-space tour for now (owner); per-property link in Page Sections.

## Data model / front end (inherited)
- Properties (`projects`), Property Types (templates), Property Categories (katha sizes, "chips"), Gallery tags. Plot grid builder (Property Section tab); hidden `baseType` + `handoverYear` set by `syncDerivedFields`.
- Single property page `/projects/<slug>` like GCL (site tour, plot grid, calculator, master plan, layouts, gallery, development progress, location, paperwork, payment plans, hold / enquiry / brochure forms → Form Submissions). All properties page `/projects` (texts in global `properties-page`, data in `src/lib/property/listingData.ts`).
- Page blocks (slugs `ge…`, config `src/blocks/page`, front `src/components/pageBlocks`); home blocks in `src/blocks/page/home.ts` + `src/components/pageBlocks/home`; forms rendered by `src/components/pageBlocks/LeadForm.tsx`. `geFlatSizes` = the **Plot sizes** block (slug kept).
- Page sections: `resolveSections()` in `src/lib/resolveSections.ts`; grid logic in `src/lib/property/section.ts`.
- Interactive property sections are client components: pass `baseType`, never the labels object (it contains functions).
- Admin: light theme `src/app/(payload)/goldeneye-admin.scss`; custom sidebar `src/components/admin/Nav` (add new collections there); dashboard `src/components/admin/Dashboard`.
- Schema changes in dev: never drop and add a column/table in the same push (drizzle asks an interactive question and the dev server hangs).
- Block `dbName` must include the parent table (e.g. ``dbName: ({ tableName }) => `${tableName}_blocks_progress` ``).

## Demo data
- `npm run seed` (`scripts/seed.ts`, data `scripts/seed-data.ts`, pages `seed-home.ts` / `seed-pages.ts` / `seed-more.ts`, generated land projects `seed-extra.ts`, `-- --properties=N`, default 9). Remove with `npm run seed:remove` (`-- --all`, `-- --dry-run`). `npm run user:password` sets an admin password.
- Plot map limit: max 6 rows × 6 columns per block (tab). Database is in Neon us-east-2 (slow from Dhaka): the dev table check takes ~5 min; seed with `$env:PAYLOAD_MIGRATING='true'; npm run seed` when the tables already exist, and don't edit collection/global config while a seed runs (deadlock).
- One template (Land), three sizes (3 / 5 / 10 katha, ৳9.5 Lakh per katha), three detailed projects: Green Valley (`green-valley`, ready), Lake View (`lake-view`, under development), Riverside (`riverside`, launching).
- **Placeholders the owner must replace:** phone numbers (+880 1700-00000x), `info@pushpodhara.com` and other emails, office addresses, prices, project facts, testimonials.

## Design
- Same tokens as Pushpo Homes (Bay Icon layout, **wine + red**): `src/app/(frontend)/globals.css` (class names `ge-*`; "navy" tokens hold the wine, "gold" tokens the red). `*word*` in headings = italic red.
- Logo: `src/components/PushpodharaLogo` (`PushpodharaLogo`, `PushpodharaMark`), static copy `public/brand/pushpodhara-logo.svg`. Favicon `public/favicon.svg` + `.ico`, share image `public/pushpodhara-og.png`. Logo colours: red `#e8452c`, leaf `#4caf50`, wine `#4a1a22`.
- Fonts: Playfair Display (display, lining numbers), Manrope (body), Hind Siliguri (Bangla) via `next/font/google`.
- **The new design is the Home page since 27 Dec 2026** (owner: "make the new page as home page for all sites"): `npm run home:switch` gave it the slug `home`; the old home page is kept unpublished as `home-old`. `npm run home:switch -- --back` puts the old one back (then redeploy).
- **Home page design "City model"** (30 Dec 2026, waits for the owner's OK): page `/home-3`, `homeDesign` = `city`. Real master plan as a live 3D city, day and evening (`src/components/homeCity`: `Explorer` = first screen, `Showcase` = sector by sector, `PlotChooser` + `model/plot.js`, `Route`, `Wall`, `Motion`; places in `model/places.json`; styles `home-city.css`, blocks `src/blocks/page/city.ts`, script `npm run home:city`). Facts and prices only from pushpodhara.com and the July 2026 price list: never change them. No growth or ROI promises. Fonts Ysabeau + Hind Siliguri, Anek Bangla for Bangla headings. See docs/PROGRESS.md.
- **Home page design "Survey map"** (Dec 2026, approved by the owner): page `/` (was `/home-2`), chosen in Pages → sidebar **Home page design** (`homeDesign` = `land`). Everything is about one plot: red land map (scrolling flies into your plot, `HeroZoom`), a map of Dhaka that travels to the project you read (`MapTrip`), plot sizes to scale (1 katha = 720 sq ft), a checklist that ticks itself while the field becomes a house (`Checks`), installments that turn soil green (`PaidLand`), 360° tour, the road home. All drawings are moving SVG in `drawings.tsx` + helpers `iso.tsx` (no 3D library). Version 1 = tag `home-land-v1`. No photos on this page: drawn 3D pictures (`scripts/home-land-pictures`, uploaded by `home:land`); per project in Projects → **Picture for the "Survey map" home page** (`homePicture`, empty = featured image), 360° section = `tourImage` of the block. Font Anek Bangla for both languages. Places on the Dhaka map are found by words in a project's Location (`AREAS`). Code `src/components/homeLand`, styles `src/app/(frontend)/home-land.css`, content script `npm run home:land` (`-- --publish`). Own header and footer; the normal ones are hidden by `body:has(...)`. The first home page is not changed. Works at /home-2 and /bn/home-2.
