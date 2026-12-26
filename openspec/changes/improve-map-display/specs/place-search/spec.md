# Spec Delta

## MODIFIED Requirements

### Requirement: Search only on request
The system SHALL send search text to a lookup service only when the person submits it, not while they type. It SHALL say briefly beside the search box that outside services are used, and name them and what is sent on request.

#### Scenario: Typing without submitting
- **WHEN** a person types an address but does not submit it
- **THEN** nothing is sent

#### Scenario: Finding out more
- **WHEN** a person opens the notice by touch, mouse or keyboard
- **THEN** they can read which services are used and what is sent
