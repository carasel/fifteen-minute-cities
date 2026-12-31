# Spec Delta

## MODIFIED Requirements

### Requirement: Spot details
The system SHALL show, for a selected spot, both scores and the travel time and name of the nearest place for each counted type. A group counted as one SHALL appear as a single entry naming its chosen types.

#### Scenario: Selecting a scored spot
- **WHEN** a person selects a spot on the map
- **THEN** they see both scores and each counted type marked as within or beyond the chosen time

#### Scenario: Selecting a spot that is not scored
- **WHEN** a person selects a spot with no score
- **THEN** they see an explanation instead of a zero score

#### Scenario: Group counted as one
- **WHEN** café and pub are chosen and counted as one
- **THEN** the details show one "café or pub" entry with the nearest of the two

### Requirement: Nearest places on the map
When a scored spot is selected, the system SHALL mark the nearest place of each counted type on the map with an icon for its type. A group counted as one SHALL have one marker.

#### Scenario: Selecting a spot
- **WHEN** a person selects a spot by map or search
- **THEN** its nearest places appear as icons and those for the previous spot disappear

#### Scenario: Place beyond the chosen time
- **WHEN** a nearest place is further than the chosen time
- **THEN** it is still marked, and is told apart by more than colour

#### Scenario: Two types at one building
- **WHEN** two nearest places share almost the same position
- **THEN** both can still be opened

#### Scenario: Changing what counts with a spot selected
- **WHEN** a person unticks a type while a spot is selected
- **THEN** that type's marker and any open label for it disappear

### Requirement: Areas can be compared fairly
The system SHALL use the same counted types, scoring and colour scale for every area, and SHALL keep the chosen types, time and score when the area changes.

#### Scenario: Same settings after switching
- **WHEN** a person has chosen 20 minutes and closeness, then switches area
- **THEN** the new area is shown by closeness, with the time still at 20 minutes

#### Scenario: Results built differently
- **WHEN** two areas' latest results used different amenity rules, travel profiles or coverage rules
- **THEN** the page says that they are not directly comparable

### Requirement: Cautions beside the results
The system SHALL show, without opening another page or dialog, where scores could mislead, in every area.

#### Scenario: Comparing areas
- **WHEN** a person views any area
- **THEN** a short caution about comparing areas is visible with the map controls, with a way to read all the cautions

#### Scenario: Parks
- **WHEN** a person views a scored spot's details and parks count
- **THEN** the park result says that only mapped parks count, not footpaths, beaches or open countryside

#### Scenario: Infrequent buses
- **WHEN** a person views a scored spot's details and any public transport counts
- **THEN** each public transport result says that how often services run is not considered

#### Scenario: Sports pitches
- **WHEN** a person views a scored spot's details and sports pitches count
- **THEN** the sports pitch result says that some may need booking or permission

## ADDED Requirements

### Requirement: Legend suits any number of types
The system SHALL keep the reach legend readable at widths of 320 pixels or more, however many types are counted.

#### Scenario: Many types on a phone
- **WHEN** a person counts every available type separately on a 320-pixel-wide screen
- **THEN** the legend fits without overlapping labels and still shows its lowest and highest values
