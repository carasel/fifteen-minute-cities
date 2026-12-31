# Design

## Context

See proposal.md for motivation. What shapes the approach:

- The browser already downloads minutes and the nearest place for every type, and calculates scores itself. The active set only picks which columns to read (`prepareCity` in `web/src/data.ts`).
- Each area has two files: an overview of 25 m squares, which colours the map, and times along every street, loaded afterwards and used for a selected spot. Both hold a column for each type.
- "Bus stop or station" and "Café, pub or restaurant" are each stored as one type, so their parts can't be told apart.
- A square's time is the middle one of the times from its street points.
- Compressed, one type in Cardiff takes about 59 KB in the overview and 100 KB in the street file. Bristol is similar and the Vale of Glamorgan about a third smaller.
- None of the 34 swimming pools mapped in Cardiff is clearly public: 32 are marked private and 2 say nothing. Public pools appear as leisure centres that list swimming.
- 506 of Cardiff's 550 pitches have no access information.

Places to check by hand, from OpenStreetMap (OSM) on 30 and 31 December 2026, inside each boundary only:

| | Cardiff | Bristol | Vale of Glamorgan |
|---|---|---|---|
| Schools of all levels, of which only unclear ones need checking | 148 | 182 | 65 |
| Theatres, arts centres, nightclubs and other possible venues | 37 | 81 | 9 |
| Possible public pools | 5 | 5 | 2 |
| Places of worship with no recorded faith | 3 | 1 | 3 |

Across all three areas there are also 183 supermarkets, 48 of them without a mapped outline, and 25 places labelled as hospitals. Nurseries and childcare number 38 in Cardiff, 85 in Bristol and 13 in the Vale of Glamorgan.

## Goals / Non-Goals

**Goals:**
- Default scores come from the same calculation as today.
- Adding a type or group later stays a configuration change plus interface text.

**Non-Goals:**
- Recalculating travel times in the browser.
- A general system of user preferences. Only the choice of types is saved.

## Decisions

### 1. Work out custom scores in the browser

Changing the choice picks different columns and recolours the map, as changing the time does now. The only requests are for ready-made files on the same static host.

*Alternative:* a database holding results or preferences. It would add cost and personal data, and nothing here needs it.

### 2. Store single types and the combined ones

The results hold a column for each single type, and for each switchable group a combined column covering all its members.

| What is chosen | Column used |
|---|---|
| A single type, or a group counted separately | That type's own |
| A whole group counted as one | The combined column |
| Part of a group counted as one | The smallest of the chosen members' times, worked out in the browser |

The combined column is needed because the smallest of several middle times is not always the middle of the smallest times. If two-fifths of a square's streets are near a bus stop, another two-fifths near a station and the rest near neither, the true combined time is shorter than either column shows. Without it, default scores would shift.

For part of a group, a square's time can therefore be slightly too long, never too short. We accept that, and the build work measures how often it happens. A selected spot isn't affected, because it uses a single street point.

*Alternatives:* storing every possible combination would be exact, but the six faiths alone have 63. Storing only single types would be smaller but would change the default scores.

### 3. A combined type is defined by its members

A combined type lists its members and has no matching rules of its own:

```json
{"id": "eating-out", "label": "Café, pub or restaurant", "icon": "cup", "combines": ["cafe", "pub", "restaurant"]}
```

Its places are its members' places, each counted once. Validation rejects a combined type that has its own rules, contains another combined type, or is named in a correction. Corrections go on the members.

`transit-stop` and `eating-out` keep their identifiers, so the everyday set doesn't change. `transit-stop` combines `bus-stop` and `rail-station`, which includes tram stops so that the default is unchanged.

### 4. Groups are configuration

A new file, `config/amenity-groups.json`, lists groups in display order:

```json
{"id": "eating-and-drinking", "label": "Eating and drinking", "types": ["cafe", "pub", "restaurant"], "combined": "eating-out"}
```

A group with `combined` gets the switch. Validation checks that every single type is in exactly one group, that `combined` has exactly the group's types as members, and that a set doesn't list a combined type alongside its own members.

The default choice comes from the default set. A combined type in the set means its whole group is ticked and counted as one. A group with nothing in the set starts unticked and set to count as one.

### 5. Rules for the new types

These use the existing three layers: categories, names, then corrections.

