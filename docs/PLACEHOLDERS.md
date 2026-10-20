# Placeholder inventory and replacement guide

The site remains a development preview. Shared event facts supplied in `note.txt` are populated, and two fictional test guests have been added at the host’s request. No real production guest list is present. `null` is the canonical unresolved value in `src/data/event.ts`; the UI renders it as **“Chưa xác nhận.”** Photo replacement has been explicitly deferred by the host.

Confirmed identity: **Lưu Cao Hoàng (hoanglc)**, with “Hoàng” retained as the short display name. These values are stored together in `archive` in `src/data/event.ts`.

## Names and archive identity

| Content                                                                              | Location                                                                           | Status and replacement                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| “Hoàng”, “Hoàng’s Graduation Archive”, “Class of 2026”, “Made with gratitude · 2026” | `src/data/event.ts`; header, footer, home, RSVP labels, note signature and closing | Short host identity/year from `plans.md`, now supplemented by the full identity and event details in `note.txt`. Keep the short archive branding while displaying the supplied full name in event details. Update shared identity in `event.ts`; review fixed copy mentioning Hoàng in components, pages, `index.html`, and accessibility labels if the host changes. |
| “Bạn Mẫu”                                                                            | `src/data/invites.ts`, `demoInvite.name`                                           | Deliberately fictional generic recipient. Việt and Khiêm now provide the two distinct Phase 2 development records. Do not treat `demo` as a real invitation.                                                                                                                                                                                                          |
| “Gửi Bạn Mẫu,”                                                                       | `src/data/invites.ts`, `demoInvite.greeting`                                       | Sample greeting. Replace together with the corresponding recipient record; do not hard-code real guest greetings in shared components.                                                                                                                                                                                                                                |
| `demo`, `enabled: true`, `sample: true`                                              | `src/data/invites.ts`                                                              | Generic public sample identity, not an invitation token or authentication mechanism.                                                                                                                                                                                                                                                                                  |
| “Việt” / `viet`; “Khiêm” / `khiem`                                                   | `src/data/invites.ts`                                                              | Fictional development guests requested by the host. Both use the drafted relationship label “Bạn bè,” distinct test notes, shared sample photos, `enabled: true`, and `sample: true`. Unknown or disabled slugs use the missing-invitation page.                                                                                                                      |
| `h.` mark / `public/favicon.svg`                                                     | `ArchiveHeader.tsx`, favicon                                                       | Simple typographic working identity. Review with final branding.                                                                                                                                                                                                                                                                                                      |

## Invitation and personal note — complete sample text

In `src/data/invites.ts`:

**`demoInvite.paragraph`:**

> Mình muốn mời bạn đến dự lễ tốt nghiệp, cùng chia sẻ niềm vui và lưu lại một tấm hình cho cột mốc này. Có bạn ở đó, ngày ấy sẽ thêm ý nghĩa với mình.

This is drafted in the host’s requested “mình–bạn” voice because `note.txt` does not yet provide final wording. Its source is `invitationCopy.paragraph` in `src/data/copy.ts`, referenced by `demoInvite.paragraph`. It is visibly introduced as “Lời mời mẫu · Khách minh họa.” No personal memories or guest relationships are asserted.

**`invitationCopy.thankYou`**, also in `src/data/copy.ts`:

> Cảm ơn bạn đã dành một chỗ cho ngày đặc biệt này. Mình mong được gặp bạn, cùng trò chuyện và chụp một tấm hình để nhớ về cột mốc mới.

This is the closing draft, labeled “Một lời cảm ơn, từ Hoàng · Nội dung dự thảo.” Edit both shared drafts in `copy.ts`; no final wording approval is implied by supplying the event facts.

**`demoInvite.message`:**

> Có những điều mình muốn mang theo khi bước sang một chương mới: sự tò mò, lòng biết ơn, và những người khiến hành trình có ý nghĩa. Sẽ thật vui nếu có bạn ở đó, cùng mình lưu lại một khoảnh khắc nhỏ.

