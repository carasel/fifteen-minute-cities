# Proposal

## Why

The map can show the wrong street's walking times. On most of Justin Close it gives 33 minutes to a GP at Maelfa Wellbeing Hub, when Crwys Medical Centre is 23 minutes away. The times shown belong to footpaths behind the Close, which share its 50-metre square but have no quick way through.

Parallel streets are also often closer than 50 metres, so the coloured squares blur them together.

## What Changes

- Give a selected or searched spot the times of its nearest street, not of its whole square.
- Prefer a named street over an unnamed footpath at a similar distance, because homes are usually on the street.
- Say which street the times are for.
- Use 25-metre squares for the coloured overview.
- Add Justin Close to the places checked on every build.
- Compare GPs and pharmacies by name with current official lists, and measure speed on a phone. Both are carried over from `add-cardiff-walking-map`.
- Record that the Spar at a motorway services is left out on purpose, so builds stop reporting it.
- **BREAKING** for the dataset format: it gains street-level times. The map still reads existing datasets.

### Out of scope

- Knowing which street a building's front door is on. We use the nearest one.
- School gates and park entrances.
- Squares that vary in size between built-up and rural areas.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `travel-times`: a spot's times come from its nearest street
- `area-dataset`: smaller squares, and street-level times

## Impact

- `core/calculate.ts`, `core/dataset.ts` and `builder/publish.ts`
- `web/src/data.ts` and the spot details
- Cardiff's results are rebuilt. The overview download is expected to grow from 0.5 MB to about 1.2 MB compressed, with roughly another 1.3 MB of street times loaded separately.
