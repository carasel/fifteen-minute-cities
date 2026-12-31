# Proposal

## Why

People need different things nearby. Someone without children may not care about primary schools but may swim every week, and a bus stop is no substitute for a train station if you commute by rail. Today everyone is scored on the same eight types of place.

## What Changes

- Add a "What matters to you" panel where people tick the types of place that count towards their scores.
- Keep today's eight types as the default, with a button to return to them.
- Split two combined types so that each part can be chosen alone:
  - **Bus stop or station** becomes bus stop, and train station or tram stop.
  - **Café, pub or restaurant** becomes café, pub and restaurant.
- Give groups of similar types one switch: **count as one** or **count separately**. For example, café, pub and restaurant can add 1 to the total or up to 3.
- Add new types, all unticked to begin with:

| Group | Types (new ones in bold) | Has the switch |
|---|---|---|
| Everyday | Groceries, **large supermarket**, **post office**, library | No |
| Health | GP, pharmacy, **dentist**, **hospital**, **A&E** | No |
| Schools and childcare | **Nursery or childcare**, primary school, **secondary school** | No |
| Outdoors and sport | Park, **playground**, **sports pitch**, **public swimming pool** | No |
| Getting around | Bus stop, train station or tram stop | Yes |
| Eating and drinking | Café, pub, restaurant | Yes |
| Entertainment | **Cinema**, **theatre**, **music or comedy venue** | Yes |
| Worship | **Church, mosque, gurdwara, Hindu temple, synagogue, Buddhist centre** | Yes |

- Remember people's choices in their own browser and keep them when switching area. There are no accounts.
- Load results for the new types only when someone's choice needs them, so a first visit stays about as quick as now.
- Save each type's results in its own file, and save it again only when it has changed, so that rebuilding takes little extra space.
- Mark types whose places have not yet been checked by hand in the area shown.

This needs no server or database, so running costs stay at zero.

### Out of scope

- **Expected later:** members-only places, such as gyms and private health clubs with pools, as types of their own. Bars and takeaways too.
- Links that share someone's choices.
- Making some types count more than others.
- Mixing within a group, such as counting a pub as one type and "café or restaurant" as another.
- Separate types for each sport or Christian denomination.
- Accounts, and choices that follow people between devices.

## Capabilities

### New Capabilities

- `place-type-choice`: choosing which types of place count, how grouped types count, and remembering those choices.

### Modified Capabilities

- `amenity-catalogue`: adds groups, combined types and rules for the new types.
- `access-scoring`: scores use the types a person has chosen, not a fixed set.
- `area-dataset`: results for types outside the default set may be empty without stopping the build, and record whether they have been checked. Unchanged results are stored once.
- `map-explorer`: spot details, map markers, cautions and the legend follow the chosen types.

## Impact

- **Configuration:** new types, groups, icons and corrections. Large supermarkets, hospitals, A&E departments, nurseries, secondary schools, pools, theatres, music and comedy venues, and places of worship with no recorded faith need checking by hand in Cardiff, Bristol and the Vale of Glamorgan. Cardiff comes first.
- **Dataset:** format version 3, with files for each type, and a rebuild of all three areas.
- **Download:** a first visit stays at about 1.9 MB for Cardiff. Each extra type adds about 0.16 MB, loaded only when chosen. Loading everything would take about 6 MB.
- **Website:** a new panel, and changes to scoring, the legend, spot details, map markers and the explanation of the method.
- **Hosting and outside services:** no change.
- **Other planned work:** `account-for-hills` also changes the dataset and rebuilds results. Build one after the other, not both at once.