This is an authored generic note. Replace with an approved note for the correct recipient in Phase 2. Do not infer a relationship, specific shared memory, or personal history. `PersonalNote.tsx` visibly introduces it as “Lời nhắn mẫu · Chưa phải tin nhắn cá nhân.” Its heading is derived as **“Đôi lời gửi [name],”** and its sign-off **“Hẹn gặp ở một chương mới,” / “Hoàng”** remains sample wording requiring host review.

**`vietInvite.message`:**

> Việt ơi, mình luôn trân trọng sự nhiệt tình và nguồn năng lượng bạn mang đến trong những lần gặp nhau. Mình rất mong bạn có mặt để cùng chia sẻ niềm vui trong ngày tốt nghiệp này.

**`khiemInvite.message`:**

> Khiêm ơi, cảm ơn bạn vì những cuộc trò chuyện và sự đồng hành trong chặng đường vừa qua. Sẽ thật vui nếu chúng ta có thể gặp nhau và lưu lại một tấm hình trong ngày đặc biệt này.

Both are invented test copy because the host asked to autofill the remaining fields. They do not assert verified personal history and must be reviewed or replaced before treating either record as a real invitation. Test content is visibly labeled “Lời mời thử nghiệm” and “Lời nhắn thử nghiệm.”

## Editorial sample wording

These are presentation copy, not event facts. Review or replace the entire block in the named file. Functional labels and truthful unfinished-state notices should stay until the corresponding behavior is implemented.

| File                 | Sample wording                                                                                                                                                                                                                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ScrapbookCover.tsx` | “A day to remember”; “The things we take with us.” (working concept from the plan); “Một chương khép lại. Một hành trình mở ra.” The image index/year is archive design, not a memory date.                                                                                                        |
| `MemoryGallery.tsx`  | “Những điều giữ lại”; “A few things worth keeping.”; “Chỗ dành cho những tấm ảnh thật và câu chuyện của chúng mình. Hiện tại, đây là những hình ảnh mẫu để hình dung cuốn lưu trữ nhỏ này.” Replace this explanatory paragraph when real photos are supplied.                                      |
| `EventDetails.tsx`   | “Ngày gặp nhau”; “Save a little space for this.” These are editorial labels. The official event title, full name, institution, date, timezone and venue are now supplied facts, not sample copy.                                                                                                   |
| `RSVPPreview.tsx`    | “Một lời hồi âm”; “Will you be there?”; “Một lời hẹn nhỏ, một niềm vui lớn.”; “Chỗ dành cho lời nhắn của bạn…” All are editable UI copy. Statuses are “Mình sẽ đến / Attending,” “Tiếc là mình không thể / Can’t make it,” and “Mình chưa chắc / Not sure yet.” A configured private link makes them actionable. |
| `InvitePage.tsx`     | “For all that was. And all that’s next.”; “Một lời cảm ơn, từ Hoàng · Nội dung dự thảo.” The Vietnamese thank-you paragraph is shared draft copy from `copy.ts`, quoted above.                                                                                                                     |
| `HomePage.tsx`       | “Một cuốn lưu trữ nhỏ”; “Graduation Archive của Hoàng — một chỗ dành cho lời mời, những tấm ảnh và những điều muốn giữ lại.” Introductory sample copy. The following paragraph truthfully explains that only a preview is available.                                                               |

## Every sample photograph and caption

All photos are in `public/photos/`, with metadata in `src/data/photos.ts`. See [IMAGE_CREDITS.md](IMAGE_CREDITS.md) for each source, photographer, license, crop, and replacement procedure.

| Asset            | Sample caption                | Meaning                                                                                          |
| ---------------- | ----------------------------- | ------------------------------------------------------------------------------------------------ |
| `courtyard.webp` | “Khoảng sân & những vòm nắng” | Neutral description of stock architecture by Alban; **not the event venue**.                     |
| `books.webp`     | “Những trang sách”            | Neutral description of stock books by Claudia Wolff; not the host’s books or a personal memory.  |
| `archway.webp`   | “Một khung cửa mở”            | Neutral description of stock architecture by Chris Boland; not a visited place or shared memory. |

Alt text begins “Ảnh mẫu:” and describes the actual stock subject and photographer. Update alt text, caption, dimensions, asset path, credit, sample label, and inventory together. There are no supplied memory dates, no personal portraits, and no hidden guest photos.

## Event facts supplied in note.txt

All shared fields remain in `src/data/event.ts`:

| Field                   | Supplied value / handling                                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `title`                 | LỄ TỐT NGHIỆP FPTU HCM 2026                                                                                          |
| `organizer`             | Đại học FPT HCM                                                                                                      |
| `date`                  | `2026-11-07`; displayed as **07/11/2026**, interpreted from the requested day/month/year format.                     |
| `startTime` / `endTime` | `09:00` / `12:00`; displayed as **09h00–12h00**.                                                                     |
| `timezone`              | **GMT+7**, retained exactly as the supplied fixed offset; no IANA identifier is inferred.                            |
| `venue`                 | FPT University HCMC                                                                                         |
| `address`               | Lô E2a-7, Đường D1, Khu Công nghệ cao, Phường Tăng Nhơn Phú, TP. Hồ Chí Minh                                                                   |
| `directionsUrl`         | `https://maps.app.goo.gl/UUaQjGfEuRA5vrtf9`, supplied by the host and used by the active “Xem đường đi” link; redirects to FPT University HCMC. |
| `arrivalNotes`          | Unconfirmed for the new venue; previous venue parking guidance removed.                                                                |
| `rsvpBeforeDate`        | `2026-11-07`, displayed as **Trước ngày 07/11/2026**. This is exclusive; no exact cutoff hour is invented.           |
| `allowPlusOne`          | `true`; guests may bring additional people.                                                                          |
| `maxGuestCount`         | `unlimited`, based on the supplied “Không giới hạn.”                                                                 |

