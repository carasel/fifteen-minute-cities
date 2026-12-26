# Design

## Context

See proposal.md for the problem. Each square currently stores the middle (median) time of all the street points inside it, and spot details reuse that number.

What we measured on 26 December 2026:

| Check | Result |
|---|---|
| Justin Close to a GP, from its own street points | 22 to 23 minutes |
| The same square's footpaths | 32 to 34 minutes. An independent planner agrees |
| Points in that square | 5 on the Close or its side of the square, 17 on the footpaths, so the footpaths win |
| Justin Close with 25 m squares | still 32 to 33 minutes over most of the Close |
| 25 m squares differing from their 50 m square by 3 or more minutes for some type | 5.8% |
| 25 m squares with a different reach score | 6.7% |

The last two rows come from a 3 by 3 km sample around Roath and Cathays. Smaller squares sharpen the picture, but can't fix Justin Close alone.

## Goals / Non-Goals

**Goals:** a correct answer for the street someone picks, and an overview that separates parallel streets.

**Non-Goals:** address-level accuracy, or making the overview square match every street inside it.

## Decisions

### 1. Store times along streets, and look up the nearest

Keep a point about every 15 metres along each street, with its times, nearest places and street. Selecting a spot finds the closest point.

*Alternatives:* Smaller squares alone don't work, as shown above. Using the street nearest each square's middle was tried first, and let one side street stand in for a whole square.

### 2. Prefer named streets within a margin

Count an unnamed path as 15 metres further away than it is. The margin is a named setting in `core`, not specific to Cardiff.

### 3. Uniform 25 m squares

Rural squares cost little once compressed, and one size keeps the format, drawing and lookup simple.

*Alternative:* 25 m only in built-up areas, which needs a definition of "built-up" and a mixed grid. Reconsider if the overview exceeds the limit below.

Squares keep the median, but weigh named streets first: if a square has any, unnamed paths don't count towards its time. This brings the overview closer to what people get when they select a spot.

### 4. A separate file for street times

Save them beside the dataset and load them after the overview appears. The first view stays quick on phones. Until they arrive, or if they fail to load, details use the square and say so.

### 5. Format version 2

The reader accepts versions 1 and 2. Both files carry the same area, profile, date and fingerprint, and the map refuses a mismatched pair. Publishing saves both files before updating the index.

## Risks / Trade-offs

- [Downloads grow: about 1.2 MB for the overview and 1.3 MB for streets, estimated from the sample] → Load streets second. If the overview exceeds 1.5 MB compressed, stop and agree a different size with the owner.
- [A 25 m build of the whole city took over 75 seconds in a trial, against 27 now] → Find the slow step before accepting it. The sample itself took 5 seconds, so the extra time is probably in work repeated per square.
- [Recolouring four times as many squares] → Measure again against the half-second limit.
- [The colour under the pin may differ from the details] → Expected where streets differ. The details name the street.

Later additions: street-level times suit hills, other profiles and other areas. Files grow with each travel profile, which makes covering much larger areas on static hosting harder.
