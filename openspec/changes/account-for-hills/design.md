# Design

## Context

See proposal.md for the motivation. `core/network.ts` already works out a separate cost for each direction of a street, in pieces of at most 15 metres, but the cost function sees only tags and length. Searches run outwards from amenities along reversed links, once per amenity type.

Estimates made while planning, using Valhalla's routes and heights and the formula below:

| Measure | Result |
|---|---|
| 22 random walks, average of both directions against level | typically +0.3 min, at most +0.9 min |
| Those walks whose whole-minute time changes | 7 of 22, each by 1 minute |
| Justin Close to Sovereign Chase: level / there / back / average | 6.5 / 7.0 / 6.3 / 6.7 min |
| Justin Close to Roath Park at the road corner | 6.7 / 6.4 / 7.8 / 7.1 min |

So the average would still put Sovereign Chase first. Only the walk there puts Roath Park first. The sample is small, the routes were chosen without regard to slope, and the heights are coarse.

## Goals / Non-Goals

**Goals:**

- Find out what hills change across the whole city before building the rest.
- Keep height handling out of the web app and the published times.
- Leave other height sources, profiles and cycling possible.

**Non-Goals:**

- Matching Google's times. Its method is not published.
- Precise gradients for short ramps and kerbs.

## Decisions

### 1. Measure first, then ask

The first group of tasks builds only what is needed to calculate Cardiff with and without hills. It reports the share of streets whose time changes by 1 and by 2 minutes or more, the largest changes and where they are, and how many scores move. Work then stops until the owner chooses: continue with the average, use the walk there, or drop the change.

*Alternative:* build everything at once. Rejected because the estimate suggests that the map may hardly change.

### 2. Pace from Tobler's hiking function, scaled to the profile's speed

Time on a slope is the level time multiplied by `exp(k × |slope + e|) / exp(k × e)`, with `k = 3.5` and `e = 0.05`. It is 1 on level ground, so 4.8 km/h keeps its meaning. Both numbers live in the profile. Slopes are capped at 30%, to limit the effect of errors in the height data.

| Slope | Up | Down | Average |
|---|---|---|---|
| 5% | 1.19 | 0.84 | 1.02 |
| 10% | 1.42 | 1.00 | 1.21 |
| 15% | 1.69 | 1.19 | 1.44 |

It is a hiking formula, not one measured on city pavements, and a study of UK walking tracks (arXiv 2303.16065) found that its speed peak on gentle descents may be unrealistic. Averaging the two directions largely cancels that peak.

*Alternatives:* Naismith's rule ignores the slowing on steep descents. The formula from that study fits better on gentle slopes, but is more complicated. It could replace this one inside a single function.

### 3. Average each piece of street, not two separate searches

With `timing: "average"`, both directions of a link get the mean of the two times. One search then finds the place with the lowest there-and-back time by the same route, so the number of searches does not change. With `timing: "there"`, links keep their own times.

If a street can be used only one way, its link keeps the time for that way. This hardly arises on foot. Cycling will need a separate search for the return, and that decision belongs to the cycling change.

### 4. Heights from OS Terrain 50

It is bare-ground height on a 50 m grid, for all of Great Britain, free, with no account needed. Ordnance Survey states an accuracy of 4 m. Neighbouring points tend to share the same error, so slopes should be better than that suggests, but this has not been checked.

*Alternatives:*

- Welsh Government LiDAR at 1 m is far more detailed, but covers only Wales, is much larger, and picks up kerbs and embankments that would need smoothing.
- Global satellite heights cover everywhere, but include buildings and trees, which would create false hills in a city.

### 5. The builder fetches heights and the core receives a function

The core takes an optional `heightAt(lonLat)` that returns metres or null. The builder makes one from the area's configured source: it downloads the file once, checks its published checksum, reads only the tiles it needs, converts to the British National Grid and interpolates between the four nearest points. This keeps British details out of the core, and the core still runs in a browser.

The download is asked for explicitly the first time and kept in `.cache/`. The builder prints its size before starting.

### 6. Bridges and tunnels use their ends

Ways tagged as a bridge or tunnel take their heights from their first and last points and are interpolated between them. A long bridge split into several ways can still dip where the pieces join, so adjoining bridge or tunnel ways are treated as one.

### 7. The dataset gains optional fields

The profile record gains `hills` and `timing`, and `sources` gains the height data. Format 2 stays readable by the current page, and datasets without the fields are described as ignoring hills. The rules fingerprint covers the profile, so results made by the two methods can be told apart.

## Risks / Trade-offs

- [The effect may be too small to justify a new data source] → Measure first, with a decision to stop.
- [A 50 m grid smooths short steep streets, so climbs are understated] → Compare known steep streets with LiDAR or with walks the owner knows.
- [The formula is approximate] → Keep it as data, and say in the explanation that times are estimates.
- [Averages do not match other planners, which time the walk there] → Say plainly that times are an average.
- [Ordnance Survey's download could move or be unavailable] → Keep the last good copy and fail with a clear message.
- [Earlier results used another method] → Record the method, and do not compare across the change.

Effect on later additions: slower, step-free and cycling profiles become easier, because slope is available. Maps for any area become slightly harder: each country needs a height source, or a profile without hills. A calculation that runs in a visitor's browser would need a small height file for its area, because the national file is too large.

## Migration Plan

Build Cardiff with hills and publish it as a new dated dataset. The earlier dataset stays. To go back, remove the hill settings from the profile and rebuild.
