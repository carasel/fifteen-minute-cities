# Validation

How far to trust the results for Cardiff, the Vale of Glamorgan and Bristol. Cardiff and the Vale were checked using their results of 28 December 2026, and Bristol using those of 29 December.

**In short:** walking times agree well with other route planners. The main weakness is missing places, above all pharmacies: about a fifth to a quarter are not in OpenStreetMap, or a seventh in Bristol. Scores say what is nearby, not how good, frequent or pleasant to reach it is.

## Where scores could mislead

These are true in every area, but matter most in the countryside. The map says so too: briefly under the map settings, beside the park and bus results, and in full under "How this works".

| Caution | Evidence | Example in the Vale |
|---|---|---|
| **Only mapped parks count**, not footpaths, beaches or open countryside | The Vale has 128 mapped parks. Its 45 recreation grounds and 30 beaches don't count | Llancarfan shows 56 minutes to a park, yet OpenStreetMap has over 7 km of footpaths within a kilometre of it |
| **We don't check how often buses run** | Any stop counts | Pendoylan shows a stop 1 minute away. It has [five buses each way a day](https://bustimes.org/services/320-talbot-green-bus-station-st-fagans-cardiff-wes?date=2027-01-05), up to 2 hours 40 minutes apart |
| **Lanes count as walkable without a pavement** | Only 31% of through roads and lanes in the Vale download say whether they have one, so we can't correct for this | Penmark shows 45 minutes to a GP. Another planner's route there follows 284 metres of the [B4265](https://www.openstreetmap.org/way/39632084), a 60 mph road recorded as having no pavement |
| **One missing place can change a whole village** | See the gaps below | Sully shows no GP or pharmacy of its own, because its surgery and pharmacy aren't in OpenStreetMap |
| **Colours show places, not people** | A farm and a street of flats can fill the same number of squares | |

Only squares near homes are coloured. Otherwise the Vale would look almost empty: its middle score would be 1 of 8 with every field included, not 5 of 8. That middle score depends heavily on the distance chosen (at 100 metres it is 3 of 8), so don't quote it as a fact about the area.

## Walking times

### Cardiff

We compared 20 randomly chosen walks, spread across the types of place, with [Valhalla](https://valhalla1.openstreetmap.de), an independent planner that uses the same OpenStreetMap streets. Both started from the same point on the same street. Its distances were converted at our pace of 4.8 km/h.

17 of the 20 were within 2 minutes, and 16 of those within 1 minute. In the other three we were quicker:

| Walk | Ours | Valhalla |
|---|---|---|
| Ilchester Road to ABC Park | 13 | 15 |
| Countisbury Avenue to ABC Park | 11 | 14 |
| Ely Trail to Llandough Primary School | 11 | 15 |

All three lead to grounds. We stop at the edge, and Valhalla was sent to the middle. The real entrance may be further round than our time suggests.

### Vale of Glamorgan

We compared 26 random walks in the same way, 18 of them outside the main towns. 20 were within 2 minutes. In the other six we were quicker:

| Walk | Ours | Valhalla | Why |
|---|---|---|---|
| Three walks to primary schools | 10, 23, 24 | 12, 25, 26 | We stop at the edge of the grounds |
| Near Dinas Powys to King George V fields | 21 | 28 | The same: to the edge, a second planner says 22.5 |
| Hensol to Pendoylan school | 32 | 40 | Valhalla takes a detour. A second planner says 34 |
| Hensol to a pharmacy | 60 | 68 | Valhalla takes a detour. A second planner says 60 |

The second planner is [OSRM](https://routing.openstreetmap.de). Nothing needed fixing. All of these planners use the same OpenStreetMap paths, so none would notice a path that is missing or closed.

### Bristol

We compared 20 random walks in the same way. 17 were within 1 minute. In the other three we were quicker:

| Walk | Ours | Valhalla |
|---|---|---|
| Anthea Road to Ridgeway Playing Fields | 4 | 9 |
| Bowring Close to Willmott Park | 7 | 14 |
| Whitchurch Lane to Bridge Learning Campus | 5 | 10 |

All three lead to grounds, as in Cardiff.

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

For the Vale, the expected times come from Valhalla and OSRM:

| Place | Expected | Result | Valhalla, OSRM |
|---|---|---|---|
| Holton Road, Barry (town centre) to a library | 8 minutes or less | 4 | 3, 5 |
| High Street, Cowbridge (town centre) to a primary school | 10 minutes or less | 5 | 7, 6 |
| Pencoedtre Road (edge of Barry) to a library | 20 minutes or more | 27 | 27, 28 |
| St Brides Road, Wick (village with a shop) to groceries | 6 minutes or less | 3 | 3, 3 |
| Heol Cae Pwll, Colwinston (village without a shop) to groceries | 45 minutes or more | 52 | 52, 52 |
| Farm north-west of Llantwit Major (isolated home) to a GP | 40 minutes or more | 45 | 45, 48 |

For Bristol, the build checks that Gloucester Road is 5 minutes or less from groceries, the middle of Blaise Castle Estate is 8 or more from them, and Central Library is 5 or less from a library. All three pass.

## Are the right places included?

### Cardiff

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

### Vale of Glamorgan

| Type | In our results, inside the Vale | Official | Compared by |
|---|---|---|---|
| Primary schools | 46 | [46](https://www.valeofglamorgan.gov.uk/en/living/schools/admissions/School-Admissions-Guide.aspx) | Name |
| Public libraries | 9 | [10](https://www.valeofglamorgan.gov.uk/en/enjoying/libraries/Find-Your-Local-Library.aspx) | Name |
| Pharmacies | 21 | [28](https://pharmosphere.co.uk/pharmacies/area/cardiff-and-vale-uni) | Name and postcode |
| GP surgeries | 16 | [19](https://datamap.gov.wales/layers/geonode:gpsites_ogl) | Name and position |

- **Primary schools:** all 46 in the council's 2026/27 guide are there. Two have separate sites, so 48 places count. Llancarfan's old school no longer counts, as it moved to Rhoose in 2022. Cowbridge School counts, as the guide lists its new primary phase.
- **Libraries:** St Bride's Major is missing, as we found nothing mapped to correct. Wenvoe's is counted at the village hall, about 55 metres from its listed postcode. Six of the ten are run by their communities and may have short hours.
- **GPs:** missing are Penarth Healthcare Partnership and Sully Surgery, which aren't in OpenStreetMap as GPs. The St Athan branch called The Surgery isn't mapped either, but another surgery is 74 metres away. The list has 21 entries, but two buildings are each shared by two practices. These are branch surgeries, which may open part-time: Rhoose Medical Centre, Chapel Surgery, St Brides, Porth Ceri, Fontygary Road, Ravenscourt, The Clinic (Llantwit Major) and The Surgery (St Athan).
- **Pharmacies:** we found no match for these seven:
  - Allied, Barry Waterfront (CF63 4AR)
  - Cowbridge Pharmacy (CF71 7DA)
  - Knights, Penarth (CF64 3XE and CF64 2UW)
  - M W Phillips, Barry (CF63 4YD)
  - Sully Pharmacy (CF64 5SN)
  - Well, Llantwit Major (CF61 1TX)
- **Pharmacies no longer counted:** four mapped ones aren't on the NHS list: two called Well, M.W. Philips on Vere Street, and a shop at the airport. If one has only moved, its area will look worse served than it is.
- **Other types** haven't been compared with an official list. We left out one airport newsagent that is mapped as a convenience store.

### Bristol

| Type | In our results, inside Bristol | Official | Compared by |
|---|---|---|---|
| Public libraries | 26 | [26](https://www.bristol.gov.uk/residents/libraries-and-archives/find-a-library/library-finder), plus a collection point we don't count | Name |
| Pharmacies | 66 | 74 in the [NHS directory](https://digital.nhs.uk/services/organisation-data-service) | Position, within 150 metres |
| GP surgeries | 47 sites | 37 practices in the NHS directory, plus their branches | Position, within 150 metres |

- **Libraries:** Filwood Library is misspelt "Ellwood Library" in OpenStreetMap, but is counted. University and school libraries were removed.
- **Pharmacies:** about 11 on the NHS list have nothing of ours nearby, including Bishport, Old School, Knowle, Whiteladies and three Vivo branches. Two we count are still named Lloyds and don't match the NHS list, so may have closed.
- **GPs missing:** Armada Family Practice, Lennard Surgery, Grange Road Surgery and Compass Health.
- **GPs we are unsure of:** we found no current NHS entry for Clyde House, Capel Road and Lodgeside surgeries, or for the Avonmouth Medical Centre at BS11 9DQ. We still count them. The Community Children's Health Partnership isn't a GP surgery, but is counted because a branch surgery is registered at its postcode.
- **Primary schools:** names were compared with [Wikipedia's list](https://en.wikipedia.org/wiki/List_of_schools_in_Bristol). Private, special and referral schools were removed, along with St Barnabas, which closed in 2023.
- **Other types** haven't been compared with an official list.

## Which squares are coloured

A square is coloured if a home or residential street is within 50 metres of its middle. We compared distances with land mapped as residential in OpenStreetMap, using 20,000 random points in each area, and with random official postcodes (224 in Cardiff, 152 in the Vale):

| Distance | Residential land coloured: Cardiff, Vale | Coloured land that is residential: Cardiff, Vale | Postcodes coloured: Cardiff, Vale |
|---|---|---|---|
| 25 m | 85%, 78% | 65%, 64% | 89%, 87% |
| 35 m | 94%, 86% | 61%, 58% | 94%, 89% |
| **50 m** | 98%, 89% | 53%, 47% | 96%, 90% |
| 75 m | 99%, 93% | 46%, 37% | 97%, 95% |
| 100 m | 99%, 93% | 42%, 29% | 98%, 96% |

50 metres finds nearly all of Cardiff's residential land. Going to 100 adds a lot of land, only 3% of it residential. In aerial photographs of 30 random Cardiff squares that only 100 metres would colour, one was among houses. The rest were woods, allotments, railways, industry, water and parks.

Going below 50 would miss more homes. Even at 50, about 1 in 10 Vale postcodes is left blank. Some postcodes are for businesses, and others may be homes that aren't mapped yet. Selecting such a spot still gives its times if a street or path is nearby.

We also checked 20 random squares in the Vale countryside against aerial photographs. All ten uncoloured ones were fields, a golf course, a runway or farm and military buildings. Of the ten coloured ones, eight were by houses or farms. The other two were a large greenhouse and an airport compound, which are mapped only as "a building".

This changed Cardiff's map too. It now has 109,128 coloured squares instead of 211,361, and its middle score is 7 of 8 instead of 6. Walking times are unaffected, and the results of 26 December are still in `data/`.

## Known limits

- Hills are ignored.
- Schools and parks are timed to the edge of their grounds, so the entrance may be a few minutes further.
- The colours show what is typical in each 25-metre square. Select a spot for the times from its street.
- A spot uses the nearest street, and prefers a named one if an unnamed path is about as close. Where two named streets are side by side, it can pick the wrong one, so the details name the street used.
- The Vale borders Cardiff and has several towns, so it is more rural than Cardiff but not typical of rural Wales.
- One [Spar](https://www.openstreetmap.org/way/178017578) is left out. It is in a motorway services, which isn't meant to be reached on foot.

## Size and speed

| | Cardiff | Vale of Glamorgan | Bristol |
|---|---|---|---|
| Coloured squares | 109,128 | 73,344 | 119,303 |
| Left out: no homes nearby | 128,746 | 466,115 | 61,064 |
| Left out: homes, but no street or path nearby | 838 | 2,401 | 563 |
| Overview, as downloaded by a visitor | 0.57 MB | 0.42 MB | 0.65 MB |
| Times along streets, loaded afterwards | 1.32 MB | 0.83 MB | 1.31 MB |
| Whole build, plus downloads | 26 seconds | 26 seconds | About 20 seconds |

We timed changing the walking time in a phone-sized browser window with the processor slowed down. These are the slowest of seven changes:

| Slowdown | Stands in for | Cardiff | Vale of Glamorgan |
|---|---|---|---|
| None | Laptop | 0.04 seconds | 0.04 seconds |
| 4 times | Mid-range phone | 0.16 seconds | 0.24 seconds |
| 6 times | Older phone | 0.23 seconds | 0.39 seconds |

Bristol hasn't been timed. Our limit is half a second on a mid-range phone. It hasn't been tried on a real phone.

## Colours

Low scores are yellow, middle ones green and high ones navy. The scale was all blue until 28 December 2026, but 0 out of 8 was then almost the same as the blank map: 2 apart, on a scale where about 2 is the least people notice. It is now 17 apart.

The scale also gets steadily darker. We simulated the three common forms of colour blindness: every step stayed darker than the one before, and 0 stayed at least 12 apart from blank. Neighbouring steps are close, and for one form of red-green colour blindness the closest pair is a little harder to tell apart than in the old scale. Select a spot for its exact score.
