# Spec Delta

## ADDED Requirements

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
