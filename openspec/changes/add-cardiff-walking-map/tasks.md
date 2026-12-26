# Tasks

## 1. Project setup

- [x] 1.1 Set up TypeScript, Vite, React, tests and linting in one package, and verify that type-check, lint, test and build commands all pass
- [x] 1.2 Create `core`, `builder`, `web`, `config` and `data`, with a lint rule for the import boundaries, and verify a forbidden import fails linting
- [x] 1.3 Add `.gitignore` for dependencies, build output and raw downloads, and verify none appear in `git status`

## 2. Configuration and dataset format

- [x] 2.1 Define and validate configuration for areas, amenity types, sets and profiles, and verify tests reject unknown types and multiple default sets, and accept category, brand and single-place rules
- [x] 2.2 Add Cardiff, the eight everyday types, the everyday set and the average walking profile, and verify they pass validation
- [x] 2.3 Define the versioned dataset schema, and verify tests accept a valid sample and reject missing fields and unsupported versions
- [x] 2.4 Document how to add an area, type or set, and verify by following it with a temporary example

## 3. Scoring

- [x] 3.1 Implement the reach score, and verify tests cover "6 of 8", the exact limit and beyond 60 minutes
- [x] 3.2 Implement the closeness score, and verify tests cover 5, 17, 18 and 30 minutes, beyond 60, and no change when the chosen time changes

## 4. Travel times

- [x] 4.1 Build a directed network from OSM streets using a profile, and verify tests exclude motorways and private paths
- [x] 4.2 Implement the nearest-place search from many places at once, and verify on small hand-made networks, including a one-way time difference, a river crossing and a 60-minute cutoff
- [x] 4.3 Implement area-shaped destinations, and verify a spot beside a large park is timed to its edge
- [x] 4.4 Generate cells and join them to streets, and verify tests omit cells with no street within 150 m
- [x] 4.5 Verify that `core` runs without Node-only features by running its tests in a browser-like build

## 5. Place matching

- [x] 5.1 Implement category, brand and single-place matching with private-place exclusion, and verify with a test for each everyday type, including Iceland and Home Bargains counting as groceries and an unlisted discount shop not counting
- [x] 5.2 Implement school classification and corrections, and verify tests cover English and Welsh names, correction priority and unclassified schools
- [x] 5.3 Research the unclear Cardiff schools and record each correction with its source, and verify the build report lists none unresolved

## 6. Building Cardiff

- [x] 6.1 Implement downloads with caching, retries and a margin covering a 60-minute walk, and verify tests handle failures and incomplete replies
- [x] 6.2 Implement the build command, checks, dated output and index, and verify a failed build leaves the current dataset unchanged and a second date keeps the first
- [x] 6.3 Build Cardiff, and verify the dataset passes checks, excludes open water, and report its size and build time
- [x] 6.4 Add a repeatable check of known places, starting with Albany Road being within 5 minutes of groceries and the middle of Silver Birch Close being at least 8 minutes from them, and verify the build fails if a check does
- [x] 6.5 Compare at least 10 varied routes with an independent route planner, and record the differences and any fixes in `docs/validation.md`
- [ ] 6.6 Compare Cardiff's GPs, pharmacies and public libraries with official lists, add corrections for wrong or outdated places, and record the gaps in `docs/validation.md`
  - Still to do: compare pharmacies and GPs by name with current official lists. About 12 pharmacies are missing (see `docs/validation.md`).
- [x] 6.7 For each of the eight types, change a category, a brand or name, and a single place in configuration only, and verify the matched places and the rules fingerprint change
- [x] 6.8 Document the build command, and verify it works as written from a clean checkout

## 7. Map

- [x] 7.1 Load the latest dataset and show the coloured overview, legend and attribution, and verify all of Cardiff appears with clear messages when the data or background map fails
- [x] 7.2 Add the time control and score switch, and verify the colours, legend and open details update together
- [x] 7.3 Add spot details with both scores, times, named places, the data date and correction links, and verify scored and unscored spots
- [x] 7.4 Put all interface text in an English resource, and verify a test language can replace it completely
- [x] 7.5 Add the plain-language method page, and verify it covers every point in the spec

## 8. Search

- [x] 8.1 Add postcode search, and verify tests cover untidy, unknown and out-of-area postcodes
- [x] 8.2 Add address search on submit, with a match list, rate limit and caching, and verify nothing is sent while typing
- [x] 8.3 Add the outside-service notice and failure messages, and verify the map still works when lookups fail

## 9. Whole-product checks

- [x] 9.1 Walk through every feature at phone, tablet and computer sizes, down to 320 pixels wide, and verify there is no sideways scrolling and the selected spot stays visible
- [x] 9.2 Verify search, time control and details by keyboard alone, and check the colour scale for common forms of colour blindness
- [ ] 9.3 Measure recolouring on a simulated mid-range phone, and verify it completes within half a second
  - Still to do: measure on a real or simulated phone. So far it is estimated from 50 ms on a laptop.
- [x] 9.4 Write a README explaining what the project is and how to run it, and verify the steps from a clean checkout
