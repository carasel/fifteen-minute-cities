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

### Requirement: A spot uses its nearest street
The system SHALL take a selected spot's travel times from the nearest usable street to it, and SHALL NOT mix in times from other streets nearby.

#### Scenario: Footpaths behind a cul-de-sac
- **WHEN** a person selects a spot on a street that has unconnected footpaths behind it
- **THEN** the times and places shown are those reached from the street, not from the footpaths

#### Scenario: Parallel streets
- **WHEN** a person selects spots on two parallel streets 30 metres apart with different ways out
- **THEN** each spot shows its own street's times

### Requirement: Named streets are preferred
When a named street and an unnamed path are at a similar distance from a spot, the system SHALL use the named street.

#### Scenario: House between a street and a path
- **WHEN** a postcode's position is 15 metres from a named street and 10 metres from an unnamed footpath
- **THEN** the times are those from the named street

#### Scenario: Spot on a path away from streets
- **WHEN** a person selects a spot on a path with no named street close by
- **THEN** the times are those from the path

### Requirement: The street used is shown
The system SHALL say which street a spot's times are for, or that they are for an unnamed path.

#### Scenario: Checking the street
- **WHEN** a person selects a spot
- **THEN** the details name the street used, so they can tell if it is not the one they meant
