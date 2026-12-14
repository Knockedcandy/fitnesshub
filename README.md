# MyFitLifeHub — local data and Cloudflare Worker edition

## Local exercise photo bundle

This localhost copy includes the user-supplied `exercises(2).zip`: 880 source
exercise records and 1,746 JPG photos. The movement library now lists only
the 873 exercises with pictures; 73 entries without pictures are removed from
search, replacement options, and automatically generated plans. Each source image is
matched by exercise ID, and tutorials place photo 1 next to setup instructions
and photo 2 next to the following movement step. For original plan exercises
with an exact name and matching equipment, the tutorial uses the archive's
more detailed written instructions. Five photographed entries have no written
steps, and their tutorials say so rather than inventing steps. See
`LOCAL_EXERCISE_PHOTOS.md` for the source and review notes.

This edition removes all generated exercise illustrations and their image
mapping. Exercises without a photo do not appear in the app. The
downloadable 7-day starter PDF was rebuilt without illustrations. The
MyFitLifeHub logo remains in the site design.

The archive did not include per-photo rights or a verifiable license. The
Cloudflare build is prepared, but the photo rights still need review. Check
image ownership and permission for your intended use before uploading the
photos to GitHub, Cloudflare, or a public website.

This version saves the workout profile, generated plan, nutrition targets,
food logs, body weight, exercise weight history, personal records, workout completions, and progress
photos in IndexedDB. No account, remote database, or database credentials are
needed. The existing matching A/B workouts remain intact.

## Run locally

Use Node.js 24.22.1 (or a version supported by the installed Cloudflare CLI).

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Keep the same browser profile, hostname, and port
when testing: browser data belongs to that exact website origin.

The included exercise photos work without API keys. To add optional wger photos,
put your permanent token in the ignored `.env.local` file as
`WGER_API_KEY=...`, then run `npm run sync:wger`. Review
`WGER_PHOTO_REVIEW.md` before publishing the downloaded photos. See
`LOCALHOST.md` for the full setup and image matching details. The remaining
five photo entries without written instructions still show both pictures.

If you have a saved plan from an earlier bundle, opening your plan rebuilds
its exercise selection from photographed movements. Your profile and exercise
weight history stay in browser storage; prior manual plan swaps may change.

On a workout plan or in exercise search, choose **Log weight** beside
**Tutorial**. Save the date, weight in pounds, sets, and reps for each session.
The dialog shows recent sessions and the change from the previous entry; the
Progress page charts the weights for each exercise. For bodyweight movements,
enter 0 for no added weight. Use the same convention for dumbbells each time.

## Saving and backups

- Saves finish only after the IndexedDB transaction commits. Errors are shown
  instead of claiming a failed write was saved.
- Existing guest records from localStorage migrate once on the same origin.
  The original copies are left intact until you delete local data.
- The My Data page at `/account` exports a versioned JSON backup, including
  exercise weight history and photos. Import replaces current records only after validation and an explicit
  RESTORE confirmation. Delete Local Data requires DELETE confirmation.
- Photos are stored as binary Blobs, not localStorage strings. Supported uploads
  are JPEG, PNG, WebP, GIF, and AVIF, up to 5 MB each. Backup imports support files
  up to 200 MB. Exported files contain private fitness information and photos.
- Data stays in this browser; it does not automatically sync to other devices.
  Clearing site data, private-browsing cleanup, browser eviction, or losing the
  device can remove it. Export regular backups, especially before moving domains.
- This version does not fetch or delete data saved by an older online version.
  Anyone with access to the browser profile can access these local records.

The old login, signup, and password-reset URLs now lead to My Data. No password
or email is requested.

## AI coach

The planner and data saving work without API keys. The coach returns built-in
plan guidance unless `OPENROUTER_API_KEY` is configured on the server. Live
coaching still needs internet and sends the question, recent messages, and a
limited plan summary to the provider; photos and progress logs are not sent.
See `.env.example` for optional settings.

Live-coach quotas are now bounded in-memory, per IP and per server instance.
They reset on restart and are not shared across instances. Set provider-side
spending limits if enabling paid coaching on a public deployment.

## Verification and pictures

The matching exercise photos are included under `public/exercises/imported/`.
Search and new plans contain only exercises with at least one picture.

```bash
npm run check
```

This runs lint, the planner/project regression checks, coach API tests,
IndexedDB persistence tests, a Next.js production build, and the photo files.
Test dependencies are development only; the browser persistence layer uses the
native IndexedDB API.

For the Cloudflare Worker build, run `npm run check:cloudflare` and follow
`DEPLOYMENT.md` for the GitHub build settings and runtime secrets. The photos
need a rights review before any public deployment. The app is not an
installable offline PWA.
