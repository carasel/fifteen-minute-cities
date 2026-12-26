# Spec Delta

## ADDED Requirements

### Requirement: Hills explained
The system SHALL state, where the method is explained, whether the times shown allow for hills and whether they are an average of walking there and back, and SHALL credit the height source.

#### Scenario: Times that allow for hills
- **WHEN** a person reads the method for a dataset that allows for hills
- **THEN** it says so, says that times are an average of both directions, and credits the height source

#### Scenario: Times that ignore hills
- **WHEN** a person reads the method for a dataset that does not allow for hills
- **THEN** it says that hills are not counted
