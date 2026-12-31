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

### Requirement: Each type can be loaded alone
Each dataset SHALL keep the results for each amenity type separate, so that the map can load only the types it needs.

#### Scenario: Default results stay small
- **WHEN** a type outside the default set is added and an area is rebuilt
- **THEN** the results loaded on a first visit do not grow with the new type's times

### Requirement: Unchanged results are stored once
When an area is rebuilt, the system SHALL store again only the results that differ from those already stored, and SHALL keep every earlier dataset complete and readable.

#### Scenario: One type changes
- **WHEN** an area is rebuilt and only its primary school results differ
- **THEN** new results are stored for primary schools, and the new dataset reuses the stored results for every other type

#### Scenario: Nothing changes
- **WHEN** an area is rebuilt from newer source data and no times or places differ
- **THEN** the new dataset has the newer source date and reuses all the stored results

#### Scenario: Opening an earlier dataset
- **WHEN** an earlier dataset is read after later rebuilds
- **THEN** it gives the same times and places as when it was built

### Requirement: Checked types are recorded
Each dataset SHALL record which types need their places checked by hand and have not been checked for its area.

#### Scenario: Adding an area
- **WHEN** a maintainer adds an area without saying which types have been checked
- **THEN** every type that needs checking is recorded as unchecked
