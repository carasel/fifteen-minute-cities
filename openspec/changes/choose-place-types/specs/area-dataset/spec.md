# Spec Delta

## MODIFIED Requirements

### Requirement: Failed builds do no harm
The system SHALL check a dataset before publishing it, and SHALL leave the current one in place if a download or check fails. Types in the default amenity set are required; any other type may have no places in an area.

#### Scenario: Incomplete download
- **WHEN** the map data service fails or returns no places for a required amenity type
- **THEN** the build stops with a clear message and the current dataset is unchanged

#### Scenario: Area without an optional type
- **WHEN** no place of a type outside the default set can be reached from an area
- **THEN** the build continues, reports the type as having no places, and records it as beyond 60 minutes everywhere

## ADDED Requirements

### Requirement: Extra types are stored apart
Each dataset SHALL keep results for types outside the default set separate from the default results, by group, so that each group can be loaded alone.

#### Scenario: Default results stay small
- **WHEN** a type outside the default set is added and an area is rebuilt
- **THEN** the results loaded on a first visit do not grow with the new type's times

#### Scenario: Files from different builds
- **WHEN** a group's results come from a different build than the default results
- **THEN** they are refused, not combined

### Requirement: Checked types are recorded
Each dataset SHALL record which types need their places checked by hand and have not been checked for its area.

#### Scenario: Adding an area
- **WHEN** a maintainer adds an area without saying which types have been checked
- **THEN** every type that needs checking is recorded as unchecked
