# Spec Delta

## MODIFIED Requirements

### Requirement: Search only on request
The system SHALL send search text to a lookup service only when the person submits it, not while they type. Once the person moves to the search box, it SHALL say briefly beside it that outside services are used, and name them and what is sent on request.

#### Scenario: Search not used yet
- **WHEN** a person opens the map
- **THEN** the search takes up a single row

#### Scenario: Typing without submitting
- **WHEN** a person types an address but does not submit it
- **THEN** nothing is sent

#### Scenario: Finding out more
- **WHEN** a person opens the notice by touch, mouse or keyboard
- **THEN** they can read which services are used and what is sent

## ADDED Requirements

### Requirement: Search results match the selected spot
The system SHALL show a search result only while the spot it found is selected.

#### Scenario: Selecting on the map after a search
- **WHEN** a person searches for "Justin Close" and then selects a spot on Cyncoed Place on the map
- **THEN** the search text and address are cleared, and the details name Cyncoed Place

#### Scenario: Selecting on the map during a search
- **WHEN** a person selects a spot on the map before a search has finished
- **THEN** the spot they selected stays selected
