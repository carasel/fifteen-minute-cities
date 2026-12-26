# Tasks

## 1. Quick fixes

- [ ] 1.1 Give map names a white outline, and verify by screenshot that they read clearly over the lightest and darkest colours at three zoom levels
- [ ] 1.2 Shorten the search notice with a "Details" button, and verify by test that the full wording opens by keyboard and names both services

## 2. Layout

- [ ] 2.1 Move the key onto the map, and verify it stays visible while scrolling and clear of the credits at 320, 375, 768 and 1280 pixels wide
- [ ] 2.2 Split the panel into "Map colours" and "This spot", and verify the controls don't move when a spot is selected on a computer, and that the details come first on a phone

## 3. Addresses

- [ ] 3.1 Save each place's address where recorded, and verify tests cover full, partial and missing addresses, and datasets without the field
- [ ] 3.2 Rebuild Cardiff, and verify the known-place checks pass and about 39% of places have a street

## 4. Places on the map

- [ ] 4.1 Add an icon setting to amenity types with icons for the everyday eight, show them in the list, document the setting in `docs/changing-the-map.md`, and verify a type without one gets the plain dot
- [ ] 4.2 Mark a selected spot's nearest places, and verify that changing or closing the spot updates them, places beyond the time are marked differently, and close neighbours can both be opened
- [ ] 4.3 Add place labels opened from icons and the list, and verify by test the contents, the missing address, the OpenStreetMap link, and that opening one doesn't change the selected spot
- [ ] 4.4 Put all new text in the English resource, and verify the test-language check still finds nothing untranslated

## 5. Whole-product checks

- [ ] 5.1 Walk through selecting a spot and opening places by touch-sized screen, mouse and keyboard, and verify nothing scrolls sideways at 320 pixels and focus returns sensibly when a label closes
