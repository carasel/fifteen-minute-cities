# travel-times Specification

## Purpose

Calculates how long it takes to reach the nearest place of each amenity type along real streets and paths, under a given travel profile.

## Requirements

### Requirement: Travel follows the street network
The system SHALL calculate travel times along streets and paths that the travel profile may use, not in straight lines.

#### Scenario: River without a nearby bridge
- **WHEN** a place is close in a straight line but across a river
- **THEN** the travel time reflects the route over the nearest usable bridge

#### Scenario: Street closed to walkers
- **WHEN** a street is marked as private or forbidden to people on foot
- **THEN** walking routes do not use it

### Requirement: Configurable travel profiles
The system SHALL define speed and usable streets in a named travel profile, and SHALL provide an average walking profile of 4.8 km/h.

#### Scenario: Average walking pace
- **WHEN** the walking route to a place is 1.2 km
- **THEN** the travel time is 15 minutes

### Requirement: Direction can matter
The system SHALL calculate travel from the starting spot to the amenity, and SHALL allow a street to take different times in each direction.

#### Scenario: Street is slower one way
- **WHEN** a street takes 4 minutes outbound and 2 minutes back
- **THEN** the result uses the 4-minute outbound time

### Requirement: Times are kept up to an hour
The system SHALL record the travel time to the nearest place of each type in whole minutes up to 60, and SHALL record anything further as beyond 60 minutes.

#### Scenario: Nothing within an hour
- **WHEN** no pharmacy can be reached within 60 minutes
- **THEN** the pharmacy result is "beyond 60 minutes", not a missing value or zero

### Requirement: Large places are reached at their edge
The system SHALL treat a place covering an area, such as a park, as reached at its nearest usable access point, not its centre.

#### Scenario: Living beside a large park
- **WHEN** a spot is one minute from a park entrance and 12 minutes from the park's centre
- **THEN** the travel time to the park is 1 minute

#### Scenario: Street behind a building
- **WHEN** a street passes behind a building but the way round to its nearest street is longer
- **THEN** the travel time is to its nearest street, not the one behind
