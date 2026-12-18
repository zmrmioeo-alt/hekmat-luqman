# MMD implementation status

Updated: 2026-12-18

## Community UI milestone
- Reworked the application shell toward the App Land visual language: midnight navy surfaces, cyan accents, rounded panels, compact navigation and responsive mobile navigation.
- Added home dashboard, Explore feed, search, post composer with image selection, likes, comments, saved posts, and editable profile with gallery avatar selection.
- Added user-post list and saved-post view.
- Preserved the Quran reader route at `/quran/luqman`.

## Important account/data limitation
This milestone is a working frontend prototype. Profile, posts, likes, comments and avatar images are stored in the current browser's localStorage only. They are not real authenticated cloud accounts, are not shared with other users, and do not sync across devices. Do not enter sensitive personal information. A dedicated MMD backend is still required for real signup/login, server-side profiles, public shared Explore, moderation, persistent likes/comments and secure image storage. App Land's existing Supabase project and credentials must not be reused.

## Verification
The source was committed to the isolated `mmd-foundation` branch. A production build and live deployment must still be verified through GitHub Actions before claiming the public site is updated.


## App Land alignment and Android distribution
- The visual theme now follows UPLAND's midnight navy and lime-green design language.
- The Android WebView now opens the MMD Quran community app route instead of the legacy preview page.
- A dedicated install page and automated APK workflow are being added.
- APK generation is intended to run after a successful GitHub Pages deployment from `mmd-foundation`.
- Account/social features remain browser-local until a dedicated backend and real authentication are implemented; they are not yet shared multi-user services.
