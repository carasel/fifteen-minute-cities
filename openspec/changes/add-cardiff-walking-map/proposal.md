# Proposal

## Why

Residents have no simple way to see how well each part of their city is served on foot, or why. This change delivers the first usable map, for Cardiff, on foundations that later areas and travel modes can reuse.

## What Changes

- Build a dated dataset of walking times from every part of Cardiff to the nearest place of each amenity type, using OpenStreetMap.
- Show a coloured overview of the whole city, with details for any spot.
- Show two scores:
  - **Reach score**: how many amenity types are within the chosen time, such as "6 of 8 within 15 minutes".
  - **Closeness score**: 0 to 100, based on distance and unaffected by the chosen time.
- Let people choose a time from 5 to 60 minutes, with 15 as the default.
- Let people search by postcode or address.
- Name the places behind each result, show the data date, and link to OpenStreetMap for corrections.
- Work on phones, tablets and computers, in English, with text ready for translation.

The default "everyday" set has eight types: groceries, primary school, GP, pharmacy, park, public transport stop, café/pub/restaurant, and library. Groceries means any shop where someone could reasonably buy their food, from a Tesco Express to a large supermarket. What counts as each of the eight types is editable in the same way, because these definitions are expected to change.

### Out of scope

- Public launch and hosting. This version runs on the owner's computer.
- The essentials and broader amenity sets, and a control for switching sets. The broader set is expected to add large supermarkets as a separate type.
- Maps for areas other than Cardiff.
- Cycling, public transport journeys, other walking profiles, and hills.
- Extra data layers, comparison over time, shareable links, and anything users submit to us.

## Capabilities

### New Capabilities

- `amenity-catalogue`: which amenity types exist, what counts as each, and how they are grouped into sets.
- `travel-times`: how long it takes to reach the nearest place of each type under a travel profile.
- `area-dataset`: building, checking, dating and publishing the results for an area.
- `access-scoring`: turning travel times into the reach and closeness scores.
- `map-explorer`: the overview, time control, spot details, explanations, and use across devices.
- `place-search`: finding a spot by postcode or address.

### Modified Capabilities

None.

## Impact

- A new TypeScript project: a calculation core, a command that builds an area, and a website.
- OpenStreetMap data, under the Open Database Licence, which requires attribution.
- Free outside services for map data, background map, postcode lookup and address lookup. Search text is sent to the lookup services.
