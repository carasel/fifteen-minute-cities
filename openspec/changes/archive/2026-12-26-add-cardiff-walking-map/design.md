# Design

## Context

The repository has no application code yet. See proposal.md for motivation and the specs for required behaviour.

Checks against live OpenStreetMap (OSM) data on 26 December 2026 found:

- Cardiff council area is OSM relation 1625787. Its extent includes open water and Flat Holm island.
- A box around the area with a few kilometres' margin holds about 72,000 streets and paths, 60 doctors' surgeries, 88 pharmacies, 39 libraries and 1,600 bus stops. That is small enough to process on a laptop.
- Of 148 schools in the council area, simple name patterns identified 89 as primary-type and 21 as secondary-type. **38 were unclear**, many of them Welsh-medium schools such as Ysgol Pencae. Almost none had explicit level tags.

## Goals / Non-Goals

**Goals:**
- Keep calculation, data and display independent, so each can be replaced.
- Let the same calculation code run in Node now and in a browser later.

**Non-Goals:**
- A plugin framework. Extension points are plain data files and small interfaces.
- Making browser-side calculation work now. We only avoid blocking it.

## Decisions

### 1. One TypeScript repository, three parts

```
core/     pure calculation and scoring: no React, files or network
builder/  command that downloads, calculates, checks and saves (Node)
web/      the site: React, Vite, MapLibre
config/   areas, amenity types, sets, profiles, corrections
data/     finished datasets
```

`builder` and `web` may import `core`, never each other. A lint rule enforces this. Start as one package with folders; separate packages add upkeep with no present benefit.

*Alternative:* Python for the calculation. It has strong mapping libraries, but the code could not easily be reused in the browser for on-demand areas.

### 2. Calculate routes ourselves

Build a directed network from OSM. For each amenity type, run one shortest-path search outward from all its places at once, following streets in reverse. This gives every point's time *to* its nearest place in one pass per type, and carries that place's identity along as evidence.

Each street's time comes from a profile function that receives the street's tags, length and direction. Hills can later be added there as height data.

*Alternatives:* An online routing service would need thousands of requests and has usage limits. Running a routing engine locally adds a heavy install and could not run on a static site.

### 3. Square cells of about 50 m

Generate cells in metres using a local projection centred on the area, and store each as a column and row on that grid. A cell's time is the middle (median) time from all the street points inside it. A cell with no street uses the nearest one within 150 m and counts the walk to it. Cells with none are not scored.

We first tried 100 m. The cell in the middle of Silver Birch Close also held Birchwood Gardens, which has a quicker way out, so it showed 8 minutes to groceries where the Close itself measures 11. At 50 m it shows 11. City-wide results barely changed, and the download grew from 0.2 MB to 0.5 MB compressed.

*Alternative:* Hexagons look good but need another library. The dataset stores the cell's shape type, so this can change.

### 4. Whole minutes everywhere

Round to the nearest minute once, when saving. Display, reach and closeness all use that number, so a place shown as 15 minutes always counts as within 15. Beyond an hour is stored as `null`; unscored cells are omitted.

### 5. Dataset format

One JSON file per area, profile and source date, checked against a schema shared by `builder` and `web`:

```
data/index.json                              available datasets, and the latest of each
data/cardiff/walk-average/2026-12-26.json
  formatVersion, area (with boundary), profile, sourceDate, buildDate, sources, attribution
  rules      the amenity rules and corrections used, with a fingerprint
  grid       shape, size, origin and step
  types[]    amenity types included
  places[]   name, position, OSM reference
  cells[]    column, row, minutes per type, nearest place per type
```

Finished datasets are committed, which gives a free history. Raw downloads are cached and ignored by Git. A new dataset is written to a temporary file, checked, then moved into place before the index is updated.

### 6. Amenity rules are data

Each type lists matching OSM tags. Initial rules:

