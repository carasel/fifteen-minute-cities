# Spec Delta

## ADDED Requirements

### Requirement: Groups of types
The system SHALL arrange amenity types into named groups defined as editable data, and SHALL let a maintainer decide which groups offer the choice of counting as one or separately.

#### Scenario: Type left out of the groups
- **WHEN** a type that people should be able to choose is not in exactly one group
- **THEN** the build fails and names the type

### Requirement: Combined types
The system SHALL support a combined type whose places are exactly those of its member types.

#### Scenario: Default results are unaffected
- **WHEN** bus stops and train or tram stations become separate types and an area is rebuilt from the same source data
- **THEN** the combined public transport type gives the same times as before the split

#### Scenario: Correcting a place in a combined type
- **WHEN** a reviewed correction removes a place from the only member type it belonged to
- **THEN** it no longer counts towards the combined type either

### Requirement: Large supermarkets
The system SHALL provide a type for supermarkets big enough for a full weekly shop, separate from groceries. A large supermarket SHALL count as both types.

#### Scenario: Small branch of a large chain
- **WHEN** the nearest food shop is a Tesco Express
- **THEN** it counts as groceries but not as a large supermarket

#### Scenario: Large supermarket nearby
- **WHEN** a person has ticked both types and one large supermarket is the nearest of each
- **THEN** both types are reached

#### Scenario: Large supermarket instead of groceries
- **WHEN** a person ticks large supermarket and unticks groceries
- **THEN** corner shops and small branches no longer affect their scores

### Requirement: Hospitals treat the general public
The system SHALL count a hospital only where it is publicly funded and the public attend for a range of general care.

#### Scenario: Not a general hospital
- **WHEN** the source data labels a private hospital, hospice, laboratory or single-specialty unit as a hospital, and a rule or correction identifies it as such
- **THEN** it does not count as a hospital

### Requirement: A&E departments
The system SHALL count an A&E only where a full emergency department is open to anyone at all hours, and SHALL time the walk to its public entrance where that is mapped.

#### Scenario: Hospital without an emergency department
- **WHEN** a hospital has no emergency department, or only a minor injuries unit
- **THEN** it does not count as an A&E

#### Scenario: Large hospital site
- **WHEN** a hospital's emergency entrance is mapped and is 10 minutes further than the edge of its grounds
- **THEN** the time to A&E is to the entrance, not the edge

### Requirement: Dentists
The system SHALL count any dental practice open to the public, and SHALL say that it does not know whether a practice takes publicly funded or new patients.

#### Scenario: Reading what counts
- **WHEN** a person reads what counts as a dentist
- **THEN** they are told that a practice may be private or not taking new patients

### Requirement: Post offices
The system SHALL count post offices with a public counter, including those inside other shops.

#### Scenario: Counter inside a shop
- **WHEN** a post office counter is recorded inside a convenience store
- **THEN** it counts as a post office

#### Scenario: Delivery office
- **WHEN** a place labelled as a post office only sorts or delivers mail, and a rule or correction identifies it as such
- **THEN** it does not count as a post office

### Requirement: Nurseries and childcare
The system SHALL count nurseries and other premises offering regular daytime care for children below school age, and SHALL say that many may be missing and that places may be full.

#### Scenario: Activity venue
- **WHEN** a place labelled as childcare is a play centre or offers only after-school clubs, and a rule or correction identifies it as such
- **THEN** it does not count as a nursery

#### Scenario: Primary school with a nursery class
- **WHEN** a primary school has a nursery class that is not recorded as a separate place
- **THEN** it counts as a primary school only

### Requirement: Secondary schools are identified in any language
The system SHALL identify state secondary schools from explicit school-level data, recognised name patterns including Welsh ones, or a reviewed correction, with corrections taking priority.

#### Scenario: All-through school
- **WHEN** a state school teaches both primary and secondary pupils
- **THEN** it counts as both a primary and a secondary school

#### Scenario: Secondary level cannot be determined
- **WHEN** no source shows whether a school teaches secondary pupils
- **THEN** it is not counted as a secondary school and is listed in the build report for review

### Requirement: Public swimming pools
The system SHALL count a swimming pool only where the public can swim without a membership, including pools inside leisure centres.

#### Scenario: Council leisure centre with a pool
- **WHEN** a leisure centre is recorded as offering swimming and is open to the public
- **THEN** it counts as a swimming pool

#### Scenario: Members-only club
- **WHEN** a pool can only be used by members of a club
- **THEN** it does not count as a swimming pool

### Requirement: Pitches and playgrounds open to the public
The system SHALL count sports pitches of any sport and playgrounds, except those marked as private or lying within the grounds of a school.

#### Scenario: School pitch
- **WHEN** a pitch with no access information lies inside a school's grounds
- **THEN** it does not count as a sports pitch

#### Scenario: Pitch in a park
- **WHEN** a pitch with no access information lies in a park
- **THEN** it counts as a sports pitch

### Requirement: Theatres stage performances for the public
The system SHALL count a theatre only where the public can regularly see plays, musicals, opera or dance.

#### Scenario: Lecture theatre
- **WHEN** the source data labels a lecture theatre as a theatre and a rule or correction excludes it
- **THEN** it does not count as a theatre

### Requirement: Music and comedy venues
The system SHALL provide a type, separate from theatre, for venues mainly used for regular live music or comedy that the public can attend.

#### Scenario: Comedy club labelled as a theatre
- **WHEN** the source data labels a comedy club that stages no theatre as a theatre, and a rule or correction identifies it as a comedy club
- **THEN** it counts as a music or comedy venue and not as a theatre

#### Scenario: Venue that does both
- **WHEN** a venue regularly stages both musicals and concerts
- **THEN** it counts as both a theatre and a music or comedy venue

#### Scenario: Occasional live music
- **WHEN** a pub, nightclub or stadium only sometimes hosts live music or comedy
- **THEN** it does not count as a music or comedy venue

#### Scenario: Use cannot be determined
- **WHEN** no source shows whether an arts centre or events venue regularly hosts live music or comedy
- **THEN** it is not counted and is listed in the build report for review

### Requirement: Places of worship by faith
The system SHALL provide a separate type for each configured faith, and SHALL count a place of worship only where its faith is recorded or a reviewed correction supplies it.

#### Scenario: Looking for a mosque
- **WHEN** only mosque is chosen
- **THEN** churches and other places of worship do not count

#### Scenario: Faith not recorded
- **WHEN** a place of worship has no recorded faith and no correction
- **THEN** it does not count and is listed in the build report for review

## MODIFIED Requirements

### Requirement: Changeable matching rules
For every amenity type except combined types, the system SHALL let a maintainer change what counts by category, by brand or name, and by individual place, through editable data alone. A combined type SHALL follow its members' rules and have none of its own.

#### Scenario: Adding a brand
- **WHEN** a maintainer adds a brand to the groceries rules and rebuilds an area
- **THEN** that brand's shops count as groceries, and other shops in the same category do not

#### Scenario: Same controls for every type
- **WHEN** a maintainer adds an amenity type or edits any existing one that is not a combined type
- **THEN** category, brand or name, and individual place rules are all available for it

#### Scenario: Correcting one place
- **WHEN** a reviewed correction says a particular place does not belong to a type
- **THEN** that place no longer counts towards that type, whatever the general rules say
