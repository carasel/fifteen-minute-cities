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

### Requirement: Unsuccessful searches are explained
The system SHALL distinguish between no match, a match outside the chosen area, and a lookup service that is unavailable.

#### Scenario: Outside the area
- **WHEN** a person searches for a Swansea postcode on the Cardiff map
- **THEN** they are told it is outside Cardiff, and which other areas they can choose

#### Scenario: Service unavailable
- **WHEN** a lookup service does not respond
- **THEN** the person is told search is unavailable and can still use the map

### Requirement: Search results match the selected spot
The system SHALL show a search result only while the spot it found is selected.

#### Scenario: Selecting on the map after a search
- **WHEN** a person searches for "Justin Close" and then selects a spot on Cyncoed Place on the map
- **THEN** the search text and address are cleared, and the details name Cyncoed Place

#### Scenario: Selecting on the map during a search
- **WHEN** a person selects a spot on the map before a search has finished
- **THEN** the spot they selected stays selected
