# place-search Specification

## Purpose

Lets people jump straight to a postcode or address they care about, while limiting what is shared with outside lookup services.

## Requirements

### Requirement: Postcode search
The system SHALL find full UK postcodes regardless of letter case or spacing, and SHALL show the details for the matching spot.

#### Scenario: Untidy postcode
- **WHEN** a person searches for "cf101ep"
- **THEN** the map moves to CF10 1EP and shows its details

### Requirement: Address search
The system SHALL find addresses and place names, and SHALL let the person choose when there are several matches.

#### Scenario: Several matches
- **WHEN** a search matches more than one place in the area
- **THEN** the person can choose from a list

### Requirement: Search only on request
The system SHALL send search text to a lookup service only when the person submits it, not while they type, and SHALL say that an outside service is used.

#### Scenario: Typing without submitting
- **WHEN** a person types an address but does not submit it
- **THEN** nothing is sent

### Requirement: Unsuccessful searches are explained
The system SHALL distinguish between no match, a match outside the mapped area, and a lookup service that is unavailable.

#### Scenario: Outside the area
- **WHEN** a person searches for a Swansea postcode on the Cardiff map
- **THEN** they are told it is outside the area currently covered

#### Scenario: Service unavailable
- **WHEN** a lookup service does not respond
- **THEN** the person is told search is unavailable and can still use the map
