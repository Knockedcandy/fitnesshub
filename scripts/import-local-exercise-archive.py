"""Import the user-supplied exercises ZIP into a localhost-only copy.

Run: python scripts/import-local-exercise-archive.py /path/to/exercises.zip
The archive's image rights and provenance are not verified by this script.
"""

import json
import re
import sys
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
ARCHIVE = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if ARCHIVE is None:
    raise SystemExit("Pass the local exercises ZIP file.")


def title(value):
    return re.sub(r"\b\w", lambda match: match[0].upper(), str(value or ""))


def labels(values):
    return [title(value) for value in (values or []) if isinstance(value, str) and value.strip()]


def split_for(primary):
    muscle = " ".join(primary).lower()
    if re.search(r"chest|shoulder|tricep", muscle):
        return "Push"
    if re.search(r"back|lat|trap|bicep|forearm", muscle):
        return "Pull"
    if re.search(r"quad|hamstring|glute|calf|calves|adductor|abductor", muscle):
        return "Legs"
    return "Full Body"


def instructions_for(item):
    return [re.sub(r"<[^>]*>", "", step).strip() for step in (item.get("instructions") or [])
            if isinstance(step, str) and step.strip()]


def as_exercise(item):
    name = item["name"].strip()
    primary = labels(item.get("primaryMuscles"))
    secondary = labels(item.get("secondaryMuscles"))
    if name == "Cable Hip Adduction":
        primary = ["Adductors"]
    equipment_names = {"body only": "Bodyweight", "bands": "Resistance Band", "kettlebells": "Kettlebell",
                       "e-z curl bar": "EZ Curl Bar", "medicine ball": "Medicine Ball",
                       "exercise ball": "Exercise Ball", "foam roll": "Foam Roll"}
    raw_equipment = item.get("equipment")
    equipment = "Dumbbell" if name == "Incline Bench Pull" else equipment_names.get(raw_equipment, title(raw_equipment or "None"))
    return {
        "name": name, "muscle": " / ".join(primary) or "General fitness", "muscles": primary,
        "secondaryMuscles": secondary, "equipment": equipment,
        "difficulty": "advanced" if item.get("level") == "expert" else item.get("level") or "intermediate",
        "split": split_for(primary),
        "description": f"{title(item.get('category') or 'Exercise')} movement targeting {', '.join(primary) or 'general fitness'}.",
        "instructions": instructions_for(item), "mistakes": [], "beginnerModification": "", "progression": "",
        "alternatives": [], "source": "free-exercise-db", "sourceId": item["id"],
    }


def compatible(curated, item):
    local = curated["equipment"].lower()
    source = (item.get("equipment") or "").lower()
    return ((source in {"body only", ""} and "bodyweight" in local)
            or (source == "dumbbell" and "dumbbell" in local)
            or (source == "barbell" and "barbell" in local)
            or (source == "machine" and "machine" in local))


curated_source = (ROOT / "src/data/exercises.js").read_text()
curated = json.loads(curated_source[curated_source.index("["):curated_source.rindex("]") + 1])
curated_by_name = {item["name"].lower(): item for item in curated}
open_exercises = json.loads((ROOT / "src/data/openExercises.json").read_text())
open_ids = {item["sourceId"] for item in open_exercises}
all_known_names = {item["name"].lower() for item in curated + open_exercises}
media = {"byId": {}, "curatedIds": {}, "curatedInstructions": {}}
new_exercises = []
image_total = 0

with zipfile.ZipFile(ARCHIVE) as archive:
    records = []
    for filename in archive.namelist():
        if not re.fullmatch(r"exercises/[A-Za-z0-9_-]+\.json", filename):
            continue
        item = json.loads(archive.read(filename))
        source_id = item.get("id")
        if not isinstance(source_id, str) or not re.fullmatch(r"[A-Za-z0-9_-]+", source_id):
            raise ValueError(f"Invalid exercise ID in {filename}")
        if filename != f"exercises/{source_id}.json":
            raise ValueError(f"Exercise ID does not match JSON filename: {filename}")
        records.append(item)
    if len({item["id"] for item in records}) != len(records):
        raise ValueError("Duplicate exercise IDs")

    for item in sorted(records, key=lambda record: record["id"]):
        source_id, name = item["id"], str(item.get("name") or "").strip()
        if not name:
            raise ValueError(f"Missing exercise name for {source_id}")
        photos = []
        for index, image in enumerate(item.get("images") or []):
            if image != f"{source_id}/{index}.jpg":
                raise ValueError(f"Unexpected image order or path for {source_id}: {image}")
            archived_image = f"exercises/{image}"
            data = archive.read(archived_image)
            if not (data.startswith(b"\xff\xd8") and data.endswith(b"\xff\xd9")):
                raise ValueError(f"Invalid JPEG: {archived_image}")
            destination = ROOT / "public/exercises/imported" / source_id / f"{index}.jpg"
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(data)
            photos.append(f"/exercises/imported/{source_id}/{index}.jpg")
            image_total += 1
        media["byId"][source_id] = photos

        if source_id in open_ids:
            if not any(exercise["sourceId"] == source_id and exercise["name"] == name for exercise in open_exercises):
                raise ValueError(f"Existing record no longer matches its ID: {source_id}")
            continue
        existing = curated_by_name.get(name.lower())
        if existing:
            if not compatible(existing, item):
                raise ValueError(f"Equipment differs for curated exercise: {name}")
            media["curatedIds"][existing["name"]] = source_id
            if instructions_for(item):
                media["curatedInstructions"][existing["name"]] = instructions_for(item)
        elif name.lower() not in all_known_names:
            new_exercises.append(as_exercise(item))
            all_known_names.add(name.lower())
        else:
            raise ValueError(f"Conflicting exercise name: {name}")

if len(open_ids) + len(new_exercises) + len(media["curatedIds"]) != len(media["byId"]):
    raise ValueError("Every source record must map to one catalog exercise")

(ROOT / "src/data/uploadedExerciseMedia.json").write_text(json.dumps(media, indent=2, ensure_ascii=False) + "\n")
(ROOT / "src/data/uploadedExercises.json").write_text(json.dumps(new_exercises, indent=2, ensure_ascii=False) + "\n")
print(f"Imported {len(records)} source records, {image_total} photos, {len(new_exercises)} new catalog entries, and {len(media['curatedIds'])} curated matches.")
