# Spec Delta

## MODIFIED Requirements

### Requirement: Failed builds do no harm
The system SHALL check a dataset before publishing it, and SHALL leave the current one in place if a download or check fails. Types in the default amenity set are required; any other type may have no places in an area.

#### Scenario: Incomplete download
- **WHEN** the map data service fails or returns no places for a required amenity type
- **THEN** the build stops with a clear message and the current dataset is unchanged

#### Scenario: Area without an optional type
- **WHEN** no place of a type outside the default set can be reached from an area
- **THEN** the build continues, reports the type as having no places, and leaves it out of the dataset
