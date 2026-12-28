# Spec Delta

## MODIFIED Requirements

### Requirement: City overview
The system SHALL open on a map of the whole area with each scored cell coloured by the selected score, together with a legend that stays visible while the rest of the page scrolls.

#### Scenario: First visit
- **WHEN** a person opens the map
- **THEN** they see all of Cardiff coloured by reach score at 15 minutes using the everyday set

#### Scenario: Switching score
- **WHEN** a person selects the closeness score
- **THEN** the colours and legend change to show closeness

#### Scenario: Reading a long list of details
- **WHEN** a person scrolls through a spot's details on a phone or computer
- **THEN** the legend is still visible

### Requirement: Results can be questioned
The system SHALL show the source data's date and offer a link from each nearest place to its OpenStreetMap entry, with an explanation of how to correct or add places.

#### Scenario: Nearest shop has closed
- **WHEN** a person sees a place that no longer exists
- **THEN** they can open its label and follow the link to its OpenStreetMap entry

## ADDED Requirements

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
