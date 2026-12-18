# MMD Quran Community

Persian RTL Next.js application. The home screen includes a mobile-first community dashboard, Explore feed, editable profile and Quran reader entry point.

## Current prototype behavior
- Profile name, username, bio and avatar picker.
- Local post composer with image preview, likes, comments, saved posts and search.
- Quran reader at `/quran/luqman`.

All social data currently stays in this browser's localStorage. This is not yet a real cloud account or shared social network. A dedicated MMD Supabase project, Auth, database migrations, RLS policies and Storage bucket are required before enabling public multi-user accounts. Never reuse App Land's backend or secrets.

## Run
`npm install && npm run dev`

## Verify
`npm run test:quran && npm run lint && npm run build`


## Android APK
The Android wrapper opens the deployed MMD Quran community site. The APK workflow is triggered after a successful Pages deployment and publishes a latest-download APK release. It uses a stable cached Android debug signing key for same-key update installs; cache eviction would require a new install rather than an in-place update.
