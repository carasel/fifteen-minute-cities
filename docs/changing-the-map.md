# Changing the map

Everything here is a change to a file in `config/`. Afterwards, rebuild every area, one after the other:

```
npm run build-area -- cardiff
npm run build-area -- vale-of-glamorgan
```

If you rebuild only one, the map warns people not to compare them.

The build stops with a message if something in `config/` doesn't make sense.

## Change what counts as a type of place

Types are in `config/amenity-types.json`. Each can use any of these:

| Setting | What it does | Example |
|---|---|---|
| `categories` | Counts everything with an OpenStreetMap label | `{"shop": ["supermarket"]}` |
| `include` | Also counts places by name, within some labels | `{"names": ["Home Bargains"], "tags": {"shop": ["variety_store"]}}` |
| `exclude` | Leaves places out, written the same way as `include` | `{"contains": ["chiropody"]}` |

`icon` names a picture in `web/src/icons`, without `.svg`. A type without one gets a plain dot. To add a picture, copy an existing file there and redraw it.

`names` must match the whole name or brand. `contains` matches part of it. Labels are listed on the [OpenStreetMap wiki](https://wiki.openstreetmap.org/wiki/Map_features).

## Change where the map is coloured

Only squares near homes are coloured, so that fields don't drag an area down. The rule is in `config/homes.json`:

| Setting | What it does |
|---|---|
| `metres` | How close a home must be to the middle of a square. Now 50, which [matched where people live](validation.md#which-squares-are-coloured) better than 100 |
| `buildings` | Which buildings count as homes. `unless` leaves out buildings that also have one of those labels, such as a shop |
| `streets` | Which kinds of street count as having homes, for places where houses haven't been mapped |

Most buildings in Wales are mapped only as "a building", so those count as homes unless they are labelled as something else. Some barns and sheds get through.

## Correct a single place

Add it to `config/corrections/<area>.json`. A correction beats every other rule, and applies in every area that can reach the place, so write it only once. The build stops if two corrections contradict each other.

```json
{
  "place": "node/123456",
  "name": "Corner Shop",
  "type": "groceries",
  "counts": false,
  "reason": "Closed in 2026",
  "source": "https://example.org"
}
```

The place's reference is in its OpenStreetMap address: `openstreetmap.org/node/123456`. If OpenStreetMap itself is wrong, it is better to fix it there, so that everyone benefits.

## Add a type of place

1. Add it to `config/amenity-types.json`:

   ```json
   {"id": "dentist", "label": "Dentist", "icon": "cross", "categories": [{"amenity": ["dentist"]}]}
   ```

2. Add its `id` to a set in `config/amenity-sets.json`. The map shows the set marked `"default": true`.
3. Rebuild every area. The map can't show a type its results don't include.
4. Add its name and description to `amenities` and `method.counts` in `web/src/text/en.ts`.

## Add a set

Add it to `config/amenity-sets.json` with an `id`, a `label` and its `types`. Exactly one set must be the default. Visitors can't switch between sets yet.

## Add an area

1. Find its boundary on [openstreetmap.org](https://www.openstreetmap.org). The number in the address `openstreetmap.org/relation/1625787` is its reference.
2. Create `config/areas/<id>.json`:

   ```json
   {"id": "penarth", "label": "Penarth", "osmRelation": 8215450, "checks": []}
   ```

3. Run `npm run build-area -- <id>`. It lists places it wasn't sure about, such as schools whose level is unclear. Add a correction for each.
4. Add some `checks`: places you know well, with the time you expect. The build fails if they come out wrong. See `config/areas/cardiff.json`.
5. It now appears in the list of areas on the map. If its name needs "the" in a sentence, as in "the Vale of Glamorgan", add it to `areas` in `web/src/text/en.ts`.
6. To make it the area people see first, change `area` in `web/src/settings.ts`.
7. If you added corrections, rebuild the other areas too. Every build uses all corrections, so until then the map says the areas can't be compared.

Some boundaries run far out to sea. Bristol's reaches 25 km down the Severn, which makes the build slow and the map zoom out. To trim one, add a box in degrees, as in `config/areas/bristol.json`:

```json
"within": {"west": -2.72, "south": 51.3, "east": -2.4, "north": 51.6}
```

## Add a language

Copy `web/src/text/en.ts`, translate the words, and list the copy under its language code in `web/src/text/index.ts`, such as `{ en, cy }` for Welsh.

People then see it if their browser prefers that language. A link can also ask for it, by ending in `?lang=cy`. There is no language button on the page yet. Street and place names on the background map stay as they are.