| Type | Counts |
|---|---|
| Bus stop | bus stop |
| Train station or tram stop | railway station, halt or tram stop |
| Café, pub, restaurant | the matching `amenity` value |
| Large supermarket | `shop=supermarket` belonging to a chain listed in configuration (Aldi, Asda, Lidl, Morrisons, Sainsbury's, Tesco, Waitrose), leaving out names such as Express, Local and Little; other large shops by correction |
| Hospital | `amenity=hospital`, corrected by hand to leave out private hospitals, hospices, laboratories and single-specialty units |
| A&E | a mapped emergency entrance (`emergency=emergency_ward_entrance`), or a hospital added by correction where the entrance isn't mapped |
| Dentist | `amenity=dentist` or `healthcare=dentist` |
| Post office | `amenity=post_office`, leaving out sorting and delivery offices |
| Nursery or childcare | `amenity=kindergarten` or `childcare`, corrected by hand to leave out play centres and after-school clubs |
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

**Large supermarkets.** OSM labels a small Co-op and a Tesco Extra the same way. Mapped outlines show a clear difference: of 58 listed-chain branches with an outline, 56 are between 1,200 and 11,500 square metres, while only 7 other shops are over 1,000. We use the chain, not the outline, because a quarter of supermarkets have no outline, and chain rules need no new code. Outlines help the checking instead: look at any listed branch under 1,000 square metres or without an outline, and any other shop over 1,000.

Groceries still counts every food shop, so the default is unchanged. Someone who ticks both types counts a large supermarket twice, which is their choice to make.

**Hospitals and A&E.** The `emergency` label is unreliable. In Bristol it is on a maternity hospital, and in Cardiff it is missing from the University Hospital of Wales, whose emergency entrance is mapped separately. There are few enough to check every one. The description says that these are walking times, and to call 999 in an emergency.

**Nurseries.** Many are probably missing from OSM, so checking what is mapped isn't enough. Compare the number and names with the official registers: Care Inspectorate Wales for Cardiff and the Vale, and Ofsted for Bristol. Record how many are missing, as for pharmacies. School nursery classes are rarely mapped, so they aren't counted.

Dentists and post offices are well mapped and clearly labelled, so they don't need checking one by one.

Music and comedy venues have no consistent label. In Cardiff, Utilita Arena is a music venue, Tramshed an arts centre, Clwb Ifor Bach a nightclub, The Globe an events venue, and the Glee Club and Saint David's Hall theatres. The existing `qualify` rule suits this: it counts clear cases and reports the rest for review. A venue mapped only as a pub needs a correction to be counted.

They are a separate type from theatre because someone who wants one may not want the other. The Entertainment group's switch still lets people count them together.

The checks cover the whole mapped area, including places beyond the boundary, because those count too.

### 6. Only default types are required

Today a build fails if any type has no places. That still applies to the default set, where it suggests a broken download. Other types can genuinely be absent, such as a synagogue near a small town. They are reported and recorded as beyond 60 minutes everywhere.

They stay in the results, and still count if chosen, so that scores in different areas are always out of the same total.

### 7. One file per type, stored once

Today each build saves two whole files per area, even when almost nothing has changed. Comparing the five rebuilds saved between 28 and 30 December 2026, two changed no times at all and three changed one type each. The squares and streets were identical every time.

So results are split into parts, each named after a fingerprint of its contents:

```
cardiff/walk-average/
  2026-12-31.json                     date, sources, rules, boundary, and which parts to use
  parts/squares.3fa1c2.json           which squares are scored
  parts/streets.b07d44.json           street names and points
  parts/library.91e0aa.json           library: places, and times for squares
  parts/library.streets.5c2f18.json   library: times along streets
```

The builder works out each part's name and saves it only if that file isn't already there. Two builds with the same library results therefore share the same library files. Parts are written first, then the dated file, then the index, so nothing ever points to a missing file.

For names to match, equal results must give equal files. Each type therefore lists its own places, in order of OSM reference, and parts contain no dates or build numbers.

The map loads the default types' parts at first and others when a choice needs them. The parts for squares come before those for streets, so the map recolours without waiting. A whole group counted as one needs only the combined type's parts.

This has two more benefits:
- Parts can't be mixed up between builds, because the dated file names exactly which ones it uses. `buildId` is no longer needed.
- A part never changes once saved, so a returning visitor's saved copy can be used without asking the server. `keepOnly` in `web/src/saved.ts` must keep the parts named by each area's latest dataset.

*Alternatives:*
- **Skip saving when nothing at all has changed.** Simpler, but it saves everything again when one type changes, as happened in three of the five rebuilds.
- **Store differences between builds.** This would save more when a few streets change, but the browser or builder would have to rebuild results from a chain of files. It isn't worth it unless storage becomes a real problem.
- **Keep the default eight together.** Fewer requests on a first visit (about 5 instead of 20), but one changed type would save all eight again.

**Limit of this approach.** If a street or scored square is added or removed, positions shift, so every type's file for that area may be saved again. That didn't happen in these rebuilds, which were only days apart, but will over months.

**Format.** The dataset version goes from 2 to 3. Versions 1 and 2 stay readable, and show default scores only. The index keeps its own version, 1. Existing files are left as they are.

### 8. Save choices in the browser's local storage

Save the ticked types and each group's switch with a version number. Read them defensively: ignore unknown types, and use the default if the data is damaged or nothing valid is left. If storage is blocked, keep choices in memory.

Save only when someone changes something, and delete the entry on reset. People who never customise then follow any later change to the default.

### 9. The panel

Use a collapsible section among the colouring controls, closed by default, with a summary such as "Counting the 8 everyday types" or "Counting 5 types you chose". Inside, each group is a labelled set of checkboxes. The switch is a pair of radio buttons shown when at least two of the group's types are ticked. Standard controls give keyboard and screen reader support.

With every type counted separately there are 30, too many legend steps for a phone. Above 10 types, the legend shows a continuous scale with a few labelled values.

A group counted as one appears once in the details and once on the map. If all its types are ticked it uses the combined type's icon; otherwise it uses the icon of the member that is nearest.

### 10. Say which types have been checked

A type in configuration can say `needsChecking`, and each area lists the types `checked` there. A dataset records the difference, and the panel marks those types. A new area is therefore marked as unchecked until someone says otherwise.

Whether an area has been checked is not part of the rules fingerprint, because it doesn't change what counts. Corrections are, and they apply in every area, so all areas are rebuilt together after a round of checking. Otherwise the page would say they can't be compared. Areas whose results don't change take almost no extra space.

## Effect on later additions

- **Easier:** members-only gyms and pools, bars and takeaways become new types in configuration, and cost nothing to people who don't choose them. "Broader" and "essentials" sets become ready-made choices.
- **Harder:** every new area needs more places checked by hand.
- **Harder:** more travel profiles multiply the number and size of files kept in the repository.
- **Slightly harder:** comparison over time must read all three format versions, and can compare the new types only from their first build.
- **Hills:** `account-for-hills` adds optional fields to the same dataset and rebuilds Cardiff. The two don't conflict in principle, but whichever is built second must be rebased on the first and rebuild every area. Hills would change most times, so nearly every part would be saved again once.

## Risks / Trade-offs

- [Pitch access is mostly unrecorded] → Leave out private and school pitches, and say beside the result that some may need booking.
- [Public pools are missing or mislabelled in OSM] → Check every one against council and operator lists, and record the result in `docs/validation.md`.
- [Missing nurseries make areas look worse served than they are] → Compare with the official registers, record the gap, and say so in the description.
- [Checking three areas takes a long time] → Publish with unchecked types marked, and check Cardiff first.
- [People compare scores based on different choices] → Always show whether the default is in use and how many types count.
- [Cinemas, performance venues and some faiths have very few places, so most spots miss them] → They are off by default, and spot details still show the time up to an hour.
- [One place may serve as two types, such as a café that is also a pub] → Accept that it counts for each when counted separately.
- [Stored results grow, and GitHub Pages limits a site to 1 GB] → Three areas now take about 19 MB for every build. The first build with all types is likely to take about 60 MB, and later ones only what has changed. If that isn't enough, leave earlier datasets out of the published site and keep them in the repository.
- [A first visit makes about 20 small requests instead of 3] → Measure it on a slow connection, and combine the default types' files if it is noticeably slower.
- [More data and recolouring work on older phones] → Measure both, against the existing half-second limit for recolouring.

## Migration Plan

1. Build Cardiff, Bristol and the Vale of Glamorgan with the same configuration, so that they stay comparable.
2. Publish the datasets and the website together, because the current website can't read version 3.
3. To go back, restore the earlier website and `data/index.json`. The earlier datasets are still there.
