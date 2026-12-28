# Changing the map

Everything here is a change to a file in `config/`. Afterwards, rebuild the results:

```
npm run build-area -- cardiff
```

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

## Correct a single place

Add it to `config/corrections/<area>.json`. A correction beats every other rule.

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
   {"id": "penarth", "label": "Penarth", "osmRelation": 123456, "checks": []}
   ```

3. Run `npm run build-area -- <id>`. It lists places it wasn't sure about, such as schools whose level is unclear. Add a correction for each.
4. Add some `checks`: places you know well, with the time you expect. The build fails if they come out wrong. See `config/areas/cardiff.json`.
5. To show it on the map, change `area` in `web/src/settings.ts`. Visitors can't switch between areas yet.

## Add a language

Copy `web/src/text/en.ts`, translate the words, and list the copy in `web/src/text/index.ts`. Visitors can't switch language yet.
