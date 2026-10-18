# Graduation Archive — Implementation Plan

> Product plan for an AI coding agent. Build a real, responsive graduation invitation website with a clean editorial layout and subtle scrapbook details. This document is the source of truth; follow it before making architectural or visual decisions.

## 1. Product goal

Create a personal graduation invitation website for Hoàng that can be shared with friends through unique links. Each guest sees the same core design, personalized with their name, a relevant photo when available, and a short personal message. Guests can RSVP and submit an optional note.

The experience should feel like a small digital archive of memories—not a generic event landing page and not a cluttered scrapbook.

### Primary success criteria

- A guest can open their unique link on mobile or desktop and immediately understand that they are invited.
- Personal details are correct for each guest and cannot accidentally leak into another guest's page.
- RSVP submissions are validated, persisted, and provide clear success/error feedback.
- Event details are easy to find and can be added to a calendar.
- The visual design feels calm, polished, personal, and accessible.

## 2. Product and design direction

### Working concept

**The things we take with us.**

Supporting identity: `Hoàng's Graduation Archive · Class of 2026`

The site can use Vietnamese as the primary language, with restrained English editorial labels/headlines where they add character. Avoid forcing English into every section.

### Visual principles

- **80% clean editorial, 20% scrapbook.** Strong typography, whitespace, restrained grids; personal photos, small captions, and a handwritten-feeling note provide the scrapbook character.
- Warm paper background, ink-like text, muted supporting text, and a single rust accent.
- Use straight, deliberate image alignment. No random rotations, excessive stickers, heavy grain, or ornamental clutter.
- Use subtle motion only when it supports navigation or feedback. Respect `prefers-reduced-motion`.
- Mobile-first and comfortable to read on narrow screens.

### Design tokens

```css
:root {
  --color-paper: #F7F5F0;
  --color-ink: #242420;
  --color-muted: #77736B;
  --color-accent: #A65D48;
  --color-border: #D9D4CA;
  --color-note: #EEE9DF;

  --font-display: "DM Serif Display", Georgia, serif;
  --font-body: "Be Vietnam Pro", system-ui, sans-serif;
  --font-meta: "IBM Plex Mono", monospace;

  --content-width: 1080px;
  --reading-width: 640px;
  --section-gap: clamp(56px, 10vw, 112px);
  --radius-card: 4px;
  --shadow-paper: 0 4px 16px rgb(36 36 32 / 6%);
}
```

Load fonts from a reliable provider if online loading is acceptable; provide system fallbacks. Do not let font loading block content.

## 3. Audience and core flow

### Guest flow

1. Open the personalized URL, e.g. `/invite/minh-anh`.
2. See their name and personal invitation immediately.
3. Browse the shared memory/photo section and read the personal note.
4. Check date, time, venue, and any practical instructions.
5. Choose RSVP status: attending, unable to attend, or not sure yet.
6. If attending, select the number of attendees if the host allows guests; otherwise keep it to one.
7. Optionally leave a short message and submit.
8. See a real confirmation state only after the server confirms the submission.

### Host workflow for v1

- Edit event information in one shared config file.
- Add or update guest records in a typed data file.
- Add local image assets and map them to guests.
- Review RSVP records in the backend dashboard; do not build a public RSVP list.

## 4. Page structure

### `/` — optional general landing page

A simple intro explaining that this is Hoàng's graduation archive, with a link or instructions for invited guests. Do not expose the full guest list. If there is no need for a public landing page, redirect to a small not-found/invitation-help page instead.

### `/invite/:slug` — personalized invitation

1. **Header / archive label**
   - Small archive label and year.
   - Minimal navigation or a single “Event details” anchor.

2. **Hero / cover**
   - Editorial eyebrow: `A DAY TO REMEMBER` or Vietnamese equivalent.
   - Large serif headline: `The things we take with us.`
   - Personalized greeting: `Gửi [Tên],` / `Dear [Name],` depending on the selected language style.
   - Short invitation paragraph.
   - One strong image or portrait with a concise caption; use a neutral fallback if no image exists.

3. **Memory archive / gallery**
   - A small curated gallery, not an infinite feed.
   - Each photo has optional date/caption/alt text.
   - Clicking a photo opens an accessible lightbox with close button, Escape handling, and focus management.
   - If a guest-specific photo is provided, show it here or in the hero without repeating it excessively.

