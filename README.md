# Khmer Vows

A complete, production-quality platform for creating **Cambodian digital wedding
invitations** — a visual builder, a live guest experience, guest RSVP management,
and an admin console. Designed around Khmer typography, royal gold and ruby
palettes, lotus motifs and a mobile-first guest journey.

The platform has two connected experiences:

1. **The builder** — sign in, choose a template, add your story, photographs and
   music, preview live, auto-save, and publish a shareable invitation link.
2. **The public invitation** — a cinematic, interactive page guests open on their
   phones: cover, couple, message, countdown, gallery, ceremony programme, map,
   RSVP, QR codes and a closing thank-you.

No coding is required to use it. No static mockups: every button, upload, toggle
and form in this repository is wired to a working endpoint.

---

## Quick start

Requirements: **Node.js 20+** (built and tested on Node 22) and npm.

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

The database and sample wedding are created automatically on the first request.
No external services or credentials are needed.

### Demo accounts

| Role  | Email                  | Password     |
| ----- | ---------------------- | ------------ |
| User  | `demo@khmervows.com`   | `Demo1234!`  |
| Admin | `admin@khmervows.com`  | `Admin1234!` |

The sample invitation lives at:

```
http://localhost:3000/invitation/sok-dara-and-srey-neang
```

It is a fully interactive Khmer royal wedding invitation for **Sok Dara
(សុខ ដារ៉ា)** and **Srey Neang (ស្រី នាង)**, 20 December 2027.

---

## What works end to end

### Public site

- Premium homepage with original Khmer-inspired artwork and motion.
- Template gallery with category filtering, live previews and details pages.
- Six original templates: Royal Khmer, Luxury Floral, Modern Minimal,
  Khmer Pink Romance, Royal Purple and Cinematic.
- Fully responsive, mobile-first layouts and Khmer text rendering.
- Rich link previews (Open Graph/Twitter), JSON-LD event metadata, sitemap,
  robots rules and a web manifest.

### Accounts

- Email/password registration and sign-in.
- Scrypt password hashing; signed HttpOnly session cookies (14 days).
- Protected dashboard, editor, preview and admin routes.
- Account settings with optional password change.
- Rate limiting on sign-in, registration, uploads, visits and RSVP.

### Invitation builder (`/editor/[id]`)

Three-panel desktop editor and a mobile-friendly tabbed editor:

- 15 editing categories: general, couple, date/time, location, programme,
  language/messages, photos, music, colours, typography, animations, section
  order, RSVP, QR/gifts and publishing.
- **Immediate live preview**, desktop and 390 px mobile frames.
- **Auto-save** with debounce, explicit save, dirty-state protection and a
  before-unload warning.
- **Undo / redo** (buttons and `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`).
- **Reset section** to template defaults.
- Real drag-and-drop photo ordering and section ordering (`dnd-kit`).
- Real file uploads (photographs and audio) to the server — no hardcoded files.
- Focal-point control for gallery photographs (centre / top / bottom).
- Editable SEO title and meta description for each invitation.
- Cover and thank-you photograph selection, captions, photo deletion/replacement.
- Live colour pickers, palette presets, typography specimen.
- Music upload, preview, looping, volume, start/end timing.
- Publish / unpublish with validation and share tools.
- Delete invitation (with guest data cascade).

### Public wedding invitation (`/invitation/[slug]`)

- Envelope-style **“Open invitation”** gate; music begins only after the tap,
  respecting browser autoplay rules.
- Floating vinyl-style music player with play/pause, mute and volume.
- Live language switcher: **Khmer / English / Chinese**.
- Opening cover, couple introduction, invitation message, live countdown.
- Five gallery layouts: masonry, grid, slideshow, carousel, cinematic.
- Full-screen lightbox with keyboard and arrow navigation.
- Ceremony programme timeline with icons.
- Venue details, embedded Google Map and one-tap directions.
- RSVP form with attendance, plus-ones, phone and message; responses persist.
- Invitation QR code and optional payment/gift QR.
- Telegram, WhatsApp, Facebook sharing and copy-link.
- Visit counting (privacy-friendly, rate-limited).
- Reduced-motion support throughout.

### Guest management

- Add, edit and delete guests.
- CSV import (file picker or paste) with flexible headers and 1,000-row limit.
- CSV export including RSVP status.
- Search and filter by attendance.
- Invitation status tracking (not sent / sent / opened).
- RSVP summary: invited, attending, declined, awaiting reply, expected seats.
- Full response feed with messages and plus-one counts.

### Admin console (`/admin`)

