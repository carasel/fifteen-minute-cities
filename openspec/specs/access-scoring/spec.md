# access-scoring Specification

## Purpose

Turns travel times into two understandable scores, one tied to a chosen time and one that rewards being closer, without fixing either to 15 minutes.

## Requirements

### Requirement: Reach score
The system SHALL calculate a reach score as the number of amenity types in the active set whose nearest place is within the chosen time, out of the number of types in that set.

#### Scenario: Six of eight
- **WHEN** six of the everyday set's eight types are within the chosen 15 minutes
- **THEN** the reach score is "6 of 8"

#### Scenario: Exactly on the limit
- **WHEN** a place is 15 minutes away and the chosen time is 15 minutes
- **THEN** its type counts as reached

### Requirement: Closeness score
The system SHALL calculate a closeness score from 0 to 100 as the equally weighted average across the active set, where each type earns 100 at 5 minutes or less, falling evenly to 0 at 30 minutes or more.

#### Scenario: Halfway
- **WHEN** every type in the set is 17 or 18 minutes away, half of them each
- **THEN** the closeness score is 50

#### Scenario: Beyond an hour
- **WHEN** a type is beyond 60 minutes
- **THEN** it contributes 0

### Requirement: Closeness ignores the chosen time
The system SHALL keep the closeness score unchanged when the chosen time changes.

#### Scenario: Moving from 15 to 30 minutes
- **WHEN** a person changes the time from 15 to 30 minutes
- **THEN** the reach score may change and the closeness score does not

### Requirement: Scores need no rebuild
The system SHALL calculate scores from stored travel times when the map is viewed.

#### Scenario: Choosing an unusual time
- **WHEN** a person chooses 23 minutes
- **THEN** scores for 23 minutes appear without a new dataset
