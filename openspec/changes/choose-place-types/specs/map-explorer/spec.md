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

## ADDED Requirements

### Requirement: Legend suits any number of types
The system SHALL keep the reach legend readable at widths of 320 pixels or more, however many types are counted.

#### Scenario: Many types on a phone
- **WHEN** a person counts every available type separately on a 320-pixel-wide screen
- **THEN** the legend fits without overlapping labels and still shows its lowest and highest values
