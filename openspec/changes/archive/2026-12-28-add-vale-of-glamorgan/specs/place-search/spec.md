# Spec Delta

## MODIFIED Requirements

### Requirement: Unsuccessful searches are explained
The system SHALL distinguish between no match, a match outside the chosen area, and a lookup service that is unavailable.

#### Scenario: Outside the area
- **WHEN** a person searches for a Swansea postcode on the Cardiff map
- **THEN** they are told it is outside Cardiff, and which other areas they can choose

#### Scenario: Service unavailable
- **WHEN** a lookup service does not respond
- **THEN** the person is told search is unavailable and can still use the map
