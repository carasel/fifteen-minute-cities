# Spec Delta

## MODIFIED Requirements

### Requirement: Reach score
The system SHALL calculate a reach score as the number of counted types whose nearest place is within the chosen time, out of the number of counted types. The counted types are those a person has chosen, with a group counted as one making a single type.

#### Scenario: Six of eight
- **WHEN** six of the everyday set's eight types are within the chosen 15 minutes
- **THEN** the reach score is "6 of 8"

#### Scenario: Exactly on the limit
- **WHEN** a place is 15 minutes away and the chosen time is 15 minutes
- **THEN** its type counts as reached

#### Scenario: Fewer types chosen
- **WHEN** a person has chosen five types and four are within the chosen time
- **THEN** the reach score is "4 of 5"

### Requirement: Closeness score
The system SHALL calculate a closeness score from 0 to 100 as the equally weighted average across the counted types, where each type earns 100 at 5 minutes or less, falling evenly to 0 at 30 minutes or more. A group counted as one uses the time to the nearest of its chosen types.

#### Scenario: Halfway
- **WHEN** every counted type is 17 or 18 minutes away, half of them each
- **THEN** the closeness score is 50

#### Scenario: Beyond an hour
- **WHEN** a type is beyond 60 minutes
- **THEN** it contributes 0

#### Scenario: Group counted as one
- **WHEN** café and pub are the only types chosen, are counted as one, and are 5 and 30 minutes away
- **THEN** the closeness score is 100