Civil dates are formatted without converting through a JavaScript timestamp, so the displayed day is independent of the viewer’s timezone. The Google Calendar link converts the confirmed fixed GMT+7 offset to UTC (`09:00` → `02:00Z`, `12:00` → `05:00Z`); it does not infer an IANA timezone.

## Every unresolved event field

The following remain `null`; blank or `N/A` input is treated as unresolved:

| Field            | Still needed                                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `practicalNotes` | Dress code/other notes, or explicit confirmation that none apply. Parking guidance for the new venue remains unconfirmed in `arrivalNotes`. |

Google Calendar and map navigation are active from the supplied event fields. If their required fields are cleared, the corresponding control becomes unavailable and explains why. RSVP displays the unlimited accompanying-guest policy; it is enabled only when Supabase is configured and the URL has a valid per-guest key.

## Unresolved later-phase inputs

- Approved production recipient names, slugs, messages, relationships, and per-guest photos/permissions. Việt and Khiêm currently exercise development personalization only.
- Rotate the fictional test invitation tokens before using real recipient records. All migrations and the publishable key are active. Tables deny public access; token-checked security-definer RPCs are the only anonymous RSVP interface.
- Email notification configuration is active in Supabase Vault. Replace the temporary Resend sender with an address on a verified owned domain before production use if the current value uses Resend's onboarding sender.
- Accessible lightbox and final metadata/social image: a later phase. No pretend lightbox trigger is shown.
- Hosting target, production domain, SPA fallback, privacy/access decisions, and deployed end-to-end RSVP checks: Phase 5. No production URL is assumed.

Keep the preview banner, sample labels, conditional RSVP explanation, and unfinished footer through this checkpoint. Remove only after the relevant facts are approved and the deployed browser flow is verified.
