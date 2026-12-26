# Spec Delta

## MODIFIED Requirements

### Requirement: Even coverage
The system SHALL divide an area into cells about 25 metres across, and SHALL mark cells away from any usable path as not scored.

#### Scenario: Open water
- **WHEN** a cell lies in water with no path nearby
- **THEN** it is marked as not scored, not given a score of zero

## ADDED Requirements

### Requirement: Street-level times
Each dataset SHALL include, along every usable street and path in the area, the travel time to the nearest place of each amenity type, which place that is, and the street's name where known.

#### Scenario: Two streets in one cell
- **WHEN** two unconnected streets pass through the same cell
- **THEN** the dataset holds separate times for each

### Requirement: Earlier formats stay readable
The map SHALL still show datasets saved before street-level times were added, using each cell's times for spots within it.

#### Scenario: Opening an earlier dataset
- **WHEN** the map loads a dataset without street-level times
- **THEN** the overview and spot details work, and the details say the times are typical for the square
