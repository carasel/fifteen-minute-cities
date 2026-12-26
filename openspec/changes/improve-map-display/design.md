# Design

## Context

See proposal.md for the motivation. The dataset already gives each nearest place's position, so the map can mark places without new lookups. It has no addresses. OpenStreetMap records a street for 815 of Cardiff's 2,109 nearest places, about 39%.

## Goals / Non-Goals

**Goals:** see where places are without leaving the map, with fewer distractions.

**Non-Goals:** a general map of all amenities, or new lookup services.

## Decisions

### 1. Icons and list open the same label

The two suggestions, linking from the list and showing icons, become one feature. Only one label is open at a time. Choosing from the list fits the spot and place in view. Choosing an icon moves the map only if its label would be cut off.

### 2. Icons are drawn in the site and named in configuration

Use eight small, simple icons as SVG files, shown in the same style beside each type in the list, so the list explains the map. Each amenity type names its icon, with a plain dot for types without one. New types then need no code.

Icons use a pale background and dark outline so they stand out from every map colour. Places beyond the chosen time get a dashed outline.

*Alternative:* the background map's own icons. They don't cover all eight types and would tie us to one map supplier.

### 3. Icons are real buttons

Use MapLibre markers holding HTML buttons, so touch, keyboard and screen readers work. There are at most as many as there are types in the set. Markers that would overlap are nudged apart.

### 4. The key sits on the map

Put a compact key in a strip along the map's bottom edge. The map is always in view on computers, and stays at the top while scrolling on phones, so one place serves every size. A strip can't cover the map credits, as a floating box could.

The side panel then holds two sections: "Map colours" and "This spot". On computers only "This spot" scrolls, so the colouring controls stay put. On phones, "This spot" comes first when a spot is selected.

*Alternative:* pinning the key in the side panel. This uses height that the details need, most of all on small screens.

### 5. A small search that grows when used

Until it is used, the search is one row: a box reading "Postcode or address", and a button. Moving into the box adds "Search uses outside services" in small text, with a "Details" button that reveals the current wording. So people still see the notice before they can send anything. It stays until the search is cleared, as shrinking when focus leaves would move other controls just as someone clicks them. A hover tooltip would not work on touch screens.

### 6. A halo behind names

The background map draws names in dark grey, which vanishes where letters spill onto dark blue. When the style loads, give all names a white outline about 2 pixels wide. This leaves the colour scale unchanged.

*Alternative:* white names with a dark outline. They would be lost against the white streets.

### 7. Addresses come from OpenStreetMap only

Save house number or name, street, and postcode as an optional field on each place, joined for display. Older datasets simply have none, so the format version stays the same.

### 8. The spot decides what the search box shows

Selecting a spot on the map clears the search text, its result and any list of matches. A search still running is ignored when it finishes, so it can't move the spot back. The details then scroll to the top, where "Walking from" names the street.

The street name comes from our own street times, so a click sends nothing to an outside service.

*Alternative:* looking up the address of every click. It would be more exact, but would send people's locations to Nominatim without asking, and exceed its limits.

## Risks / Trade-offs

- [Most places have no address] → Leave it out, and show the name and position. People can add addresses through the OpenStreetMap link.
- [Far places force a wide zoom] → Only fit both in view when someone chooses a place from the list.
- [The key takes height from a small map] → Keep it to one or two short lines, and check at 320 pixels.

Later additions: none are made harder. Icons in configuration help the broader sets.
