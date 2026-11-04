# Hoàng’s Graduation Archive

A local **development preview** built with React, Vite, TypeScript, React Router, Tailwind CSS, shadcn-compatible project conventions, and Supabase. This is unfinished and must not yet be shared as a production invitation. The full product plan remains in [plans.md](plans.md).

## Run locally

Use Node.js 24+ (verified with 26.2.0) and npm. The visual preview works without credentials. Live RSVP additionally requires the Supabase migration and the public browser configuration shown in `.env.example`.

```bash
npm ci
npm run dev
```

Open **http://127.0.0.1:5173/invite/demo**. The introduction is at http://127.0.0.1:5173/.

Fictional test invitations:

- Việt: **http://127.0.0.1:5173/invite/viet**
- Khiêm: **http://127.0.0.1:5173/invite/khiem**

Use the complete private URLs from `.rsvp-test-links.local`; the plain routes above cannot submit RSVP. The private dashboard URL is stored in `.admin-rsvp-link.local`.

```bash
npm run lint
npm run typecheck
npm run build
npm run preview -- --port 4173
```

The production preview is http://127.0.0.1:4173/invite/demo. `typecheck` uses TypeScript project references (`tsc -b`), with no JavaScript emitted. `build` checks types and writes the static site to `dist/`.

## Development checkpoint

- `/` introduces the archive and links to the sample, without listing guests.
- `/invite/demo` is the generic sample. `/invite/viet` and `/invite/khiem` are two explicitly fictional development guests with separate greetings and notes.
- `/invite/:unknown` and `/invite` show invitation help. Other paths show a designed 404 page. These are client-side pages; Vite serves the SPA with HTTP 200.
- Route code loads lazily with an accessible status fallback and no artificial delay.
- Hero, gallery, note, event details, progressively enabled RSVP form, and footer are responsive.
- Three local stock photographs are explicitly marked as sample imagery. Sources, licenses, modifications, and replacement steps are in [docs/IMAGE_CREDITS.md](docs/IMAGE_CREDITS.md).
- Host-supplied facts from `note.txt` are populated: Lưu Cao Hoàng (hoanglc), LỄ TỐT NGHIỆP FPTU HCM 2026, Đại học FPT HCM, 07/11/2026 from 09:00 to 12:00 GMT+7, FPT University HCMC, its current campus address and host-supplied map URL (venue updated by the host; parking guidance remains unconfirmed), and an RSVP deadline **before 07/11/2026**.
- Guests may bring additional people with no stated limit. Dress/other notes remain `null` because the source says `N/A`; the UI displays “Chưa xác nhận.” The supplied GMT+7 is retained as a fixed offset. The Google Calendar link converts it to UTC, preserving 09:00–12:00 without requiring an inferred IANA timezone.
- The guest section in `note.txt` is still blank. At the host’s request, the typed registry contains two fictional test guests: Việt (`viet`) and Khiêm (`khiem`). Their relationship labels and distinct notes are drafted development content and visibly marked as test content.
- `src/data/copy.ts` holds drafted invitation and thank-you wording in the requested “mình–bạn” voice. Guest-specific notes remain samples, and photo work is deferred at the host’s request.
- “Thêm vào Google Calendar” opens a prefilled event for the guest to save, and “Xem đường đi” opens the supplied Google Maps URL.
- RSVP is enabled only for a configured build opened through a valid private guest link. The generic demo and links without a key remain disabled with an explanation.
- Five Supabase migrations are applied to project `tnzqawyybncszatyxfqc`. They create private RSVP storage, seed two fictional guests, expose token-checked guest/admin RPCs, add an email job queue, and connect the queue to an active Edge Function.
- `/admin/rsvp?key=…` summarizes invitees, responses, attendance totals, accompanying people, messages, and update times. Its private 256-bit URL is not linked from the public interface.
- Email notification delivery is active. Resend configuration is encrypted in Supabase Vault; each RSVP insert/update creates a protected job and sends one idempotent notification.
- There is no deployment, Git initialization, or invitation sending.

## Create invitations from the dashboard

Apply `supabase/migrations/202610190001_manage_invitations.sql` to the existing Supabase project before using this feature. In Supabase SQL Editor, run the entire file. The browser publishable key and server secret key cannot apply database migrations; use SQL Editor or an authorized database/management connection.

For admin entry of replies received by message, apply [`supabase/migrations/202610290001_manual_rsvp.sql`](supabase/migrations/202610290001_manual_rsvp.sql) after the RSVP/dashboard migrations. This stores manual replies separately, shows the newest reply in the dashboard totals, and lets the admin clear a manual entry without deleting the guest's website RSVP. Deploy the matching frontend after applying the migration. The admin token is required for both write RPCs; direct table access remains revoked. The focused checks are `npx playwright test tests/manual-rsvp.spec.ts` and [`tests/manual-rsvp-permissions.sql`](tests/manual-rsvp-permissions.sql) in a disposable database.