| Type | Counts |
|---|---|
| Groceries | supermarket, convenience, greengrocer, frozen food; plus the listed brand Home Bargains |
| Primary school | state school identified as primary (below); private, special and nursery schools don't count |
| GP | doctors, plus clinics named as a surgery, medical centre, medical practice or health centre; not chiropody, physiotherapy or dental |
| Pharmacy | `amenity=pharmacy`, plus chemist shops named as a pharmacy or chemist, and Boots |
| Park | `leisure=park` |
| Public transport stop | bus stop, railway station, tram stop |
| Café/pub/restaurant | those three `amenity` values |
| Library | `amenity=library` |

Places tagged `access=private` or `access=no` are excluded.

Every type's rule uses the same three layers, handled by one shared matcher with no code specific to any type except school-level detection, all in `config/`: OSM categories, then brands or names to include or exclude, then per-area corrections for single places. Later layers win. Changing any of them needs a rebuild but no code.

A trial from Silver Birch Close in Whitchurch showed why every type needs this. The nearest "doctors" included Carrington Chiropody, the nearest "libraries" included a university building and a cancer research library, and one pharmacy still carried the Lloyds name. The dataset records a fingerprint of the rules used.

**Why one groceries type?** We considered separating supermarkets from local shops. Albany Road shows the problem: OSM lists a Tesco Express, a Sainsbury's Local and an Iceland there, but no supermarket, although it is a good place to buy food on foot. The nearest "supermarket" label, Masala Bazaar on Richmond Road, is a bulk Indian food shop. The labels do not match how people shop.

The cost is that a tiny corner shop counts the same as a Tesco Express. If that proves too generous, the brand layer can narrow the rule. Large supermarkets can become a separate type in the broader set.

Home Bargains is matched by brand because its category, variety store, mostly covers shops that sell little food.

School level is decided in this order: reviewed correction, explicit tags, name patterns in English and Welsh, otherwise unclassified and reported. Corrections for schools and all other types live in one per-area file, with a source for each entry. The Cardiff file must resolve the unclear schools before results are accepted.

### 7. Parks are reached at their edge

Any walkable network point inside a park or within 30 m of its edge counts as arriving. This is simpler than relying on mapped entrances, which are often missing. It can be optimistic where a park is fenced.

### 8. React for the interface, MapLibre for the map

React handles search, controls and panels. MapLibre draws cells as one layer, recoloured when settings change; React does not render individual cells. On narrow screens the details use a bottom sheet, and on wide ones a side panel.

The background map comes from OpenFreeMap, which needs no key. Its address is configuration, as the service comes without guarantees.

### 9. Search behind an interface

- **Postcodes:** postcodes.io.
- **Addresses:** the public Nominatim service, limited to the mapped area.

Nominatim's [usage policy](https://operations.osmfoundation.org/policies/nominatim/) allows at most one request per second across the whole application and does not allow search-as-you-type. We therefore search only on submit, limit the rate, cache results during the visit and show attribution. The limit covers all visitors together, so **the provider must be reviewed before public launch**.

## Effect on later additions

- **Easier:** cycling, new sets, other areas, data layers and comparison over time each add data or a layer.
- **Harder:** public transport depends on departure time, so it needs a different calculation and probably a dataset per time period. The display can stay the same.
- **Harder:** in-browser areas would need faster searches and could strain free map data services. Large cities may be too slow on phones.

## Risks / Trade-offs

- [OSM has missing or outdated places] → Show evidence and the date, link to the source, and compare a sample with official lists.
- [School classification is biased against Welsh-medium schools] → Welsh name patterns, a reviewed corrections file and a build report.
- [Rounding means "within 15" can include 15.4 minutes] → Accept it, and explain that times are estimates.
- [A free service disappears or refuses requests] → Keep each behind an interface. The finished dataset does not depend on them.
- [About 14,000 cells may feel slow on older phones] → Measure early in the map work, and recolour in the map layer.
- [Committed datasets make the repository grow] → Rebuild deliberately, not on every change, and review the size before adding many areas.
