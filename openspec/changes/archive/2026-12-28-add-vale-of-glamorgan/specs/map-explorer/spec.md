# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Choosing an area
The system SHALL let people choose between all areas that have results, by touch, mouse or keyboard, and SHALL show which one is chosen.

#### Scenario: Switching area
- **WHEN** a person chooses the Vale of Glamorgan while viewing Cardiff
- **THEN** the map, page title and wording change to the Vale, and the selected spot and search are cleared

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