Open the private dashboard URL from `.admin-rsvp-link.local`. Under **Thêm khách mời**, enter the name, unique slug, optional greeting, and invitation message, then choose **Tạo link**. The guest appears in the RSVP summary. **Sao chép** copies their private invitation URL; **Xem lời mời** opens it. Links created here can be retrieved again after a refresh. Existing test links remain in `.rsvp-test-links.local` because only their hashes were previously stored.

New guests and personalized wording are stored in Supabase rather than the source registry. Guest profile lookup checks the slug and private token. Only a valid active dashboard token can create guests or retrieve their links. Each new guest receives a separate random 256-bit token; retrying the same creation request after a lost response is safe. The private table retains that token so the host can retrieve the link, while RSVP authorization continues to compare its hash.

To edit an existing invitation, choose **Sửa lời mời** beside its link, edit the name, greeting or personal message, then choose **Lưu thay đổi**. **Hủy** closes the editor without saving. Failed loads offer a retry; failed saves preserve the draft. Saving updates the name in the RSVP table and retains the existing slug, private key and RSVP. Guests see the revised wording when reloading their existing link, including on the portfolio website that shares the same database; no rebuild is needed for wording edits.

Before using editing, apply [`supabase/migrations/202610250001_update_invitation.sql`](supabase/migrations/202610250001_update_invitation.sql) in the same Supabase project's SQL Editor after the invitation-management migration. This adds only the `update_invitation` RPC with admin-token validation and field validation; it does not change existing guest data or grant direct table access. Adding this file to the repository does not apply it to the live database. Verify with `tests/invitation-edit-permissions.sql` in a disposable database and `npx playwright test tests/invitation-edit.spec.ts tests/invitation-management.spec.ts` against the test build.

Set `VITE_INVITATION_BASE_URL=https://lch-graduation.vercel.app` in Vercel and redeploy to make dashboard links use that domain. If the variable is unset, links use the dashboard's current address. The guest slug and private key remain specific to each invitation.

Verification: `npm run build`, `npm run lint`, and the focused browser suite `npx playwright test tests/invitation-management.spec.ts`. Browser tests mock the Supabase RPC responses. `tests/invitation-permissions.sql` also passes against PostgreSQL 17 with the existing RSVP/dashboard migrations and the new migration: admin authorization, denied direct table reads, validation, duplicate slugs, retry safety, profile/token isolation, guest deactivation, and RSVP persistence. Applying the migration and checking the live project remain separate deployment steps.

## Gallery photos

Add or remove images in `public/gallery/`; no source list or titles need editing. JPG/JPEG, PNG, WebP, AVIF, and GIF files are discovered automatically, including uppercase extensions and subfolders. Other files are ignored. The existing gallery photos are already in this folder.

Each page load shuffles the collection once, then the carousel and full-screen viewer follow that same order without repeats until the collection loops. An empty folder displays “Chưa có ảnh kỷ niệm.”

During `npm run dev`, adding or removing images reloads the page automatically. For hosting, run `npm run build` and redeploy after changing the folder; the photo list is generated at build time.

### Captions and photo administration

Apply [`supabase/migrations/202610210001_gallery_captions.sql`](supabase/migrations/202610210001_gallery_captions.sql) in Supabase SQL Editor after the existing RSVP/dashboard migrations. This repository change does not apply the migration to the live project.

Open the private RSVP dashboard and choose **Quản trị ảnh** to open `/admin/photos` using the same private admin key. Each existing gallery image has a preview and a caption field (up to 500 characters). Choose **Lưu caption** for each edited image; saving an empty caption removes it. Failed saves retain the draft for retry. Captions are public invitation content and appear under the active gallery photo and in the full-screen viewer after loading or refreshing the invitation. Caption edits require no rebuild.

Captions are stored in Supabase against each image's URL-encoded relative path, including subfolders. Shuffling does not change the association. Renaming or moving an image changes its caption identity; add the caption again under its new path. Adding/removing image files still requires the folder workflow and a rebuild for hosting. Uploading, deleting, or reordering files through the dashboard is outside this editor's scope.

The caption table has RLS and no browser table grants. Public reads use `get_gallery_captions`; writes use `set_gallery_caption`, which validates an active admin token on every request. Guests cannot write captions. If caption loading fails, the public gallery continues to display photos without captions; the editor reports loading errors and offers a retry.

Validation: `npm run build`, `npm run lint`, `npx playwright test tests/gallery-captions.spec.ts`, and [`tests/gallery-caption-permissions.sql`](tests/gallery-caption-permissions.sql) in a disposable PostgreSQL database after the RSVP/dashboard and caption migrations. Browser persistence is mocked; SQL tests cover the actual database authorization, validation, updates, and removal.

## Editing locations