4. **Personal note**
   - A concise message unique to the guest.
   - Visually differentiated as a paper note, but still readable and aligned to the grid.
   - If no message is configured, show a friendly generic invitation; never display `undefined`, an empty heading, or another guest's message.

5. **Event details**
   - Graduation/event title.
   - Date, start/end time, venue name, address, and dress code or practical notes if provided.
   - Link to map directions using a configured URL.
   - “Add to calendar” action. Generate a valid `.ics` download or a calendar URL from configured event data; handle timezone correctly.
   - Keep unknown information as a clearly marked configuration placeholder during development. Never publish invented date/time/venue details.

6. **RSVP form**
   - Status options: `Attending`, `Can't make it`, `Not sure yet`.
   - Ask guest count only if the event configuration permits plus-ones. Default to one for attending.
   - Optional note/message with a maximum length of 500 characters.
   - Show inline validation and submitting state; prevent accidental duplicate clicks.
   - Show success only after a successful backend response; show recoverable errors when the request fails.
   - Allow updating an RSVP for the same invitation link, if feasible in v1.

7. **Closing**
   - Short thank-you/sign-off from Hoàng.
   - Optional small archive footer: `Made with gratitude · 2026`.

## 5. Technical approach

### Frontend

- React + Vite + TypeScript.
- React Router for `/invite/:slug` and a not-found route.
- Plain CSS/CSS modules are sufficient; keep styling understandable and avoid adding a component library unless it solves a concrete need.
- Optional Motion library for restrained transitions only; CSS transitions are preferred for simple effects.
- Use semantic HTML and accessible form controls.

### Backend / RSVP persistence

Preferred path: Supabase Postgres + Edge Function (or an equivalent server-side API if the agent finds a simpler supported deployment route).

- Browser calls a server endpoint to submit RSVP data.
- Server validates the invitation slug, allowed status, guest count, and message length.
- Store RSVP records privately. Do not provide public read access to the RSVP table.
- Never expose a Supabase service-role key or any private credential in frontend code or `VITE_*` variables.
- Public browser configuration such as project URL and anon key may be used only with correctly designed RLS policies; an anon key is not a substitute for server-side validation.
- Rate-limit or otherwise protect the submit endpoint from abuse where practical.
- Avoid storing unnecessary personal data. Do not collect email/phone unless explicitly required.

### Suggested RSVP schema

Table: `rsvps`

