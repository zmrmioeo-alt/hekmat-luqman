# MMD implementation status

Updated: 2026-12-18

## Repository strategy

The existing root-level GitHub Pages application is preserved. The new Next.js application is being developed under `web/` on the isolated `mmd-foundation` branch. This avoids replacing the current public site before the new application has passed validation.

## Phase 1 — foundation

Implemented in source:
- Next.js App Router + TypeScript project scaffold.
- Persian-first RTL layout and MMD emerald/gold visual system.
- Responsive home page with only the implemented Quran route actionable.
- Surah Luqman reader consuming the repository's existing 34-verse data.
- Search across verse number, Arabic text and Persian translation.
- Adjustable Arabic text size.
- Verse audio playback and sequential playback using the existing EveryAyah URL pattern.
- Browser-local bookmark persistence, with a clear notice that it is not account-synced.
- Source attribution shown in the reader.
- Automated Node test for chapter number, verse count, verse order, global numbering and non-empty Arabic/translation fields.
- GitHub Actions workflow intended to run Quran data tests, lint and production build.

## Verification status

- Repository contents and current implementation inspected.
- Existing Quran JSON parsed successfully during inspection; it contains 34 verses for chapter 31.
- The automated test file has been added but has not yet been executed in a CI run.
- GitHub returned no workflow run for the initial branch commit; build/lint status is therefore unverified.
- No production deployment has been made from this branch.

## Existing code that remains preserved

The original root-level pages and assets remain untouched, including `index.html`, `platform.html`, `quran.html`, `quran-data.json`, `quiz.html`, `wisdom.html`, the PWA files and the existing SQL starter.

## Backend blocker

The existing Supabase SQL starter is for an organization/NGO-style prototype. It is not the normalized MMD Quran/social/competition schema required by the product brief. The currently visible Supabase projects belong to other projects; none is identified as a dedicated MMD backend. Do not reuse another project's database.

A dedicated MMD Supabase project and its organization selection are required before applying migrations, configuring Auth, Realtime or Storage. No secret keys are stored in this repository.

## Known limitations in this phase

- No real authentication or account sessions.
- Bookmarks are local to the browser only.
- Audio source licensing/permission for public production use still requires verification.
- No server/database-backed profiles, posts, messages, meetings, competitions or admin functions.
- This branch is source code only and is not the live GitHub Pages site.

## Next implementation order

1. Confirm a dedicated MMD Supabase project and organization.
2. Design and review MMD-specific normalized schema, RLS and storage policies.
3. Connect authentication and profile setup.
4. Move bookmarks and study progress to authenticated user records.
5. Add social feed, moderation and safe messaging rules.
6. Implement competition engine with server-side grading and audit trails.
7. Add meeting scheduling and only then real-time/WebRTC infrastructure.
8. Add admin workflows, accessibility, end-to-end tests and deployment.