| Location                                          | Purpose                                                                                    |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `src/data/event.ts`                               | Shared archive identity and all unresolved event fields. Keep unknown values `null`.       |
| `src/data/invites.ts`                             | Typed invitation registry containing `demo` plus fictional test guests `viet` and `khiem`. |
| `src/data/copy.ts`                                | Shared invitation and thank-you drafts in the requested voice.                             |
| `src/data/photos.ts`                              | Image paths, alt text, captions, dimensions, and photographer/source links.                |
| `src/services/calendar.ts`                        | Builds a prefilled Google Calendar event link from the shared event facts.                  |
| `src/services/rsvp.ts`                            | Typed calls to the private RSVP read/update RPC functions.                                 |
| `supabase/migrations/`                            | RSVP tables, RLS, revoked table access, token-checked RPCs, and fictional test guests.      |
| `supabase/functions/notify-rsvp/`                 | Validates queued email jobs and sends RSVP notifications through Resend.                    |
| `public/photos/`                                  | Locally stored, cropped, compressed WebP samples.                                          |
| `public/gallery/`                                 | Gallery collection; automatically discovered and shuffled on each page load.                |
| `src/components/`                                 | Header, hero, photos, gallery, note, event details, RSVP preview, loading state, footer.   |
| `src/components/ui/`                              | shadcn-style reusable UI components, including the moveable thumbnail gallery.             |
| `src/pages/`                                      | Introduction, sample invitation, and missing-page states.                                  |
| `src/styles/tokens.css`                           | Exact palette, fonts, spacing tokens.                                                      |
| `src/styles/global.css`, `src/styles/archive.css` | Shared and responsive page styling.                                                        |
| `src/App.tsx`                                     | Routes, lazy loading, preview label, navigation focus.                                     |
| `index.html`                                      | Vietnamese language, preview metadata, favicon and fonts.                                  |

Read [docs/PLACEHOLDERS.md](docs/PLACEHOLDERS.md) before replacing any sample content. Confirm all factual information with Hoàng. Google Calendar requires a title, date, start/end time, UTC offset, venue, and address; map navigation requires `directionsUrl`. RSVP accepts the existing `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` names or their `VITE_` aliases, plus a `?key=` value that matches the guest's stored token hash. `SUPABASE_SECRET_KEY` is never exposed to browser code.

Fonts are DM Serif Display, Be Vietnam Pro, and IBM Plex Mono, requested from Google Fonts using a nonblocking stylesheet and `display=swap`. System serif, sans-serif, and monospace fallbacks preserve readability if the provider is unavailable. Photos have no runtime dependency on Unsplash.

## Browser verification

Build first, then run:

```bash
npm run build
npm run test:browser
```

Playwright starts and stops a local production-preview server on port 4173. The config defaults to `/usr/bin/chromium`; use `CHROMIUM_PATH=/absolute/path/to/chromium npm run test:browser` if needed. No browser download is required when Chromium is already installed.

Checks cover the four requested widths, overflow, image loading and fallbacks, page errors, direct navigation and refresh, missing invitations, keyboard navigation and focus, reduced motion, real pending route chunks, external font failures, calendar file contents, Maps link attributes, disabled-demo behavior, mocked RSVP load/submit/reload, and the private dashboard. Remote database checks additionally cover guest/admin tokens, submission, reload, rollback, invalid values, denied direct table access, and email-job creation. Screenshots are regenerated in `docs/screenshots/`. See [docs/VERIFICATION.md](docs/VERIFICATION.md) for the completed run and limits.

## Limits and next phase

This is still a development preview. Việt and Khiêm are fictional test records, not a production recipient list. RSVP storage, the private dashboard, and email notification delivery are active. An accessible gallery lightbox remains unimplemented, and photos are intentionally not clickable. Google Calendar and map navigation work from the confirmed event data. `.env` and `.env.*` are excluded from Git while `.env.example` documents the configuration contract.

SPA navigation and refresh have only been verified on Vite’s local preview server. A future hosting target must serve `index.html` for frontend routes; its direct-link behavior still needs testing. `noindex, nofollow` discourages indexing of the preview but is not access control. No publication has been performed.

**Phase 2 test personalization and the Phase 3 RSVP foundation are present:** Việt and Khiêm have distinct names, slugs, greetings, notes, and private test-link token hashes. Browser checks cover isolation plus mocked persistence, while remote checks validate the real PostgreSQL functions and permissions. Their photos remain the shared sample set as requested. Remove preview labels only after placeholders are replaced and a deployed browser-to-Supabase check passes.

Setup follows the [Vite guide](https://vite.dev/guide/). Existing `plans.md` and protected directories were preserved.

## Personalized Story exports

In the private RSVP dashboard, open **Xuất Story theo tên khách**, search/select
guests, then choose **Tải danh sách xuất Story**. Searching ignores Vietnamese
accents; selections remain when changing the search. The downloaded
`story-guests.json` contains only guest slugs and current display names.

Render the PNG/MP4 files using the companion 3D room project on your computer:

```bash
cd ../portfolio-website
npm run export:story -- --guests ~/Downloads/story-guests.json
```

Each guest gets `exports/story/<slug>.png` and `<slug>.mp4`, with their name
in the invitation. Video: 1080 × 1920, 30 fps, 10 seconds; the white title
fades during the camera zoom and the video ends at the monitor. To export
one name directly, use `npm run export:story -- --name "Nguyễn An"`.

The dashboard downloads the list; rendering runs locally. This feature needs
no database changes. Deploy this dashboard build to make the controls
available on the hosted admin page.
