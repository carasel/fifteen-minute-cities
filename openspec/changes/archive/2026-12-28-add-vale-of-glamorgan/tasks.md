# Tasks

## 1. Score only near homes

- [x] 1.1 Confirm that pull request 6 is merged and `improve-map-display` is archived, then bring this branch up to date; verify `openspec validate --all --strict` and `npm run check` pass before any code changes
- [x] 1.2 Add `config/homes.json` with its validation, and include it in the rules fingerprint; verify tests accept the file, reject mistakes with clear messages, and show the fingerprint changing with the distance
- [x] 1.3 Download homes with the existing caching and retries, and score only squares near a home or residential street; verify tests cover open water, a field path, an isolated farmhouse, a new estate without mapped houses and a building with another use, and check 20 random rural squares against aerial or street-level images
- [x] 1.4 Record the coverage rule in the dataset; verify earlier datasets still load, and that street times for a path away from homes are kept
- [x] 1.5 Describe the homes rule in `docs/changing-the-map.md`; verify by changing the distance using only those instructions

## 2. Share corrections between areas

- [x] 2.1 Apply every area's corrections in every build, refuse contradictions, and limit out-of-date warnings to the area's own file; verify with tests for each case
- [x] 2.2 Add an optional rules fingerprint to the index, the same for areas built with the same rules; verify an index without it still loads
- [x] 2.3 Update the corrections section of `docs/changing-the-map.md`; verify it matches the behaviour tested in 2.1

## 3. Build and check the Vale of Glamorgan

- [x] 3.1 Add the area (relation 103776) and resolve the schools still unclear, 15 in the trial, each with a source; verify a trial build that isn't published reports none
- [x] 3.2 Compare GPs, pharmacies, primary schools and public libraries by name with the official lists in design decision 7, and add corrections; verify counts, gaps and part-time branch surgeries are recorded in `docs/validation.md`
- [x] 3.3 Add at least five known-place checks, covering a town centre, an edge of town, a village with a shop, a village without one and an isolated home; verify the expected times come from another source, the owner has seen them, and the build fails if one is wrong
- [x] 3.4 Compare 20 random walks, at least 10 of them in villages or countryside, with an independent planner; verify the results and any fixes are recorded in `docs/validation.md`
- [x] 3.5 Add the misleading-score cautions to `docs/validation.md` with their evidence, including three real examples from the Vale: a village with countryside but no park, a stop with few buses, and a route along a lane without a pavement; verify each example against a named source
- [x] 3.6 Build both areas on the same day; verify all checks pass, each overview is at most 1.5 MB compressed, each calculates in under 60 seconds, Cardiff's earlier dataset remains, and the change in Cardiff's scored squares is recorded

## 4. Show both areas

- [x] 4.1 List the areas from the index and add the choice to the page and its address; verify tests cover switching, reloading, the back button, an unknown area, a failed load and keyboard use
- [x] 4.2 Keep the time and score, and clear the spot and search, when the area changes; verify by test, including a slow load or search that finishes after another switch
- [x] 4.3 Replace wording that assumes a city or a single area, including the search message, and add area names for use in sentences; verify the test-language check passes and no text says "city" or "the only area"
- [x] 4.4 Add the cautions in all three places from design decision 4, and ask the owner to approve the wording; verify by test that they appear in both areas, and that the short one is visible without opening anything
- [x] 4.5 Explain uncoloured spots in the legend and details, and show details for a path away from homes; verify tests cover this, and an earlier dataset without a coverage record
- [x] 4.6 Show a note when areas were built with different rules; verify tests cover matching, different and unknown fingerprints
- [x] 4.7 Update `README.md` and the "Add an area" steps; verify by following them with a temporary area

## 5. Whole-product checks

- [x] 5.1 Walk through both areas at 320, 375, 768 and 1280 pixels wide, by touch-sized screen, mouse and keyboard; verify there is no sideways scrolling, the area choice and short caution are easy to find, and the map stays in view
- [x] 5.2 Measure recolouring the Vale on a simulated mid-range phone; verify it completes within half a second
- [x] 5.3 Run `npm run check` and view the built site; verify both areas load with no errors

## Workflow follow-up

- Archive this change once the owner has reviewed both areas on the site.
