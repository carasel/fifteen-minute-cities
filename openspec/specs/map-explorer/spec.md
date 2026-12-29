# map-explorer Specification

## Purpose

Lets members of the public see how well each part of a city is served, adjust what "nearby" means, and understand the reasons behind any result.

## Requirements

### Requirement: City overview
The system SHALL open on a map of the whole chosen area with each scored cell coloured by the selected score, together with a legend that stays visible while the rest of the page scrolls.

#### Scenario: First visit
- **WHEN** a person opens the map without choosing an area
- **THEN** they see all of the default area, Cardiff, coloured by reach score at 15 minutes using the everyday set

#### Scenario: Switching score
- **WHEN** a person selects the closeness score
- **THEN** the colours and legend change to show closeness

#### Scenario: Reading a long list of details
- **WHEN** a person scrolls through a spot's details on a phone or computer
- **THEN** the legend is still visible

### Requirement: Adjustable time
The system SHALL let people choose any whole number of minutes from 5 to 60, with 15 as the default.

#### Scenario: Changing the time
- **WHEN** a person changes the time to 20 minutes
- **THEN** the overview, legend and any open spot details update to 20 minutes

### Requirement: Spot details
The system SHALL show, for a selected spot, both scores and the travel time and name of the nearest place for each amenity type in the active set.

#### Scenario: Selecting a scored spot
- **WHEN** a person selects a spot on the map
- **THEN** they see both scores and each type marked as within or beyond the chosen time

#### Scenario: Selecting a spot that is not scored
- **WHEN** a person selects a spot with no score
- **THEN** they see an explanation instead of a zero score

### Requirement: Results can be questioned
The system SHALL show the source data's date and offer a link from each nearest place to its OpenStreetMap entry, with an explanation of how to correct or add places.

#### Scenario: Nearest shop has closed
- **WHEN** a person sees a place that no longer exists
- **THEN** they can open its label and follow the link to its OpenStreetMap entry

### Requirement: Method explained
The system SHALL explain in plain language what counts as each amenity, the walking pace, how both scores work, and known limits, including that hills are ignored.

#### Scenario: Checking the method
- **WHEN** a person opens the explanation
- **THEN** they can read these points without technical knowledge

### Requirement: Works across devices
The system SHALL offer every feature on phones, tablets and computers, by touch, mouse or keyboard, without sideways page scrolling at widths of 320 pixels or more.

#### Scenario: Using a phone
- **WHEN** a person selects a spot on a phone
- **THEN** the details are readable and the selected spot stays visible

#### Scenario: Using only a keyboard
- **WHEN** a person searches for a place and changes the time using a keyboard
- **THEN** they can read the same spot details as someone using a mouse

### Requirement: Colour is not the only signal
The system SHALL use a colour scale that people with common forms of colour blindness can distinguish, and SHALL provide every spot's scores as text.

#### Scenario: Reading a result without colour
- **WHEN** a person cannot distinguish the colours
- **THEN** selecting a spot gives its scores in text

### Requirement: Translatable text
The system SHALL keep all interface text, including amenity labels, in per-language resources.

#### Scenario: Adding a language
- **WHEN** a maintainer adds a complete set of translated text
- **THEN** the interface can be shown in that language without changes to its components

### Requirement: Clear failure messages
The system SHALL explain in plain language when the results or background map cannot be loaded.

#### Scenario: Background map unavailable
- **WHEN** the background map fails to load but the dataset loads
- **THEN** the coloured results and search remain usable

### Requirement: Latest version on opening
Each time it is opened, the map SHALL check for newer results and a newer version of itself, and SHALL still work if the check fails.

#### Scenario: Visiting soon after an update
- **WHEN** a person who has a saved copy opens the map after a new version is published
- **THEN** the page reloads once and shows the new version

#### Scenario: Check fails
- **WHEN** the check for a newer version fails or is slow
- **THEN** the map carries on with the version it has

### Requirement: Nearest places on the map
When a scored spot is selected, the system SHALL mark the nearest place of each amenity type on the map with an icon for its type.

#### Scenario: Selecting a spot
- **WHEN** a person selects a spot by map or search
- **THEN** its nearest places appear as icons and those for the previous spot disappear

#### Scenario: Place beyond the chosen time
- **WHEN** a nearest place is further than the chosen time
- **THEN** it is still marked, and is told apart by more than colour

#### Scenario: Two types at one building
- **WHEN** two nearest places share almost the same position
- **THEN** both can still be opened

### Requirement: Place labels
The system SHALL let people open a label for each marked place, giving its amenity type, name, address where known, travel time and a link to its OpenStreetMap entry.

#### Scenario: Opening from the list
- **WHEN** a person chooses a place's name in the spot details
- **THEN** the map shows both the spot and the place, with the place's label open

