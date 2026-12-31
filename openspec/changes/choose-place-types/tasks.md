# Tasks

## 1. Configuration

- [ ] 1.1 Support combined types, and verify tests reject one with its own rules, a nested one, one with an unknown member, and a correction that names one
- [ ] 1.2 Add groups, and verify tests reject a type in no group or two groups, a `combined` type whose members differ from the group's, and a set listing a combined type alongside its members
- [ ] 1.3 Split public transport and café/pub/restaurant into single types with combined types over them, and verify tests show the everyday set is unchanged and matches the same places as before
- [ ] 1.4 Add `needsChecking` to types and `checked` to areas, and verify tests show an area that says nothing has every such type unchecked, and that the rules fingerprint does not change
- [ ] 1.5 Update `docs/changing-the-map.md` for groups, combined types and checking, and verify by following it with a temporary example

## 2. Calculation and dataset

- [ ] 2.1 Calculate combined types from their members' places, counting each place once, and verify with a test square where two-fifths of the street points are near one member and two-fifths near another that the combined time is shorter than either
- [ ] 2.2 Define format version 3 with separate parts for squares, streets and each type, and verify tests read back what was saved, and still read versions 1 and 2
- [ ] 2.3 Publish parts named by their contents, saving only new ones, and verify tests show that a rebuild with one changed type saves only that type's parts, one with no changes saves none, earlier datasets still read the same, and the index is written last
- [ ] 2.4 Require only the default set's types, and verify tests show a missing default type stops the build, while a missing optional type is reported and recorded as beyond 60 minutes everywhere
- [ ] 2.5 Build Cardiff with the old and new configuration from the same download, and verify the eight default columns are identical in both the overview and street files

## 3. New types

- [ ] 3.1 Add the `notWithin` rule and its download, and verify tests leave out a pitch in school grounds and keep one in a park
- [ ] 3.2 Add playground, sports pitch and cinema, and verify a matching test for each, including one marked private
- [ ] 3.3 Add the six faiths, and verify tests report a place with no recorded faith once
- [ ] 3.4 Add secondary school, and verify tests cover English and Welsh names, an all-through school and an unclear one
- [ ] 3.5 Add public swimming pool, and verify tests cover a leisure centre with a pool, a private pool and a members-only club
- [ ] 3.6 Add theatre and music or comedy venue, and verify tests cover a comedy club labelled as a theatre, a venue counting as both, and an unclear events venue
- [ ] 3.7 Add large supermarket, and verify tests cover a large branch, a Tesco Express, an unlisted chain and one added by correction, and that groceries matches the same places as before
- [ ] 3.8 Add hospital and A&E, and verify tests cover a private hospital left out by correction, a hospital without an emergency department, and a time measured to the emergency entrance
- [ ] 3.9 Add dentist, post office, and nursery or childcare, and verify tests cover a delivery office, a post office inside a shop and an after-school club
- [ ] 3.10 Add an icon for every new type and combined type, and verify a test finds none missing

## 4. Check Cardiff by hand

Each correction records its source. Places just outside the boundary count too, so include them.

- [ ] 4.1 Check unclear secondary schools and places of worship with no recorded faith, and verify the build report lists none unresolved
- [ ] 4.2 Check every possible public pool, and known public pools that may be missing, against council and operator lists; verify the comparison is in `docs/validation.md`
- [ ] 4.3 Check every possible theatre and music or comedy venue, including ones mapped as pubs or nightclubs, and verify the build report lists none unresolved
- [ ] 4.4 Check large supermarkets of unexpected size or without an outline, and other shops over 1,000 square metres; verify each decision that differs from the rules has a correction
- [ ] 4.5 Check every hospital and A&E against the local NHS's published list, and verify the comparison is in `docs/validation.md`
- [ ] 4.6 Check every nursery and childcare place, compare them with the official register for the area, and verify the number missing is in `docs/validation.md`
- [ ] 4.7 Add known-place checks for at least a train station, a large supermarket, an A&E, a secondary school and a public pool, verify the build fails if one is wrong, and mark these types as checked for Cardiff

## 5. Choice and scoring

- [ ] 5.1 Turn a choice into the list of counted types with their times and places, and verify tests cover every scenario under "Counting grouped types" and an area without a chosen type
- [ ] 5.2 Base both scores on the counted types, and verify tests cover "4 of 5", a group counted as one, and default scores matching the default set
- [ ] 5.3 Load a type's parts when a choice needs them, squares first, and verify tests cover no extra requests for the default, a failed load, a retry, and saved copies being kept and reused on the next visit
- [ ] 5.4 Save, restore and delete choices, and verify tests cover a return visit, reset, switching area, blocked storage, damaged data, an unknown type, and nothing being saved before a change

## 6. Interface

- [ ] 6.1 Build the "What matters to you" panel with groups, switches, reset and the at-least-one rule, and verify with tests using only the keyboard
- [ ] 6.2 Show in the closed panel whether the default or a custom choice is in use and how many types count, and verify with tests for a returning visitor and a remembered choice that fails to load
- [ ] 6.3 Show in the panel when results are updating, when a type is unchecked or absent in this area, and when an area's results are too old for choosing; verify each with a test
- [ ] 6.4 Update the map colours, markers, labels, spot details and cautions to follow the choice, and verify tests cover a "café or pub" entry with one marker, and unticking a type whose label is open
- [ ] 6.5 Adapt the legend to any number of types, and verify with 1, 8 and 30 types at 320 pixels wide
- [ ] 6.6 Add text for every new type, group, note and limit, and verify a test finds no type or group without a name and no type without a description

## 7. Publish all areas

- [ ] 7.1 Build and publish Cardiff, Bristol and the Vale of Glamorgan together, and verify they pass their checks, count as comparable, and leave earlier dataset files unchanged
- [ ] 7.2 Measure build time, first-visit download and loading time on a slow connection compared with now, each type's download, the total size of stored results, and how often and by how much a square's "café or pub" time differs from an exact calculation; verify they are recorded in `docs/validation.md` and a first visit has grown by less than 5%

## 8. Whole-product checks

- [ ] 8.1 Walk through choosing, switching, resetting, changing area and returning at phone, tablet and computer sizes, and verify there is no sideways scrolling down to 320 pixels
- [ ] 8.2 Measure recolouring with all types chosen in every area with the processor slowed 4 times, and verify each change completes within half a second
- [ ] 8.3 Update the README's description of the scores, types and `data/` folder, and verify `npm run check` passes

## 9. Check Bristol and the Vale of Glamorgan by hand

These can follow the first release, because unchecked types are marked.

- [ ] 9.1 Repeat the checks in group 4 for the Vale of Glamorgan, and verify the build report lists none unresolved and the types are marked as checked
- [ ] 9.2 Repeat the checks in group 4 for Bristol, and verify the same
- [ ] 9.3 Rebuild and publish all three areas together, and verify they count as comparable and nothing is marked unchecked
