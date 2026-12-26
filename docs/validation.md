# Validation

How far to trust the Cardiff results of 26 December 2026.

**In short:** walking times agree well with another route planner. The main weakness is missing places, above all pharmacies: 16 of about 72 are not in OpenStreetMap.

## Walking times

We compared 20 randomly chosen walks, spread across the types of place, with [Valhalla](https://valhalla1.openstreetmap.de), an independent planner that uses the same OpenStreetMap streets. Both started from the same point on the same street. Its distances were converted at our pace of 4.8 km/h.

17 of the 20 were within 2 minutes, and 16 of those within 1 minute. In the other three we were quicker:

| Walk | Ours | Valhalla |
|---|---|---|
| Ilchester Road to ABC Park | 13 | 15 |
| Countisbury Avenue to ABC Park | 11 | 14 |
| Ely Trail to Llandough Primary School | 11 | 15 |

All three lead to grounds. We stop at the edge, and Valhalla was sent to the middle. The real entrance may be further round than our time suggests.

### Mistakes found and fixed

- **Justin Close, Lakeside:** the map said 33 minutes to a GP. The real walk is about 22. Its 50-metre square also held unconnected footpaths behind the houses, which really are 33 minutes away, and they outnumbered the points on the Close. Times now come from the street itself.
- **Streets behind buildings:** a street behind a building counted as arriving at it, which made two GP surgeries look 3 to 4 minutes too close.

### Known places

The build stops if any of these come out wrong:

| Place | Expected | Result |
|---|---|---|
| Albany Road to groceries | 5 minutes or less | 0 |
| Middle of Silver Birch Close to groceries | 8 minutes or more | 11 |
| Whitchurch Hub to a library | 5 minutes or less | 0 |
| Justin Close to a GP | 25 minutes or less | 22 |

## Are the right places included?

| Type | In our results, inside Cardiff | Official | Compared by |
|---|---|---|---|
| Public libraries | 19 | [19](https://cardiffhubs.co.uk/hubs/) | Name |
| Pharmacies | 59 | [72](https://cavuhb.nhs.wales/files/pharmaceutical-needs-assessment-2026/pharmaceutical-needs-assessment-2026-eng/) | Name and postcode |
| GP surgeries | 50 | [58](https://datamap.gov.wales/layers/geonode:gpsites_ogl) | Name and position |

- **Libraries:** seven of the 19 were labelled as community centres and needed corrections.
- **GPs:** compared with the Welsh Government list of 11 December 2026. Some practices share a building, so the counts differ by more than the gaps. Not in OpenStreetMap as GPs: Clare Road Medical Centre, Rhiwbina Surgery (a branch), and the Four Elms branch at Cardiff Royal Infirmary. We also leave out the two sites of the Cardiff and Vale Health Inclusion Service, a specialist service. Four mapped places are no longer counted because they are not on the list: New Moors, Salisbury Road, Penwyn Health Centre and Park View Health Centre.
- **Pharmacies:** compared with [NHS dispensing data for September 2026](https://pharmosphere.co.uk/pharmacies/area/cardiff-and-vale-uni), using the position of each postcode. We found no match for these 16:
  - Allied, Fairwater (CF5 3HR), though a Fairwater Pharmacy is mapped 400 metres away
  - Bainbridge (CF5 3JX)
  - Hopwoods, Llanedeyrn (CF23 9PL)
  - Insync, Heath (CF14 6PE) and Thornhill (CF14 9BB)
  - Knights, Caerau Lane (CF5 5HQ) and Wedal Road (CF14 3QX)
  - Lakeside (CF23 6DZ)
  - M W Phillips, Gabalfa (CF14 3NY) and Tremorfa (CF24 2LU)
  - Tesco, Western Avenue (CF14 3AT)
  - Tongwynlais (CF15 7LF)
  - Well, Pentwyn (CF23 7EY), Rumney (CF3 1RR) and CF3 3EA
  - Woodville Road (CF24 4EB)
- **Pharmacies we are unsure of:** the Boots in Grand Arcade is mapped as dispensing prescriptions but has no match in the NHS data. We still count it. Three places are still named Lloyds. Each is close to a listed pharmacy, so we count them under the old name.
- **Primary schools:** 38 schools with unclear names were checked one by one against published lists. Only state primaries count. Private, special and nursery schools don't.
- **Other types** haven't been compared with an official list.

Where a place is missing, nearby spots score lower than they should. For example, Justin Close shows 20 minutes to a pharmacy because Lakeside Pharmacy is missing. A correction can only change how a mapped place is counted, so these need adding to OpenStreetMap.

## Known limits

- Hills are ignored.
- Schools and parks are timed to the edge of their grounds, so the entrance may be a few minutes further.
- The colours show what is typical in each 25-metre square. Select a spot for the times from its street.
- A spot uses the nearest street, and prefers a named one if an unnamed path is about as close. Where two named streets are side by side, it can pick the wrong one, so the details name the street used.
- One [Spar](https://www.openstreetmap.org/way/178017578) is left out. It is in a motorway services, which isn't meant to be reached on foot.

## Size and speed

The overview has 211,361 scored squares and takes 3.8 MB, or 0.9 MB as downloaded by a visitor. Times along every street take another 4.7 MB (1.3 MB downloaded) and load afterwards. Water and land with no path nearby are left out (27,351 squares). Calculating takes about 10 seconds, and a whole build under 30 seconds plus downloads.

We timed changing the walking time in a phone-sized browser window with the processor slowed down:

| Slowdown | Stands in for | Slowest of 7 changes |
|---|---|---|
| None | Laptop | 0.06 seconds |
| 4 times | Mid-range phone | 0.44 seconds |
| 6 times | Older phone | 1.04 seconds |

Our limit is half a second on a mid-range phone, so there is little to spare. It hasn't been tried on a real phone.

## Colours

The colour scale is a single hue that gets steadily darker. We simulated the three common forms of colour blindness, and every step stayed darker than the one before. Neighbouring steps are close, so select a spot for its exact score.
