# Proposal

## Why

The map names the nearest places but doesn't show where they are. Using it also showed some rough edges: the key scrolls out of view, the search notice takes too much room, and street names are hard to read over dark colours. After a search, clicking elsewhere on the map leaves the old address on show, as if it were the new spot.

## What Changes

- Show the nearest place of each type on the map when a spot is selected, with an icon for its type.
- Open a small label from an icon, or from the place's name in the list. It gives the type, name, address where known, walking time and an OpenStreetMap link.
- Make place names in the list move the map instead of opening OpenStreetMap, which moves into the label.
- Keep the key visible at all times.
- Separate the map colouring controls from the details of the selected spot.
- Shrink the search to a single row until someone uses it. Its notice then appears as one small line, with the full wording one tap away.
- Make street names readable over every colour.
- Clear the previous search when someone selects a spot on the map, and bring the new spot's street into view.

### Out of scope

- Drawing the walking route to a place.
- Showing every place of a type, rather than the nearest.
- Looking up addresses that OpenStreetMap doesn't have.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `map-explorer`: places on the map, an always-visible key, separate sections and readable street names
- `place-search`: a shorter notice about outside services, and no leftover result after selecting a spot on the map
- `area-dataset`: addresses of places, where known

## Impact

- `web/src/map/`, `web/src/components/`, the styles and the English text
- `core/calculate.ts` and `core/dataset.ts`, for addresses. Cardiff's results are rebuilt.
- Can be built before or after `improve-spot-accuracy`, but not at the same time, as both touch the dataset and spot details.
