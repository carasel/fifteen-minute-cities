# Proposal

## Why

One city on its own doesn't show whether its scores are good. A more rural neighbour gives people something to compare with, and tests whether "15 minutes on foot" is a fair question outside a city.

The Vale of Glamorgan has towns (Barry, Penarth, Cowbridge, Llantwit Major), villages and open countryside. It borders Cardiff and shares its health board, so several official lists used to check Cardiff also cover it.

## What Changes

- Add the Vale of Glamorgan as a second area, checked against official lists as Cardiff was.
- Let people switch between areas. The chosen time, the score and the colours stay the same, so the two can be compared.
- Colour only the squares near homes, in both areas. Otherwise empty fields dominate a rural map. People can still select any spot near a street or path to see its times. **This changes how Cardiff looks.**
- Show, beside the results, where scores could mislead:
  - **Parks:** only places mapped as parks count. A village surrounded by footpaths, beaches or fields can score nothing for parks.
  - **Public transport:** a stop with two buses a day counts the same as one with a bus every ten minutes.
  - **Country lanes:** lanes count as walkable even with no pavement, so some walks are less safe or pleasant than their times suggest.
  - **Missing places:** where a village has only one shop, one mistake in the map data changes the score for everyone there.
  - **Squares are not people:** a large coloured area doesn't mean that many people live there.
- Apply corrections of single places wherever that place is used, not only in the area they were written for.

### Out of scope

- Changing what counts for rural areas. Both areas use the same eight types and the same rules, or the comparison would not be fair.
- Counting how often buses run, scoring lanes by safety, or counting footpaths and beaches as green space. Bus frequency is the most useful one to consider next.
- Showing two maps side by side, or a single score or ranking for a whole area.
- Driving and cycling times.
- Areas beyond Cardiff and the Vale of Glamorgan.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `area-dataset`: a second area, and cells scored only near homes
- `amenity-catalogue`: corrections apply in every area
- `map-explorer`: choosing an area, fair comparison, and cautions beside the results
- `place-search`: clearer messages now that there is more than one area

## Impact

- `config/`: the new area, its corrections, and a rule for what shows that people live nearby
- `core/` and `builder/`: one extra download (homes), the near-homes rule, shared corrections, and optional additions to the dataset and index
- `web/`: an area control, cautions, and wording that assumes a city or a single area
- `docs/`: validation of the Vale, and how to add an area
- Cardiff is rebuilt. Its earlier results are kept.
- Running costs stay at zero, and there are no new outside services.
- Overlaps with `improve-map-display` and its open fix (pull request 6), which should land first. `account-for-hills` can come before or after, but not at the same time.