- `id uuid primary key default gen_random_uuid()`
- `invite_slug text not null unique`
- `status text not null check (status in ('attending', 'declined', 'maybe'))`
- `guest_count integer not null default 1 check (guest_count >= 0 and guest_count <= 5)`
- `message text null check (char_length(message) <= 500)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Rules:
- For `declined` or `maybe`, normalize guest count to `0` or use a documented consistent convention; do not count these as attending.
- Make the unique constraint match the chosen update strategy.
- Enable RLS. Do not create a public `SELECT` policy.
- Submit via an Edge Function or trusted backend that validates the slug against the invite registry.
- If invitation slugs should not be guessable, use a separate random token per invite and verify it server-side. A slug by itself is not authentication.
- Add a migration file for schema setup and document how to apply it.

### Invitation data model

Use typed data rather than duplicating page components for every person.

```ts
export type Invite = {
  slug: string;
  name: string;
  greeting?: string;
  relationshipLabel?: string;
  photo?: string;
  photoAlt?: string;
  message?: string;
  enabled: boolean;
};
```

Store event data separately, for example `src/data/event.ts`. All dates, venue information, links, and plus-one rules must be configurable from one place.

Do not put secret invitation tokens in a public frontend data file. If token-based verification is used, store only a safe public identifier client-side and verify the secret/token with the backend.

## 6. Suggested repository structure

```text
graduation-archive/
├── public/
│   ├── photos/
│   ├── textures/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ArchiveHeader.tsx
│   │   ├── ScrapbookCover.tsx
│   │   ├── MemoryGallery.tsx
│   │   ├── PhotoLightbox.tsx
│   │   ├── PersonalNote.tsx
│   │   ├── EventDetails.tsx
│   │   ├── RSVPForm.tsx
│   │   └── SiteFooter.tsx
│   ├── data/
│   │   ├── invites.ts
│   │   └── event.ts
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── InvitePage.tsx
│   │   └── NotFoundPage.tsx
│   ├── services/
│   │   └── rsvp.ts
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── global.css
│   │   ├── archive.css
│   │   └── rsvp.css
│   ├── App.tsx
│   └── main.tsx
├── supabase/
│   ├── migrations/
│   └── functions/
│       └── submit-rsvp/
│           └── index.ts
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── plans.md
```

The agent may adjust the structure if it improves clarity, but keep invitation data, event data, UI, and backend concerns separated.

## 7. Implementation phases

### Phase 0 — Inspect and plan

- Inspect the repository before editing. If empty, scaffold the project.
- Confirm existing package manager and conventions if a repo already exists.
- Identify deployment target and backend configuration assumptions.
- Keep this plan updated if an important decision changes.

**Done when:** a short implementation checklist exists and no user-specific event facts have been fabricated.

### Phase 1 — Build the visual skeleton

- Set up React, Vite, TypeScript, routes, and global design tokens.
- Build the invitation page with representative placeholder content.
- Implement responsive hero, gallery, personal note, event details, and footer.
- Use placeholder photos only for development and label them clearly; do not use copyrighted or unrelated personal images as if they were the user's.
- Create polished loading, missing-invite, and not-found states.

**Done when:** the page looks intentional at mobile, tablet, and desktop widths and no backend is required to browse the static invitation.

### Phase 2 — Personalization

- Add typed invitation records with at least two fake development guests.
- Route by slug and render the correct name, photo, and message.
- Handle unknown/disabled slugs gracefully.
- Add a simple host editing guide to README.

**Done when:** two invite links show distinct correct personal content without duplicated page implementations or cross-guest data leaks.

### Phase 3 — RSVP backend

- Add database migration and backend endpoint/Edge Function.
- Validate every submitted field server-side.
- Store/upsert RSVP safely; return a structured success/error response.
- Add frontend loading, validation, success, and failure states.
- Keep RSVP data private; verify RLS and secret handling.

**Done when:** a valid RSVP is persisted, invalid requests are rejected, repeat submissions behave predictably, and public visitors cannot query other guests' responses.

### Phase 4 — Finish the interaction details

- Accessible gallery lightbox.
- Add-to-calendar functionality and map link.
- Subtle transitions and reduced-motion support.
- Metadata, favicon, social preview tags, and a thoughtful 404 page.

**Done when:** all visible controls work and keyboard navigation is usable.

### Phase 5 — Quality checks and deployment

- Run lint, TypeScript checks, production build, and available tests.
- Test direct navigation to `/invite/:slug` on the intended hosting platform; configure SPA fallback if required.
- Verify environment variables and backend deployment instructions.
- Test a complete RSVP on the deployed version before sharing the link.
- Review privacy, mobile layout, image sizes, and accessibility.

**Done when:** deployment steps are documented and the site is ready for a private invite-link test.

## 8. Functional requirements

- [ ] Each enabled invitation has a stable unique slug.
- [ ] Name, message, and photo are resolved from that slug only.
- [ ] Unknown and disabled invitations show a graceful page, not raw errors.
- [ ] Event information is defined once and rendered consistently.
- [ ] Date/time formatting uses the event's configured timezone.
- [ ] Map link opens the configured destination.
- [ ] Calendar action produces correct event dates and timezone.
- [ ] RSVP status is required and restricted to allowed values.
- [ ] Guest count rules are enforced on both client and server.
- [ ] Message length is enforced on both client and server.
- [ ] Success UI is shown only after backend confirmation.
- [ ] Backend failures are visible and retryable.
- [ ] RSVP data is not publicly readable.
- [ ] No secret keys are bundled into frontend assets.

## 9. Visual and accessibility acceptance criteria

- [ ] The design follows the warm editorial palette and restrained scrapbook direction.
- [ ] Body copy has comfortable line length and sufficient contrast.
- [ ] Layout works at 320px width and on a typical desktop viewport without horizontal overflow.
- [ ] Images have useful alt text; decorative images use empty alt text.
- [ ] Form controls have visible labels and keyboard focus styles.
- [ ] All functionality is reachable by keyboard.
- [ ] Lightbox can be closed with Escape and returns focus to the triggering image.
- [ ] Reduced-motion preference is respected.
- [ ] Buttons/links have clear labels and adequate touch targets.
- [ ] Loading, empty, success, and error states are designed—not browser-default accidents.

## 10. Security and privacy guardrails

- Do not add a public RSVP listing or public read policy.
- Do not expose service-role keys, backend secrets, private invitation tokens, or admin credentials in client bundles or committed `.env` files.
- Validate slugs against the authoritative invitation registry on the server before accepting submissions.
- Do not trust client-side validation alone.
- Apply reasonable request-size limits and rate limiting where available.
- Avoid collecting more personal information than the event needs.
- Do not log RSVP message contents or sensitive data unnecessarily.
- Use `.env.example` with placeholder values only; add `.env` to `.gitignore`.
- If the project cannot yet use a backend, build the form UI but clearly mark RSVP persistence as **not implemented**. Never fake a successful RSVP or silently store personal responses in local storage as if they reached the host.

## 11. Configuration placeholders — do not invent

The following must be supplied by Hoàng before public launch:

- Exact event title.
- Graduation date and start/end time.
- Event timezone (likely `Asia/Ho_Chi_Minh`, but verify).
- Venue name and full address.
- Map/directions URL.
- Dress code or arrival instructions, if any.
- Whether guests can bring a plus-one and maximum guest count.
- Final photo assets and permission to use them.
- Final recipient list, names, slugs, and individual messages.
- Supabase project/backend details and production domain.

Use explicit placeholders in development and call them out in README. Never publish the site as ready while required event details are placeholders.

## 12. Testing checklist

### Frontend

- [ ] `npm run lint` passes.
- [ ] `npx tsc --noEmit` passes, if configured.
- [ ] `npm run build` passes.
- [ ] Valid invite slug renders correct guest content.
- [ ] Unknown slug and disabled invite render graceful fallback.
- [ ] Gallery opens/closes and supports keyboard use.
- [ ] Form validation works for missing status, invalid guest count, and overlong message.
- [ ] Loading/error/success states behave correctly.
- [ ] No horizontal overflow at narrow widths.

### Backend

- [ ] Valid request creates or updates the expected RSVP.
- [ ] Invalid slug is rejected.
- [ ] Invalid status is rejected.
- [ ] Invalid guest count is rejected or normalized by documented rules.
- [ ] Message over 500 characters is rejected.
- [ ] Repeat submission follows the documented upsert policy.
- [ ] Anonymous public read of RSVP records is denied.
- [ ] No secret key appears in built assets or Git history.

### Before sharing

- [ ] Replace all placeholders with confirmed event data.
- [ ] Check every recipient name and message manually.
- [ ] Verify all photo crops and image permissions.
- [ ] Test a real RSVP from a phone using the production URL.
- [ ] Confirm the host can view responses privately.
- [ ] Verify direct invite URLs work after refresh.

## 13. Suggested initial commands

If the repository is empty:

```bash
npm create vite@latest graduation-archive -- --template react-ts
cd graduation-archive
npm install
npm install react-router-dom
npm run dev
```

Add dependencies only when needed. If working in an existing repository, inspect it first rather than recreating it.

## 14. Instructions to the AI coding agent

1. Read this entire `plans.md` before writing code.
2. Inspect the current repository, report its state briefly, and preserve useful existing work.
3. Implement in phases. Do not attempt to generate every feature in one giant change.
4. Prioritize a polished responsive frontend and correct personalization before optional extras.
5. Keep all unknown event facts as explicit placeholders; ask Hoàng only when a decision blocks safe implementation or public launch.
6. Use small components, typed data, clear naming, and simple CSS. Avoid overengineering.
7. Never fake backend success. If Supabase credentials are not available, implement the server-side function and document setup, but clearly state what has not been verified.
8. After each phase, run the relevant checks and report: changed files, commands run, results, known limitations, and the next step.
9. Do not commit, deploy, send invitations, or perform destructive actions without explicit approval.
10. Before declaring completion, work through the testing and pre-launch checklists above.

## 15. Definition of done

The first release is done when the site has a polished responsive editorial design, unique guest links, correct personal content, real server-validated RSVP persistence, private response storage, working event/calendar links, accessible interactions, passing build checks, and clear setup/deployment documentation. Optional guestbook features are out of scope until the core invitation and RSVP flow are reliable.
