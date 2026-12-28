# Spec Delta

## ADDED Requirements

### Requirement: Addresses of places
The dataset SHALL include each nearest place's address where the source data records one, and SHALL leave it out otherwise.

#### Scenario: Partly recorded address
- **WHEN** the source data has a street and postcode but no house number
- **THEN** the dataset holds the street and postcode
