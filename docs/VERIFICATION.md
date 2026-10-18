# Phase 1 verification

Implementation checklist:

- [x] Preserve `plans.md` and protected directories; no Git initialization, commit, deployment, or invitations.
- [x] Scaffold React, Vite, TypeScript, React Router, plain CSS, ESLint, and npm lockfile.
- [x] Separate sample invitation data from shared event configuration.
- [x] Implement introduction, demo invitation, missing invitation, catch-all, and accessible real-loading fallback.
- [x] Build responsive header, hero, gallery, note, event details, progressively enabled RSVP form, and footer.
- [x] Verify and store three licensed stock photos locally; label and document every sample.
- [x] Populate facts supplied in `note.txt`; keep unknown fields unresolved and the demo RSVP free of submission/storage behavior.
- [x] Enable Google Calendar and the supplied Google Maps link without adding backend behavior.
- [x] Apply private Supabase RSVP storage and validate both the mocked browser flow and real remote RPC permissions.
- [x] Add a token-protected RSVP dashboard and secure asynchronous email-job pipeline.
- [x] Document setup, limitations, editing locations, placeholders, and the Phase 2 handoff.

## Final checks — 2026-10-17

| Exact command       | Result                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`      | PASS; no warnings or errors.                                                                                                                      |
| `npm run typecheck` | PASS; application, build configuration, and browser tests checked.                                                                                |
| `npm run build`     | PASS; 45 modules transformed; static output in `dist/`.                                                                                           |
| `npm test`          | PASS; all 13 Playwright tests, including personalization, Google Calendar URL encoding, RSVP, and dashboard behavior, using system Chromium and Vite production preview. |

The initial browser run caught an intermittent smooth-anchor navigation problem. Section navigation now scrolls immediately and the event section accepts keyboard focus. Screenshot capture explicitly scrolls through and decodes lazy-loaded photos before taking a full-page image. The final run uses the rebuilt production bundle and passes all checks.

## Browser results

| Check                         | Result                                                                                                                                                                                                                                    |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 320, 390, 768, 1440px layouts | PASS; no horizontal overflow; three images load with descriptive sample alt text; no page JavaScript errors. Screenshots visually reviewed for Vietnamese wrapping, stacked mobile layout, desktop columns, and photo crops.              |
| Routes and refresh            | Covers `/`, `/invite/demo`, `/invite/viet`, `/invite/khiem`, `/invite/unknown`, `/invite`, and `/missing-page`, including direct navigation and refresh. Missing invitations contain no guest greeting.                                   |
| Personalization isolation     | Việt and Khiêm have distinct greetings and notes. Each route is checked for the required content and absence of the other guest’s content, before and after refresh.                                                                      |
| Keyboard and focus            | PASS; skip link, visible focus outline, keyboard activation of event anchor, target focus, SPA navigation and main-landmark focus. Active links and disabled actions have comfortable hit areas; photo credits have at least 44px height. |
| Reduced motion                | PASS; reduced-motion media preference disables motion rules; scrolling is immediate.                                                                                                                                                      |
| Broken images                 | PASS; all three blocked image requests become labeled fallbacks with reserved layout space.                                                                                                                                               |
| Real loading fallback         | PASS; intercepted pending production route chunk exposes a polite status with `aria-busy`, then disappears after loading. The application contains no artificial delay.                                                                   |
| Font failure                  | PASS; external font requests blocked at 320px; content remains visible with no horizontal overflow.                                                                                                                                       |
| Event facts                   | PASS; date, 09h00–12h00 time, GMT+7, venue, directions metadata, parking, unlimited accompanying-guest policy, and RSVP deadline render in 14 event rows. Only dress/other notes remain “Chưa xác nhận.”                                  |
| RSVP                          | PASS; demo remains disabled with no request/storage. A private test URL loads an empty response, submits status/party size/message, shows success, and restores the response after reload without local/session storage.                  |
| Dashboard                     | PASS; a private mocked URL loads two guests, computes response and attendance totals, renders messages/statuses, and refreshes from Supabase.                                                                    |
| Remote Supabase              | PASS; five migrations applied; RLS enabled; direct `anon` table access denied; guest/admin tokens work; invalid tokens and statuses fail; rollback-safe integration checks preserve existing responses.                                 |
| Email pipeline               | PASS; only `service_role` can claim jobs; three values are encrypted in Vault; Edge Function v4 delivered a Resend test, marked the job complete, returned 200 on safe replay, and uses a per-job idempotency key. Test data was removed afterward. |
| Database advisors            | No performance findings. Security advisor reports expected no-policy RLS notices and anonymous `SECURITY DEFINER` RPC notices; both are deliberate because table grants are revoked and the RPCs validate 192-bit invitation tokens.       |
| Calendar and map              | PASS; Google Calendar receives the encoded title, place, description, and UTC times `02:00Z`–`05:00Z`; Maps opens the supplied URL in a new tab. |

## Screenshots

- [320px](screenshots/invite-320.png)
- [390px](screenshots/invite-390.png)
- [768px](screenshots/invite-768.png)
- [1440px](screenshots/invite-1440.png)

These are local production-preview screenshots, not a deployed website. The browser suite stops its owned production-preview server after verification.

## Created files

- Tooling: `package.json`, `package-lock.json`, `.gitignore`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `eslint.config.js`, `playwright.config.ts`.
- Application: `src/main.tsx`, `src/App.tsx`; calendar generation in `src/services/calendar.ts`; RSVP and dashboard RPC client in `src/services/rsvp.ts`.
- Data: `src/data/event.ts`, `src/data/invites.ts`, `src/data/photos.ts`, `src/data/copy.ts`.
- Components: `ArchiveHeader.tsx`, `ScrapbookCover.tsx`, `SamplePhoto.tsx`, `MemoryGallery.tsx`, `PersonalNote.tsx`, `EventDetails.tsx`, `RSVPPreview.tsx`, `LoadingFallback.tsx`, `SiteFooter.tsx` in `src/components/`.
- Pages: `HomePage.tsx`, `InvitePage.tsx`, `RsvpDashboardPage.tsx`, `NotFoundPage.tsx` in `src/pages/`.
- Styles: `tokens.css`, `global.css`, `archive.css` in `src/styles/`.
- Assets: `public/favicon.svg`; `courtyard.webp`, `books.webp`, `archway.webp` in `public/photos/` (506,278 bytes combined).
- Documentation: `README.md`, `docs/PLACEHOLDERS.md`, `docs/IMAGE_CREDITS.md`, this file, and four screenshots in `docs/screenshots/`.
- Browser checks: `tests/phase-one.spec.ts`.
- Supabase: `.env.example`; five versioned migrations in `supabase/migrations/`; `notify-rsvp` Edge Function source in `supabase/functions/`.

`plans.md` remains unchanged at 19,969 bytes. Protected directories were preserved. Generated `dist/`, `node_modules/`, and Playwright results are ignored.

## Verification limits and checkpoint

Only Chromium on the local machine was exercised. Physical phones, other browser engines, a screen reader, and a production host have not been tested. Refresh checks establish Vite SPA behavior, not a future hosting platform’s fallback configuration. The browser suite intercepts RSVP/dashboard RPCs for repeatability; real database functions, permissions, queue, Edge Function, and Resend delivery were separately exercised through Supabase MCP. A production browser-to-Supabase check and lightbox remain unverified.

Shared event content is updated from `note.txt`, including time and the unlimited accompanying-guest policy. The typed registry now contains `demo` plus fictional test guests Việt and Khiêm. Browser coverage verifies their distinct greetings/notes, direct links, refresh behavior, and absence of cross-guest content. The source note and all three photo assets remain unchanged; photo replacement is deferred. Required factual inputs and all sample replacements remain tracked in [PLACEHOLDERS.md](PLACEHOLDERS.md).
