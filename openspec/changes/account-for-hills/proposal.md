# Proposal

## Why

Walking times ignore hills, so a climb counts the same as a level street. The owner noticed this when the map and Google Maps disagreed about which of two parks was nearer to Justin Close: one is uphill, the other downhill.

A first estimate suggests the effect on the map would be small. In 22 random Cardiff walks, averaging the walk there and the walk back changed the time by 0.9 minutes at most, and by about 0.3 minutes typically. The change therefore starts by measuring the whole city, and the owner decides whether to go on.

## What Changes

- Measure how much hills would change Cardiff's results, then stop for the owner's decision.
- Walking times allow for the slope of each street. The pace on level ground stays at 4.8 km/h.
- Each time is the average of walking there and walking back, because most trips are both. This was the owner's choice.
- Hill settings are part of the travel profile, and the source of heights is part of the area, so both can be changed as data.
- The page says that hills are counted and that times are an average of both directions, and credits the source of the heights.
- Cardiff is rebuilt. The method changes, so its times should not be compared directly with earlier results.

Out of scope:

- Showing the walk there and the walk back separately.
- A slower or step-free profile, or avoiding steep streets.
- Slower times on steps, and waiting at crossings.
- Cycling, where hills matter more and one-way streets make the two directions differ.
- Heights for places outside Great Britain.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `travel-times`: times allow for slope, and a profile chooses between the walk there and the average of both directions.
- `area-dataset`: a dataset records the source of its heights and how its times were worked out, and a build fails if heights are missing.
- `map-explorer`: the explanation of the method covers hills and averaging.

## Impact

- `core/`: configuration, travel costs, the street network and the dataset format, which gains optional fields.
- `builder/`: a new download of heights, a converter between map coordinates and the British National Grid, and new checks.
- `config/`: hill settings for the walking profile and a height source for Cardiff.
- `web/`: the explanation and credits.
- New source: OS Terrain 50 from Ordnance Survey, free under the Open Government Licence. It is one 162 MB download for Great Britain, kept on the developer's computer and not in the repository.
- Running costs stay at zero. Visitors download nothing extra.