- Platform stats: users, invitations, published/draft, visits, responses,
  uploaded storage.
- User management with role changes and cascading delete.
- Invitation moderation: open, publish/unpublish, delete.
- Template usage overview.
- Storage/security status panel.
- Access restricted to admins in both UI and API.

---

## Technology

| Layer      | Choice                                                        |
| ---------- | ------------------------------------------------------------- |
| Framework  | Next.js 15 (App Router), React 19, TypeScript (strict)        |
| Styling    | Tailwind CSS 3, CSS custom properties for invitation themes   |
| Motion     | Framer Motion + CSS animations                                |
| Icons      | Lucide React                                                  |
| Forms      | React Hook Form (auth) + validated API routes                 |
| Validation | Zod on every mutation                                         |
| Dates      | Custom timezone-safe formatters (no hydration drift)          |
| Drag/drop  | dnd-kit                                                       |
| QR codes   | qrcode.react                                                  |
| Colour     | react-colorful                                                |
| Media      | Server-validated multipart uploads                            |
| Fonts      | Fontsource (local WOFF2): Inter, Cormorant Garamond, Noto Sans/Serif Khmer, Battambang, Koulen |
| Persistence| Local JSON store with atomic writes (default), Supabase schema included |

Fonts are bundled locally, so the app does not depend on Google Fonts at runtime
or build time.

---

## Project structure

```
src/
  app/
    page.tsx                     Homepage
    templates/                   Gallery + template details
    login/ register/             Authentication
    dashboard/                   User dashboard, new invitation, settings
      invitations/[id]/guests/   Guest management
    editor/[id]/                 Three-panel visual editor
    preview/[id]/                Full-screen owner preview
    invitation/[slug]/           Public invitation + metadata
    admin/                       Admin console
    api/                         Auth, invitations, uploads, guests, RSVP, visits, admin
    privacy/ terms/              Legal pages
    uploads/[...path]/           Runtime media streaming route
    sitemap.ts robots.ts         SEO
  components/
    admin/ auth/ dashboard/ editor/ home/ invitation/ templates/
    decorations/ shared/
  lib/
    db.ts                        Repository + local JSON persistence
    auth.ts                      Session signing, guards
    validations.ts               Zod schemas
    templates.ts                 Six template definitions
    invitation-theme.ts          Theme tokens + artwork resolution
    i18n.ts                      Khmer/English/Chinese invitation copy
    utils.ts                     Timezone-aware dates, slugs, formatting
    uploads.ts                   File validation + disk storage
    csv.ts                       CSV import/export
    rate-limit.ts                In-memory limiter
  types/invitation.ts            Domain model
scripts/
  generate-art.mjs               Original SVG artwork generator
  generate-audio.mjs             Original demo music generator
  generate-og.mjs                Social preview rasteriser
  seed.mjs                       Reset the demo database
  qa.mjs                         Puppeteer visual QA (optional)
  e2e.mjs                        End-to-end smoke test (optional)
supabase/
  schema.sql                     Tables, indexes, RLS, storage policies
  seed.sql                       Optional hosted sample data
public/
  images/demo/                   Original demo artwork (SVG)
  audio/                         Original demo music (WAV)
storage/
  uploads/                       Runtime user uploads (gitignored)
data/                            Local database (gitignored, auto-seeded)
```

---

## Persistence & uploads

This build uses a **local-first data layer** so it is immediately runnable:

- Database: `data/db.json`, written atomically through a serialized queue.
- Uploads: `storage/uploads/<userId>/…`, streamed by the `/uploads/[...path]` route with immutable cache headers and audio range support.
- Demo data is seeded automatically if the database file is missing.
- `npm run seed` backs up the database and lets it re-seed on next run.

Upload rules are enforced **server-side**:

| Kind        | Types                              | Max size |
| ----------- | ---------------------------------- | -------- |
| Photograph  | JPEG, JPG, PNG, WEBP               | 8 MB     |
| Music       | MP3, WAV, M4A, OGG                 | 20 MB    |
| Payment QR  | JPEG, JPG, PNG, WEBP               | 4 MB     |

Authentication, ownership checks and admin checks run on every API route. Guest
lists and RSVPs are never exposed through public endpoints.

> **Deploying for public traffic?** Local disk storage must be replaced with an
> object store (Supabase Storage is prepared) and a shared database. See below.

---

## Environment variables

Copy `.env.example` to `.env.local`:

```env
AUTH_SECRET=replace-with-a-long-random-string
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`AUTH_SECRET` signs session cookies. Generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Optional Supabase values are documented in `.env.example`. Never put a
service-role key in client code.

---

## Performance notes

For day-to-day use, run the production build:

```bash
npm run build
npm start
```

`next dev` intentionally compiles routes on demand, so the **first** visit to the
homepage, editor or an API route can take several seconds and may feel like it is
“always loading”. The production build is dramatically faster.

The app is also tuned to keep the builder responsive:

- Typing uses a deferred live preview, so text inputs never wait for the full
  invitation to re-render.
- The editor preview never loads the Google Maps iframe; maps load on the public
  page only as the guest scrolls near the location section.
- Off-screen invitation sections use `content-visibility: auto`, so the browser
  skips their layout and paint work until needed.
- Homepage scroll reveals use a tiny IntersectionObserver + CSS transition
  instead of a full animation runtime.
- Runtime uploads are streamed by `/uploads/[...path]` with HTTP range support
  (important for music seeking and Safari), rather than relying on Next’s
  build-time `public/` snapshot.
- Photos and music are lazy/streamed; the cover image is eager because it is the
  first thing guests see.

## Deploying with Supabase

`supabase/schema.sql` is a complete PostgreSQL schema with:

- `profiles` linked to `auth.users` (+ automatic profile trigger)
- `invitations`, `invitation_sections`, `invitation_photos`, `wedding_events`
- `guests`, `rsvp_responses`, `invitation_visits`
- indexes, updated-at triggers, slug constraints, RSVP summary view
- **Row Level Security** for every table: owners manage their data, published
  invitations are publicly readable, RSVPs can be inserted publicly only when
  the invitation is published with RSVP enabled, admins can moderate
- a public `wedding-media` storage bucket with per-user write policies and a
  20 MB file limit

### Steps

1. Create a Supabase project.
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. In **Authentication → Users**, create the accounts you need (or connect the
   Supabase Auth UI).
4. Optionally run `supabase/seed.sql` after creating `demo@khmervows.com`.
5. Create `.env.local` with `SUPABASE_URL`, `SUPABASE_ANON_KEY` and (server only)
   `SUPABASE_SERVICE_ROLE_KEY`.
6. Implement/enable the Supabase repository adapter for your deployment, mapping
   the app repository functions in `src/lib/db.ts` and uploads in
   `src/lib/uploads.ts` to Supabase tables and the `wedding-media` bucket.

> **Honesty note:** the relational schema above is optional for custom
> integrations. The hosted adapter used for Vercel runs on `supabase/hosted.sql`
> (`app_state` + Storage) and activates only when `SUPABASE_URL` and
> `SUPABASE_SERVICE_ROLE_KEY` are set; otherwise the app stays fully local and
> persistent on a machine with a disk.

### Deploying on Vercel + Supabase (free)

Both platforms have free tiers (no credit card needed) and the app ships with a
hosted adapter that turns on automatically when Supabase credentials are set:

- **Database:** `public.app_state` (JSONB row, optimistic concurrency, only
  reachable with the server-side service-role key; RLS blocks everyone else).
- **Media:** public `wedding-media` Storage bucket. Large uploads go straight
  from the browser to Supabase using short-lived signed upload URLs, so they
  bypass Vercel's 4.5 MB serverless request-body limit; the server still
  verifies file size and magic bytes before accepting an upload.
- **Sessions:** signed cookies using `AUTH_SECRET`.

Steps:

1. Create a free Supabase project (region close to your users, e.g. Singapore).
2. In **SQL Editor**, run [`supabase/hosted.sql`](supabase/hosted.sql) once.
3. Copy **Project URL** and the **service_role** key from **Project Settings →
   API** (never expose the service-role key to the browser).
4. On [Vercel](https://vercel.com), **Add New → Project → Import** this GitHub
   repository (framework is auto-detected as Next.js).
5. Add these Environment Variables in Vercel (Production + Preview):

   ```env
   AUTH_SECRET=<long random string>
   NEXT_PUBLIC_SITE_URL=https://your-project.vercel.app
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=<service_role key>
   ADMIN_EMAIL=<your email, optional>
   ```

6. Deploy. The first account that registers with `ADMIN_EMAIL` becomes an
   administrator; all other accounts are normal users.
7. Visit `/api/health` — it should return `{"ok":true,"mode":"supabase",...}`.

Without the Supabase variables the app keeps using the local JSON store and
`storage/uploads`, so local development and the Docker setup are unchanged.
Run `supabase/schema.sql` instead of `hosted.sql` only if you are building a
custom relational integration against the normalized tables.

### Permanent hosting (recommended)

Use the Docker Compose + Caddy setup in **[DEPLOYMENT.md](./DEPLOYMENT.md)**.
It provides:

- automatic HTTPS
- a persistent `/data` volume for the database and uploaded media
- health checks and automatic restart
- backup, update and firewall commands

```bash
# on an Ubuntu VPS with Docker installed
cp .env.example .env        # then fill in AUTH_SECRET, SITE_ADDRESS, NEXT_PUBLIC_SITE_URL
docker compose up -d --build
```

This is a valid permanent single-instance deployment. Do not use
`docker compose down -v`, as that deletes the data volume.

---

## SEO & social sharing

Each published invitation gets:

- unique URL (`/invitation/<slug>`)
- custom title and description from the couple's details
- Open Graph/Twitter preview image (cover photograph or template artwork)
- JSON-LD `Event` structured data
- QR code and Telegram/WhatsApp/Facebook share links
- inclusion in `sitemap.xml` and `robots.txt` protection for private routes

For production, set `NEXT_PUBLIC_SITE_URL` so absolute URLs resolve correctly.

---

## Security

- Scrypt password hashing with per-password salt; constant-time comparison.
- HMAC-signed session cookie (`HttpOnly`, `SameSite=Lax`, `Secure` in production).
- Ownership or admin role required for every invitation/guest mutation.
- Zod validation and server-side file type/size checks on all inputs.
- Rate limits for login, registration, upload, RSVP and visit endpoints.
- Uploaded folders are scoped by user id and path traversal is rejected.
- No secret keys are sent to the browser.
- Guest data is never publicly listable.
- Row Level Security policies are provided for Supabase deployments.

---

## Scripts

```bash
npm run dev        # Development server
npm run build      # Production build
npm start          # Production server
npm run typecheck  # TypeScript, no emit
npm run seed       # Back up + reset the demo database
npm run passwd -- email@example.com "new-password"   # Change an account password on the server
npm run art        # Regenerate original SVG artwork
npm run audio      # Regenerate the demo WAV loop
npm run og         # Rasterise the social preview image
```

Optional end-to-end and visual QA (requires Chrome and `puppeteer-core`):

```bash
npm run e2e   # Full smoke test: create → upload → publish → RSVP → admin → cleanup
npm run qa    # Capture a set of desktop/mobile screenshots in qa-shots/
```

---

## Demo media & licensing

- All demo artwork is **original SVG**, generated by `scripts/generate-art.mjs`
  (Khmer-inspired geometric illustrations, lotus, temple, lanterns, couple
  silhouettes). No stock photography or third-party assets are included.
- The demo music (`public/audio/khmer-dreams.wav`) is **synthesized from scratch**
  by `scripts/generate-audio.mjs` — a soft pentatonic harp loop. No samples.
- Fonts are open-source (SIL Open Font License) and bundled via Fontsource:
  Inter, Cormorant Garamond, Noto Sans Khmer, Noto Serif Khmer, Battambang, Koulen.
- Users upload their own photographs and music; the app validates types and
  sizes and stores them persistently.

---

## Known limitations / next steps

- Single-instance local persistence is the default. Multi-instance hosting needs
  the Supabase adapter described above.
- No transactional email service is configured (invitations are shared by link,
  QR, Telegram, WhatsApp or Facebook).
- Payment/gift QR codes are displayed only; no payments are processed.
- Accounts are email + password; social login/email verification can be added via
  Supabase Auth.
- The visit counter is a lightweight privacy-friendly counter, not analytics.

---

## Testing checklist

Verified manually and with the included browser QA script:

- [x] Register, sign in, sign out, session persistence
- [x] Create an invitation and land in its editor
- [x] Live preview updates for names, dates, colours, fonts, sections
- [x] Auto-save and explicit save; reload keeps changes
- [x] Undo/redo including keyboard shortcuts
- [x] Photo upload, reordering, cover selection, deletion
- [x] Audio upload, playback, looping, removal
- [x] Publish/unpublish and public URL access
- [x] Public invitation gate, music gesture, language switching
- [x] Countdown, gallery layouts + lightbox, map, QR
- [x] RSVP submission persists and appears in guest manager
- [x] Guest add/edit/delete, CSV import/export, search and filters
- [x] Admin stats, role changes, invitation moderation
- [x] Mobile 390 px layout and desktop layout
- [x] Reduced-motion and no horizontal overflow

---

Built with care for Khmer weddings.  
**Khmer Vows · អញ្ជើញមង្គលការ**
# invitation-generatore-ticket
