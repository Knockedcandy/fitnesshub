# Free Exercise DB text data

The expanded exercise catalog includes a transformed snapshot of
[yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db),
commit `f00c92c7dcf1216a928a52c3706c7ce8e2f71ed5`.
The source file is `dist/exercises.json` (SHA-256
`5bb747e3fc658f095a60dcbf6d53c96627acdcc6ffb6fffde86f7e26995d40bf`).
Its [LICENSE.md](https://github.com/yuhonas/free-exercise-db/blob/f00c92c7dcf1216a928a52c3706c7ce8e2f71ed5/LICENSE.md)
uses the Unlicense. The source reports 876 records.

`src/data/openExercises.json` keeps names, primary and secondary muscle labels,
equipment, difficulty, category-derived description, and written instructions.
The import drops incomplete records and name duplicates already in FitLifeHub,
and excludes some records that failed earlier metadata review. It excludes
image paths from the original text snapshot. The separate user-supplied ZIP
provides local photos mapped by exact source ID and 30 additional entries,
including Air Bike. The original movement data remains for compatibility,
while the public catalog and new plans contain only entries with photos.
Generated exercise illustrations have been removed.

See `LOCAL_EXERCISE_PHOTOS.md` for the user-supplied archive and its unresolved
photo rights. The earlier Unlicense reference does not establish a license
for the user-supplied JPGs.

To refresh the snapshot, download the pinned `dist/exercises.json` and run
`node scripts/import-free-exercise-db.mjs /path/to/exercises.json`.
Review any changed text and license before using a different commit.

The imported Dumbbell Lying Supination steps were corrected to describe forearm
rotation rather than shoulder rotation. The importer preserves that correction.
Technique reference: [ACE forearm supination and pronation](https://www.acefitness.org/resources/everyone/exercise-library/31/wrist-supination-and-pronation/).

## Optional wger photos

`npm run sync:wger` uses a personal wger token from ignored `.env.local` on
the developer's computer. It reads wger `/api/v2/exerciseinfo/` and `/api/v2/license/`,
then saves only explicitly marked, non-AI photos with a per-image CC0,
CC BY, or CC BY-SA 3.0/4.0 license and an author where required. These
licenses allow commercial use subject to their terms; CC BY-SA also requires
share-alike for adaptations. The downloaded files are used unchanged.

`src/data/wgerPhotos.json` records exact local names and equipment, original
photo URLs, authors, and license links. `WGER_PHOTO_REVIEW.md` lists the
matches for human review before publishing. Photos appear only after a
successful sync; the initial bundle contains no wger photos or API token.
