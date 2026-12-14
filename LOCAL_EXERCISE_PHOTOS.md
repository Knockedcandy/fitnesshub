# User-supplied exercise archive: localhost review

The input was `exercises(2).zip`, provided by the user. It contains 880 JSON
records and 1,746 JPG files. The folder names and photo order are preserved
under `public/exercises/imported/{sourceId}/{0,1}.jpg`. The exact paths live
in `src/data/uploadedExerciseMedia.json` and are joined by `sourceId`, never by
an approximate exercise name. The 838 previously imported records retain their
reviewed data; `src/data/uploadedExercises.json` adds the 30 other unique names.
Eleven original plan exercises have exact-name, compatible-equipment photo
matches and use the archive's more specific written steps inside tutorials.

For two-photo records, photo 0 is placed after the source's setup / starting
position text, and photo 1 after the next described movement. Where a record
has one instruction, the two images appear together under that step. For the
five records with no written instructions, both images are shown in order
under an explicit missing-instructions message. Seven source records have no
photos. Together with 66 other original plan exercises without photo matches,
those 73 entries are hidden from search, swaps, and new plans.

To repeat the local import, run:

```bash
python scripts/import-local-exercise-archive.py /path/to/exercises.zip
```

The ZIP does not supply per-image copyright, attribution, or a verifiable
license. Its folder structure resembles free-exercise-db, but that alone does
not establish ownership or reuse rights for its photographs. The previously
documented Unlicense for exercise text does not automatically apply to photos.
Review the origin and permission for every photo before publishing this bundle,
committing it to a public GitHub repository, or deploying it to Cloudflare.

The no-illustrations edition retains these JPGs and removes the generated
movement artwork, the muscle-map image, its mapping, and images embedded in the
starter PDF. The downloadable plan names only exercises with photos in the app.
