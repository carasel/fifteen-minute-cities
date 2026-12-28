# Spec Delta

## ADDED Requirements

### Requirement: Hill data is traceable
The system SHALL record in each dataset whether times allow for hills, whether they are for the journey there or an average of both directions, and the source, date and credit of any height data used.

#### Scenario: Dataset that allows for hills
- **WHEN** a dataset is built with a profile that has hill settings
- **THEN** it names the height source and its date, and includes the credit its licence requires

#### Scenario: Dataset from before hills were counted
- **WHEN** a dataset has no information about hills
- **THEN** it still loads, and is described as not allowing for them

### Requirement: Height source is configuration
The system SHALL take the source of heights from the area's configuration, so that another area can use a different source.

#### Scenario: Area without a height source
- **WHEN** an area has no height source and the profile has hill settings
- **THEN** the build stops with a message that names the missing setting, and publishes nothing

### Requirement: Missing heights stop a build
The system SHALL NOT publish a dataset when heights are missing for more than 1% of the street network.

#### Scenario: Incomplete height data
- **WHEN** heights are missing for a tenth of the streets
- **THEN** the build fails with a clear message and earlier results are unchanged