#### Scenario: Opening from the map
- **WHEN** a person selects a place's icon
- **THEN** its label opens and the selected spot does not change

#### Scenario: Address not recorded
- **WHEN** the source data has no address for the place
- **THEN** the label leaves the address out

#### Scenario: Keyboard
- **WHEN** a person uses only a keyboard
- **THEN** they can open and close a label and follow its link

### Requirement: Colouring controls are separate from spot details
The system SHALL present the controls that change the map's colours as a separate section from the details of the selected spot.

#### Scenario: Spot selected
- **WHEN** a person selects a spot
- **THEN** its details appear in their own section, and the colouring controls stay where they were

### Requirement: Readable street names
The system SHALL keep street and place names on the map legible over every colour in the scale.

#### Scenario: Name wider than its street
- **WHEN** a street's name is taller than the street is drawn, over the darkest colour
- **THEN** every letter is fully visible against its surroundings

### Requirement: The map agrees with the selected spot
While a spot is selected, the system SHALL colour the square around it by the spot's own result, and SHALL restore the square's usual colour when the spot is no longer selected.

#### Scenario: Spot near a boundary
- **WHEN** a person selects a spot whose own street has 7 types within reach, in a square where 8 is typical
- **THEN** the details say 7 and the square under the pin has the colour for 7

#### Scenario: Choosing another spot
- **WHEN** a person then selects a spot in another square
- **THEN** the first square returns to the colour for 8

### Requirement: Choosing an area
The system SHALL let people choose between all areas that have results, by touch, mouse or keyboard, and SHALL show which one is chosen.

#### Scenario: Switching area
- **WHEN** a person chooses the Vale of Glamorgan while viewing Cardiff
- **THEN** the map, page title and wording change to the Vale, and the selected spot and search are cleared

#### Scenario: Selecting a spot in another area
- **WHEN** a person viewing Cardiff selects a spot on the map in the Vale of Glamorgan
- **THEN** the Vale opens just as if they had chosen it, with no spot selected

#### Scenario: Selecting a spot in no area
- **WHEN** a person selects a spot that is in none of the areas
- **THEN** the area stays the same and they are told that the spot is outside it

#### Scenario: Area fails to load
- **WHEN** the newly chosen area's results cannot be loaded
- **THEN** the person is told, and can go back to the area they were viewing

#### Scenario: Reloading the page
- **WHEN** a person reloads the page or opens its address elsewhere
- **THEN** the same area is shown

#### Scenario: Unknown area in the address
- **WHEN** the page address names an area that has no results
- **THEN** the default area is shown

### Requirement: Areas can be compared fairly
The system SHALL use the same amenity set, scoring and colour scale for every area, and SHALL keep the chosen time and score when the area changes.

#### Scenario: Same settings after switching
- **WHEN** a person has chosen 20 minutes and closeness, then switches area
- **THEN** the new area is shown by closeness, with the time still at 20 minutes

#### Scenario: Results built differently
- **WHEN** two areas' latest results used different amenity rules, travel profiles or coverage rules
- **THEN** the page says that they are not directly comparable

### Requirement: Spots away from homes
The system SHALL explain that uncoloured places are away from homes or streets, and SHALL still give details for a selected spot that has a usable street or path nearby.

#### Scenario: Selecting a field path
- **WHEN** a person selects an uncoloured spot beside a public footpath
- **THEN** they see its times and scores, and why it is not coloured

### Requirement: Low scores stand out from unscored places
The system SHALL colour the lowest score so that it is clearly different from an uncoloured part of the map, including for people with common forms of colour blindness, and SHALL show in the legend what no colour means.

#### Scenario: A home with nothing in reach
- **WHEN** a person looks at an area with homes that score 0
- **THEN** those homes are visibly coloured, and the legend shows both the colour for 0 and what blank means

### Requirement: Cautions beside the results
The system SHALL show, without opening another page or dialog, where scores could mislead, in every area.

#### Scenario: Comparing areas
- **WHEN** a person views any area
- **THEN** a short caution about comparing areas is visible with the map controls, with a way to read all the cautions

#### Scenario: Parks
- **WHEN** a person views a scored spot's details
- **THEN** the park result says that only mapped parks count, not footpaths, beaches or open countryside

#### Scenario: Infrequent buses
- **WHEN** a person views a scored spot's details
- **THEN** the public transport result says that how often services run is not considered

### Requirement: Cautions explained in full
The system SHALL explain in plain language, where the method is explained, that only mapped parks count, that service frequency is ignored, that roads without pavements count as walkable, that missing places matter more where there are few, and that coloured area is not a measure of how many people live there.

#### Scenario: Reading the cautions
- **WHEN** a person opens the explanation in any area
- **THEN** all five cautions are there, each with what it means for the scores
