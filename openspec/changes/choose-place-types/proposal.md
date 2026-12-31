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
| Everyday | Groceries, GP, pharmacy, library | No |
| Schools | Primary school, **secondary school** | No |
| Outdoors and sport | Park, **playground**, **sports pitch**, **public swimming pool** | No |
| Getting around | Bus stop, train station or tram stop | Yes |
| Eating and drinking | Café, pub, restaurant | Yes |
| Entertainment | **Cinema**, **theatre**, **music or comedy venue** | Yes |
| Worship | **Church, mosque, gurdwara, Hindu temple, synagogue, Buddhist centre** | Yes |

- Remember people's choices in their own browser. There are no accounts, and choices are never sent anywhere.

This needs no server or database, so running costs stay at zero.

### Out of scope

- **Expected later:** members-only places, such as gyms and private health clubs with pools, as types of their own. Bars and takeaways too.
- Links that share someone's choices. They could reveal a person's faith or family situation, so they need separate thought.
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
- `area-dataset`: a type outside the default set may have no places in an area without stopping the build.
- `map-explorer`: spot details follow the chosen types.

These four are defined by the change `add-cardiff-walking-map`, which must be archived before this one.

## Impact

- **Configuration:** new types and groups, and more Cardiff corrections. Secondary schools, pools, theatres, and music and comedy venues need checking by hand.
- **Dataset:** a new format version and a rebuild of Cardiff. The download is estimated to grow from 0.5 MB to about 1.4 MB.
- **Website:** a new panel, and changes to scoring, the legend, spot details and the explanation of the method.
- **Hosting and outside services:** no change.
