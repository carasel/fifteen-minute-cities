# Design

## Context

See proposal.md for the motivation. The builder already accepts any area, but the site shows only the one named in `web/src/settings.ts`.

A trial build of the Vale on 28 December 2026 used the current code and OpenStreetMap relation 103776. Nothing from it was published.

| Measure | Cardiff now | Vale trial |
|---|---|---|
| Scored 25 m squares | 211,361 | 413,453 |
| Overview, compressed | 0.88 MB | 1.34 MB (limit 1.5 MB) |
| Street times, compressed | 1.35 MB | 0.83 MB |
| Calculation time | not measured here | 37 seconds (limit 60) |

Reach scores at 15 minutes, by which squares are included:

| Squares included | Vale: squares | Vale: middle score | Cardiff: squares | Cardiff: middle score |
|---|---|---|---|---|
| All | 100% | 1 of 8 | 100% | 6 of 8 |
| Within 50 m of a home or residential street | 18% | 5 of 8 | 51% | 7 of 8 |
| Within 100 m of either | 29% | 3 of 8 | 67% | 7 of 8 |

The Cardiff squares are approximate, as the streets used for this test missed its eastern edge.

So the size limit is not the reason to leave squares out. Meaning is: with every field included, the Vale looks almost empty of services. The table also shows how strongly the rule affects any area-wide figure.

The Vale trial left 51 schools unclear. 36 of them already have a correction in Cardiff's file, but corrections only apply to their own area. The trial also counted Trelai Branch Library and Park View Health Centre, which Cardiff's corrections exclude.

## Goals / Non-Goals

**Goals:** make the two maps comparable, and honest about what they can't show.

**Non-Goals:** estimating how many people live in each square, or area-wide statistics.

## Decisions

### 1. A square is scored if it is within 50 m of a home or a residential street

The owner agreed on 28 December 2026 to colour only squares near homes, in both areas.

Homes are buildings tagged as houses, flats and similar, plus buildings tagged only `yes` that have no other use recorded. Most Cardiff buildings are tagged only `yes`, so leaving them out would remove much of the city.

Buildings alone are not enough. In the Vale, 14% of points on residential streets have no mapped home within 50 m, mostly on new estates. Adding streets tagged `residential` or `living_street` covers these.

Distance is measured from the middle of the square to the middle of the building, or to the street. 100 m was tried on 28 December 2026 because 50 m made Cardiff look sparse. The owner asked for the more accurate one, and 50 m matched residential land and postcodes better (see `docs/validation.md`). The tags and distance go in `config/homes.json`, using the same tag rules as amenity types, and are part of the rules fingerprint.

*Alternatives:*

- **Score everything:** simplest, but misleading, as shown above.
- **Official address points (OS Open UPRN):** more complete, but a large download covering only Great Britain, and it doesn't say which addresses are homes.
- **Census population:** the best answer to "how many people", but its smallest areas are too large for 25 m squares. It would suit a later area-wide figure.

### 2. The dataset leaves these squares out, but keeps all street times

Leaving squares out in the builder keeps downloads small and the map code unchanged. The street file still covers every path, so a selected field path still gets an answer. If the street file fails to load, such a spot has no score and says so.

The dataset's rules gain an optional `homes` entry, a copy of `config/homes.json`, which records that this rule was used. Older datasets don't have it and still load, so the format version stays the same.

### 3. The area is chosen on the page and kept in its address

A labelled choice at the top of the page lists the areas in `data/index.json`. The choice is kept as `?area=vale-of-glamorgan`, so reloading, the back button and sending someone the link all work. `settings.area` becomes the default. This records only the area, never a selected spot or search.

Switching starts the map afresh, clearing the spot and search, while the time and score are held above it so they survive. The earlier area stays in memory, so switching back is instant.

Names live in the text file like other wording, with a form for use in sentences ("the Vale of Glamorgan"), and fall back to the area's configured label. Wording that says "city" becomes neutral.

*Alternative:* two maps side by side. It would compare better on a large screen, but not on a phone. Switching with the same scale works on both, and doesn't prevent it later.

### 4. Cautions appear where the misleading number is

People rarely open "How this works", so its list alone is not enough. Cautions appear in three places:

1. One or two sentences below the map colours, always visible, linking to the rest.
2. A short note beneath the park and public transport results in the spot details.
3. The full list in "How this works", and in `docs/validation.md` with the evidence.

They appear in every area, because they are true in every area. Showing them only for the Vale would suggest that Cardiff's scores are free of these problems. Notes are matched to amenity types in the text file, so types without one need nothing.

Proposed wording, to be reviewed by the owner in task 4.4:

| Caution | Wording |
|---|---|
| Always visible | "Scores show what is nearby, not how good or frequent it is. Take care when comparing town and countryside." |
| Park | "Only mapped parks count, not footpaths, beaches or open countryside." |
| Public transport | "We don't check how often it runs. It could be only a few times a day." |
| Lanes | "Country lanes count as walkable even without a pavement. Some will feel unsafe, especially in the dark." |
| Missing places | "Where there is only one shop or surgery, one mistake in the map data can change the score for a whole village." |
| Squares | "Colours show places, not people. A large area may have few homes." |

The evidence supports them. The Vale has 128 mapped parks, but also 45 recreation grounds and 30 beaches that don't count. In the Vale download, which includes nearby places, only 31% of through roads and lanes say whether they have a pavement, so we can't fix that caution with this data.

### 5. Every correction applies to every area

A place's OpenStreetMap reference is unique, so a correction means the same everywhere. Files stay organised by area, to show who reviewed what, but a build uses all of them. The same correction in two files is allowed. Contradictions stop the build. Only an area's own file is checked for corrections that no longer match anything, or every build would warn about places far away.

*Alternative:* copy the shared entries into the Vale's file. They would drift apart.

### 6. Say when two areas can't be compared

Results may be built at different times with different rules, for example if hills are added to one area first. The index gains an optional rules fingerprint for each dataset, and the page shows a note when the latest ones differ. To make this work, the fingerprint covers all corrections, not one area's.

### 7. The Vale is checked as Cardiff was

- **GPs:** the Welsh Government list used for Cardiff
- **Pharmacies:** the health board's needs assessment and NHS dispensing data
- **Schools and libraries:** the Vale of Glamorgan Council's lists

A library run by volunteers counts if anyone can use it. Mobile libraries don't, as they have no fixed place. Branch surgeries count even if they open part-time, and the validation notes say which.

## Risks / Trade-offs

- [Barns tagged only `yes` count as homes] → Accept. They add some squares near farms, where people often live anyway. Check a sample in task 1.3.
- [Holiday parks may count as homes] → Accept static caravans, and note it in the validation.
- [The Vale borders a city, so it is not remote] → Describe it as "more rural", never as typical of rural Wales.
- [People may think uncoloured means a score of zero] → The legend and spot details explain it, and zero keeps its own colour.
- [Too many cautions get ignored] → One short line always visible, and the rest where they apply.
- [Cardiff's map changes] → Keep the earlier dataset, and explain the change in the validation notes.
- [Work overlaps with `improve-map-display`] → Task 1.1 waits for it.

Effect on later additions: more areas become easier. Maps for any area become slightly harder, because each needs a homes download and tagging differs by country, though the rule is editable data. Hills need a height source for each area, which the same national file provides. Nothing else becomes harder.

## Migration Plan

Publish both areas together, so visitors never see one with the near-homes rule and one without. To go back, restore the earlier entries in `data/index.json`.
