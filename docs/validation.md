# Validation

How far to trust the Cardiff results of 26 December 2026.

**In short:** walking times agree well with other route planners. The main weakness is missing places, above all pharmacies: about one in six is absent.

## Walking times

We compared 20 randomly chosen walks, spread across the types of place, with [OSRM](https://routing.openstreetmap.de), an independent planner that uses the same OpenStreetMap streets. Its distances were converted at our pace of 4.8 km/h. Where it differed by more than 2 minutes, we asked a third planner, [Valhalla](https://valhalla1.openstreetmap.de).

16 of the 20 were within 2 minutes. The other four:

| Walk | Ours | OSRM | Valhalla | Why |
|---|---|---|---|---|
| Penarth end of the barrage to Sainsbury's Local | 20 | 85 | 20 | OSRM doesn't cross Cardiff Bay Barrage, which is open to walkers |
| Llanedeyrn Primary School | 9 | 13 | 13 | We stop at the edge of the school grounds. The gate is further round |
| The Deri, Rhiwbina | 6 | 3 | 5 | Different starting points within the same square |
| Costa, near Creigiau | 9 | 7 | 7 | Different starting points within the same square |

An earlier round found a mistake, now fixed: a street behind a building counted as arriving at it. This made two GP surgeries look 3 to 4 minutes too close.

### Known places

The build stops if any of these come out wrong:

| Place | Expected | Result |
|---|---|---|
| Albany Road to groceries | 5 minutes or less | 1 |
| Middle of Silver Birch Close to groceries | 8 minutes or more | 11 |
| Whitchurch Hub to a library | 5 minutes or less | passes |

## Are the right places included?

| Type | In our results, inside Cardiff | Official | Compared by |
|---|---|---|---|
| Public libraries | 19 | [19](https://cardiffhubs.co.uk/hubs/) | Name |
| Pharmacies | 60 | [72](https://cavuhb.nhs.wales/files/pharmaceutical-needs-assessment-2026/pharmaceutical-needs-assessment-2026-eng/) | Count only |
| GP surgeries | 52 | See below | Name, against older lists |

- **Libraries:** seven of the 19 were labelled as community centres and needed corrections.
- **Pharmacies:** about 12 are missing. The health board publishes the names in a separate file we haven't obtained, so we don't know which. Four are still named Lloyds, which sold its last branches in 2023. We count them, as we expect most reopened under a new owner, but haven't checked. We also assume every Boots has a pharmacy.
- **GPs:** we compared names with health board lists from 2020 and 2022. Four listed surgeries appear to be missing from OpenStreetMap: Cardiff Bay, Clare Road, Corporation Road and Llandaff Fields. They may have closed, moved or merged since.
- **Primary schools:** 38 schools with unclear names were checked one by one against published lists. Only state primaries count. Private, special and nursery schools don't.
- **Other types** haven't been compared with an official list.

Where a place is missing, nearby spots score lower than they should.

## Known limits

- Hills are ignored.
- Schools and parks are timed to the edge of their grounds, so the entrance may be a few minutes further.
- Each result covers a 50-metre square. Streets sharing a square share a result, even if one has a quicker way out.
- One [Spar](https://www.openstreetmap.org/way/178017578) is left out. It is in a motorway services, which isn't meant to be reached on foot.

## Size and speed

The Cardiff file has 52,823 scored squares, and takes 3.9 MB, or 0.5 MB as downloaded by a visitor. Water and land with no path nearby are left out (6,848 squares). A build takes about 30 seconds plus downloads.

Changing the walking time takes about 50 milliseconds of work on a laptop. A phone four to six times slower would take up to about 0.3 seconds, within our half-second limit. This is an estimate, and hasn't been tried on a real phone.

## Colours

The colour scale is a single hue that gets steadily darker. We simulated the three common forms of colour blindness, and every step stayed darker than the one before. Neighbouring steps are close, so select a spot for its exact score.
