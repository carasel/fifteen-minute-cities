# Design

## Context

See proposal.md for motivation. What shapes the approach:

- The browser already downloads minutes and the nearest place for every type, and calculates scores itself. The active set only picks which columns to read (`prepareCity` in `web/src/data.ts`).
- "Bus stop or station" and "Café, pub or restaurant" are each stored as one type, so their parts can't be told apart.
- A cell's time is the middle one of the times from its street points.
- OpenStreetMap (OSM) counts for the Cardiff council area on 30 December 2026: 148 schools of all levels, 550 pitches, 151 playgrounds, 4 cinemas, 10 theatres, 179 places of worship (152 Christian, 15 Muslim, 3 Sikh, 2 each Buddhist, Hindu and Jewish, and 3 with no faith recorded), 21 stations and 1 tram stop.
- None of the 34 mapped swimming pools is clearly public: 32 are marked private and 2 say nothing. Public pools appear as leisure centres that list swimming.
- 506 of the 550 pitches have no access information.

## Goals / Non-Goals

**Goals:**
- Default scores come from the same calculation as today.
- Adding a type or group later stays a configuration change plus interface text.

**Non-Goals:**
- Recalculating travel times in the browser.
- A general system of user preferences. Only the choice of types is saved.

## Decisions

### 1. Work out custom scores in the browser

Changing the choice picks different columns and recolours the map, as changing the time does now. Nothing is requested from a server.

*Alternative:* a database holding results or preferences. It would add cost and personal data, and nothing here needs it.

### 2. Store single types and the combined ones

The dataset holds a column for each single type, and for each switchable group a combined column covering all its members.

| What is chosen | Column used |
|---|---|
| A single type, or a group counted separately | That type's own |
| A whole group counted as one | The combined column |
| Part of a group counted as one | The smallest of the chosen members' times, worked out in the browser |

The combined column is needed because the smallest of several middle times is not always the middle of the smallest times. If two-fifths of a cell's streets are near a bus stop, another two-fifths near a station and the rest near neither, the true combined time is shorter than either column shows. Without it, default scores would shift.

For part of a group, the browser's answer can therefore be slightly too long, never too short. We accept that, and the build work measures how often it happens.

*Alternatives:* storing every possible combination would be exact, but the six faiths alone have 63. Storing only single types would be smaller but would change the default scores.

### 3. A combined type is defined by its members

A combined type lists its members and has no matching rules of its own:

```json
{"id": "eating-out", "label": "Café, pub or restaurant", "combines": ["cafe", "pub", "restaurant"]}
```

Its places are its members' places, each counted once. Validation rejects a combined type that has its own rules, contains another combined type, or is named in a correction. Corrections go on the members.

`transit-stop` and `eating-out` keep their identifiers, so the everyday set doesn't change. `transit-stop` combines `bus-stop` and `rail-station`, which includes tram stops so that the default is unchanged.

### 4. Groups are configuration

A new file, `config/amenity-groups.json`, lists groups in display order:

```json
{"id": "eating-and-drinking", "label": "Eating and drinking", "types": ["cafe", "pub", "restaurant"], "combined": "eating-out"}
```

A group with `combined` gets the switch. Validation checks that every single type is in exactly one group, that `combined` has exactly the group's types as members, and that a set doesn't list a combined type alongside its own members.

The default choice comes from the default set. A combined type in the set means its whole group is ticked and counted as one. A group with nothing in the set starts unticked and set to count as one. The panel shows only types the dataset contains.

### 5. Rules for the new types

These use the existing three layers: categories, names, then corrections.

| Type | Counts |
|---|---|
| Bus stop | bus stop |
| Train station or tram stop | railway station, halt or tram stop |
| Café, pub, restaurant | the matching `amenity` value |
| Secondary school | state school identified as secondary by tag, name or correction; all-through schools count here and as primary |
| Public swimming pool | leisure centre listing swimming, or a pool marked as open to the public; not members-only clubs such as David Lloyd |
| Sports pitch | `leisure=pitch`, any sport, outside school grounds |
| Playground | `leisure=playground`, outside school grounds |
| Cinema | `amenity=cinema` |
| Theatre | `amenity=theatre`, corrected by hand to leave out lecture theatres, music-only and comedy-only venues |
| Music or comedy venue | `amenity=music_venue` or `concert_hall`, or a theatre tagged for stand-up comedy; other theatres, arts centres, events venues and nightclubs count only once checked by hand |
| Each faith | `amenity=place_of_worship` with that `religion` |

