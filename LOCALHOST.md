# MyFitLifeHub — refreshed localhost interface

This copy also includes the supplied exercise archive: the movement library
shows 873 photographed entries, with 1,746 local photos matched by source ID. Open
**Tutorial** to see both photos alongside their written setup and movement
steps. Five photographed archive records have no written steps; their tutorials
say so. The 73 entries without pictures do not appear in the library or new
plans. See `LOCAL_EXERCISE_PHOTOS.md`.
Generated exercise illustrations have been removed. The starter PDF is also
free of those illustrations.

This bundle is a local development copy of MyFitLifeHub. It keeps the existing
Next.js planner, exercise library, progress logs, and browser-local IndexedDB
data. The sage-and-cream palette now has a clearer dashboard, navigation, plan
setup, and training layout. The original FitLifeHub logo appears in the sidebar
and the dashboard.

## Run on your computer

1. Install Node.js 24.22.1 or a compatible Node.js 24 release.
2. Extract the ZIP and open a terminal in the folder containing `package.json`.
3. Run `npm ci` and then `npm run dev`.
4. Open **http://localhost:3000**.

## Add wger exercise photos

1. If you want extra wger photos, create `.env.local` beside `package.json`
   and set `WGER_API_KEY=your-permanent-token`. This is optional; the archive
   photos already work without an API key. Do this on your own computer; do not
   send the token in chat or commit `.env.local` to GitHub.
2. Run `npm run sync:wger` in the project folder. This reads wger's exercise
   and license catalogs and downloads qualifying photos to
   `public/exercises/wger/`. If you run `npm run dev` first, it starts the
   import automatically when the token is set and no photos have been imported.
3. Review `WGER_PHOTO_REVIEW.md` and the photos visually, then reload
   **http://localhost:3000**. Use `npm run sync:wger` to refresh later.

The review file now lists every exercise still missing a photo and why. If you
used an earlier bundle, run `npm run sync:wger` again with this version to get
the expanded alias matching and coverage breakdown. A permanent key grants
API access; it cannot supply images that wger has not published. Covering the
rest with real photography requires another source whose individual images
are licensed for your intended use and matched to the correct movements.

The importer matches the English exercise name and equipment type, then checks
each image's photo style, AI flag, author, and commercial-use-compatible
Creative Commons license. An uncertain match does not replace the archive
photo. The same chosen image appears in exercise cards, tutorials, and
the training view, with the photographer and license linked below it. Photos
are saved locally; the live Cloudflare site is not changed by this ZIP.

If an older design appears, stop the previous development server and start
this newly extracted copy from its own folder. The earlier ZIP and your live
website are separate copies.

## Explore the interface

- **Today:** one clear next-session action, actual saved progress, a seven-day
  schedule, and quick links to learn, track, and improve. Before you make a
  plan, it shows a simple three-step starting path.
- **Plan:** five short stages with a step guide. Revisiting the form loads your
  saved choices.
- **Train:** the current exercise and actions take priority, with its
  exercise photo alongside. Tutorials, previous weights, rest timer, exercise
  replacement, and the full weekly board remain available.
- **Track:** workouts, body weight, exercise loads, personal records, and
  progress photos use your saved records.
- **Improve:** plan-aware guidance prompts and chat.

The AI coach provides built-in guidance without a provider key. To test live
coaching, add your own `OPENROUTER_API_KEY` and a random
`AI_RATE_LIMIT_SALT` to `.env.local`; do not commit that file.

Your records belong to the exact browser origin. To bring live-site records
into localhost, download a backup from **My data** on the live site and restore
it here. Changing the localhost port creates a separate browser data store.
Older saved plans are refreshed with photographed exercises when opened. Your
logged workout and weight history remains, but manual swaps in an old plan may
be replaced during that refresh.
