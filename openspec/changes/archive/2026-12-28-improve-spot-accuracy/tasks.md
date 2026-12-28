# Tasks

## 1. Street-level times

- [x] 1.1 Add a failing test with a cul-de-sac and unconnected footpaths in one square, and verify it reproduces the Justin Close mistake
- [x] 1.2 Calculate times, nearest places and street names about every 15 metres along each street, and verify tests keep two streets in one square separate
- [x] 1.3 Find the street for a spot, preferring named streets, and verify tests cover all the scenarios in the `travel-times` spec

## 2. Dataset

- [x] 2.1 Define format version 2 with a separate streets file, and verify tests read versions 1 and 2 and reject unknown versions and mismatched pairs
- [x] 2.2 Save both files safely, and verify a failure part-way leaves the current dataset in use
- [x] 2.3 Change squares to 25 metres and use named streets first within each, and verify the existing area tests still pass
- [x] 2.4 Find and fix the slow step in large builds, and verify Cardiff calculates in under 60 seconds

## 3. Map

- [x] 3.1 Load street times after the overview and use them for spot details, and verify details still work, and say so, while they are missing
- [x] 3.2 Name the street used in the details, and verify the text resource and method page describe the new approach

## 4. Cardiff

- [x] 4.1 Add Justin Close to the known-place checks at 25 minutes or less to a GP, and verify the build fails without the fix and passes with it
- [x] 4.2 Let known-place checks use the same spot lookup as the map, and verify Albany Road, Silver Birch Close and Whitchurch Hub still pass
- [x] 4.3 Rebuild Cardiff, and verify the overview is at most 1.5 MB compressed and recolours within half a second
- [x] 4.4 Add a correction leaving out the Spar at the motorway services (way/178017578), as it isn't meant to be reached on foot, and verify the build no longer lists it as unreachable
- [x] 4.5 Compare 20 random spots with an independent planner starting from the same street, and update `docs/validation.md` with the results and the Justin Close finding

## 5. Carried over from the first version

- [x] 5.1 Compare Cardiff's GPs and pharmacies by name with current official lists, add corrections for wrong or outdated places, and record the gaps in `docs/validation.md`. About 12 pharmacies were missing at first count, and four GPs on older lists aren't in OpenStreetMap
- [x] 5.2 Measure recolouring on a real or simulated mid-range phone, and verify it completes within half a second
