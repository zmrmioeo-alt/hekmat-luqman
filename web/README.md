# MMD web application — foundation

This is the new Next.js application workspace. The existing GitHub Pages experience at the repository root is intentionally preserved while the replacement is developed in this isolated directory.

## Requirements

- Node.js 20.9 or newer
- npm

## Local development

```bash
cd web
npm install
npm run dev
```

Open http://localhost:3000.

## Validation

```bash
npm run test:quran
npm run build
```

## Current scope

- Responsive Persian RTL application shell
- MMD identity and emerald/gold design system
- Surah Luqman reader backed by the repository's existing 34-verse data
- Search across Arabic, Persian translation and verse number
- Adjustable Arabic type size
- Verse playback and sequential recitation controls
- Browser-local bookmarks (not yet synced to accounts)
- Explicit source attribution in the reader

## Not yet connected

Authentication, PostgreSQL/Supabase, persistent profiles, cross-device bookmarks, social features, messaging, competitions, meetings, notifications and administration are not implemented in this foundation. Audio playback uses the existing EveryAyah URL pattern; public-use licensing must be verified before production launch.

## Environment

No secrets or service keys are needed for this frontend-only foundation. Backend environment variables will be added only with the dedicated MMD backend project. Never put a Supabase service-role or secret key in browser code.
