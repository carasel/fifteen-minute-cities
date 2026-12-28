# Tasks

## 1. Quick fixes

- [x] 1.1 Give map names a white outline, and verify by screenshot that they read clearly over the lightest and darkest colours at three zoom levels
- [x] 1.2 Shrink the search to one row until it is used, then show a short notice with a "Details" button. Verify by test that the notice appears before anything can be sent, and that the full wording opens by keyboard and names both services
- [x] 1.3 Clear the search text, result and matches when a spot is selected on the map, and scroll its details to the top. Verify by test that no earlier address remains, that a slow search finishing after a click is ignored, and that a click sends nothing to a lookup service

## 2. Layout

- [x] 2.1 Move the key onto the map, and verify it stays visible while scrolling and clear of the credits at 320, 375, 768 and 1280 pixels wide
- [x] 2.2 Split the panel into "Map colours" and "This spot", and verify the controls don't move when a spot is selected on a computer, and that the details come first on a phone

## 3. Addresses

- [x] 3.1 Save each place's address where recorded, and verify tests cover full, partial and missing addresses, and datasets without the field
- [x] 3.2 Rebuild Cardiff, and verify the known-place checks pass and about 39% of places have a street

## 4. Places on the map

- [x] 4.1 Add an icon setting to amenity types with icons for the everyday eight, show them in the list, document the setting in `docs/changing-the-map.md`, and verify a type without one gets the plain dot
- [x] 4.2 Mark a selected spot's nearest places, and verify that changing or closing the spot updates them, places beyond the time are marked differently, and close neighbours can both be opened
- [x] 4.3 Add place labels opened from icons and the list, and verify by test the contents, the missing address, the OpenStreetMap link, and that opening one doesn't change the selected spot
- [x] 4.4 Put all new text in the English resource, and verify the test-language check still finds nothing untranslated

## 5. Whole-product checks

- [x] 5.1 Walk through selecting a spot and opening places by touch-sized screen, mouse and keyboard, and verify nothing scrolls sideways at 320 pixels and focus returns sensibly when a label closes