Two additions to the matcher are needed:

- **`notWithin`**: leaves out a place lying inside something with given tags, here a school's grounds. It must also add those tags to the download.
- **Unrecorded faith**: a place of worship with no `religion` tag goes to the build report once, not once per faith.

Some secondary schools' names don't show their level, as with primaries, so the unclear ones need checking against published lists. Pools, theatres, and music and comedy venues are few enough to check every one.

Music and comedy venues have no consistent label. In Cardiff, Utilita Arena is a music venue, Tramshed an arts centre, Clwb Ifor Bach a nightclub, The Globe an events venue, and the Glee Club and Saint David's Hall theatres. The existing `qualify` rule suits this: it counts clear cases and reports the rest for review. A venue mapped only as a pub needs a correction to be counted.

They are a separate type from theatre because someone who wants one may not want the other. The Entertainment group's switch still lets people count them together.

The checks cover the whole mapped area, including places beyond the boundary, because those count too.

### 6. Only default types are required

Today a build fails if any type has no places. That still applies to the default set, where it suggests a broken download. Other types can genuinely be absent, such as a synagogue in a small town, so they are reported and left out.

### 7. A new dataset format version

`combines` and `notWithin` appear in the rules recorded in each dataset, which older readers would reject. The dataset version therefore goes from 1 to 2.

The index currently shares that version number. They need separate numbers, with the index staying at 1, or the publish step would refuse to read the existing index. The earlier Cardiff file is kept unchanged. The website reads only the newest file, so it needs to support only version 2.

### 8. Save choices in the browser's local storage

Save the ticked types and each group's switch with a version number. Read them defensively: ignore unknown types, and use the default if the data is damaged or nothing valid is left. If storage is blocked, keep choices in memory.

Save only when someone changes something, and delete the entry on reset. People who never customise then follow any later change to the default.

Which faith someone ticks can be sensitive. It never leaves the device, but others who use the same browser could see it. The panel says choices are saved in this browser, next to the reset button.

### 9. The panel

Use a collapsible section in the existing side panel, closed by default, with a summary such as "Counting the 8 everyday types" or "Counting 5 types you chose". Inside, each group is a labelled set of checkboxes. The switch is a pair of radio buttons shown when at least two of the group's types are ticked. Standard controls give keyboard and screen reader support.

With every type counted separately there are 24, too many legend steps for a phone. Above 10 types, the legend shows a continuous scale with a few labelled values.

## Effect on later additions

- **Easier:** members-only gyms and pools, bars and takeaways become new types in configuration. "Broader" and "essentials" sets become ready-made choices.
- **Slightly harder:** every type enlarges the dataset, and each area needs more places checked by hand. More travel profiles multiply the size. If the download passes about 2 MB, split it so that extra types load only when chosen.
- **Slightly harder:** comparison over time must read both format versions, and can compare the new types only from their first build.

## Risks / Trade-offs

- [Pitch access is mostly unrecorded] → Leave out private and school pitches, and say that some may need booking.
- [Public pools are missing or mislabelled in OSM] → Check every one against council and operator lists, and record the result in `docs/validation.md`.
- [People compare scores based on different choices] → Always show whether the default is in use and how many types count.
- [Cinemas, performance venues and some faiths have very few places, so most spots miss them] → They are off by default, and spot details still show the time up to an hour.
- [One place may serve as two types, such as a café that is also a pub] → Accept that it counts for each when counted separately.
- [A larger download and more recolouring work on older phones] → Measure both, against the existing half-second limit for recolouring.

## Migration Plan

1. Archive `add-cardiff-walking-map`, so that the specs changed here exist. It still has two unfinished tasks.
2. Publish the new Cardiff dataset and the website together, because the current website can't read version 2.
3. To go back, restore the earlier website and `data/index.json`. The earlier dataset is still there.
