# Tasks

## 1. Configuration

- [ ] 1.1 Support combined types, and verify tests reject one with its own rules, a nested one, one with an unknown member, and a correction that names one
- [ ] 1.2 Add groups, and verify tests reject a type in no group or two groups, a `combined` type whose members differ from the group's, and a set listing a combined type alongside its members
- [ ] 1.3 Split public transport and café/pub/restaurant into single types with combined types over them, and verify tests show the everyday set is unchanged and matches the same places as before
- [ ] 1.4 Update `docs/changing-the-map.md` for groups and combined types, and verify by following it with a temporary example

## 2. Calculation and dataset

- [ ] 2.1 Calculate combined types from their members' places, counting each place once, and verify with a test cell whose streets are split between two members that the combined time is shorter than either
- [ ] 2.2 Raise the dataset format to version 2 with its own number, separate from the index, and verify tests show that publishing keeps an existing index and its version 1 entries
- [ ] 2.3 Require only the default set's types, and verify tests show a missing default type stops the build, while a missing optional type is reported and left out
- [ ] 2.4 Rebuild with the old and new configuration from the same download, and verify the eight default columns have identical times

## 3. New types

- [ ] 3.1 Add the `notWithin` rule and its download, and verify tests leave out a pitch in school grounds and keep one in a park
- [ ] 3.2 Add playground, sports pitch and cinema, and verify a matching test for each, including one marked private
- [ ] 3.3 Add the six faiths, reporting places with no recorded faith once, and verify with tests; then correct those reported for Cardiff, with sources
- [ ] 3.4 Add secondary school, and verify tests cover English and Welsh names, an all-through school and an unclear one
- [ ] 3.5 Research Cardiff's unclear secondary schools and record each correction with its source, and verify the build report lists none unresolved
- [ ] 3.6 Add public swimming pool, check every candidate and known public pool against council and operator lists, and verify that members-only clubs are left out and the comparison is recorded in `docs/validation.md`
- [ ] 3.7 Add theatre, check every candidate, and verify that lecture theatres and music-only or comedy-only venues are left out by corrections with sources
- [ ] 3.8 Add music or comedy venue, and verify tests cover a comedy club labelled as a theatre, a venue counting as both types, and an unclear events venue
- [ ] 3.9 Check every candidate music or comedy venue, including ones mapped as pubs or nightclubs, and verify the build report lists none unresolved and each correction has a source

## 4. Build Cardiff

- [ ] 4.1 Add known-place checks for at least a train station, a secondary school and a public pool, and verify the build fails if one is wrong
- [ ] 4.2 Build and publish the new Cardiff dataset, and verify it passes its checks and the earlier dataset file is unchanged
- [ ] 4.3 Measure build time, download size, and how often and by how much "part of a group counted as one" differs from an exact calculation for café and pub, and record them in `docs/validation.md`

## 5. Choice and scoring

- [ ] 5.1 Turn a choice into the list of counted types and their times and places, and verify tests cover every scenario under "Counting grouped types"
- [ ] 5.2 Base both scores on the counted types, and verify tests cover "4 of 5", a group counted as one, and default scores matching the default set
- [ ] 5.3 Save, restore and delete choices, and verify tests cover a return visit, reset, blocked storage, damaged data, an unknown type, and nothing being saved before a change

## 6. Interface

- [ ] 6.1 Build the "What matters to you" panel with groups, switches, reset, the privacy note and the at-least-one rule, and verify with tests using only the keyboard
- [ ] 6.2 Show in the closed panel whether the default or a custom choice is in use and how many types count, and verify with a test for a returning visitor
- [ ] 6.3 Update the map, spot details and score hints to follow the choice, and verify tests cover a "café or pub" entry and an open spot updating at once
- [ ] 6.4 Adapt the legend to any number of types, and verify with 1, 8 and 24 types at 320 pixels wide
- [ ] 6.5 Add text for every new type, group and limit, including that pitches may need booking, and verify a test finds no type or group without a name and no type without a description

## 7. Whole-product checks

- [ ] 7.1 Walk through choosing, switching, resetting and returning at phone, tablet and computer sizes, and verify there is no sideways scrolling down to 320 pixels
- [ ] 7.2 Verify in the browser's network log that changing choices sends no requests containing them
- [ ] 7.3 Measure loading and recolouring with all types chosen on a simulated mid-range phone, and verify recolouring completes within half a second
- [ ] 7.4 Update the README's description of the scores and types, and verify `npm run check` passes

## Workflow follow-up

- Archive `add-cardiff-walking-map` before archiving this change, so that the specs it modifies exist.
