# amenity-catalogue Specification

## Purpose

Defines which everyday places count towards a score and how they are grouped, so that types and sets can change without altering how scores or travel times work.

## Requirements

### Requirement: Configurable amenity types
The system SHALL define each amenity type as editable data containing an identifier, a display label and the rules for which mapped places count.

#### Scenario: Adding a type
- **WHEN** a maintainer adds a valid amenity type and rebuilds an area
- **THEN** the dataset includes travel times for that type without changes to calculation or scoring code

### Requirement: Changeable matching rules
For every amenity type, the system SHALL let a maintainer change what counts by category, by brand or name, and by individual place, through editable data alone.

#### Scenario: Adding a brand
- **WHEN** a maintainer adds a brand to the groceries rules and rebuilds an area
- **THEN** that brand's shops count as groceries, and other shops in the same category do not

#### Scenario: Same controls for every type
- **WHEN** a maintainer adds an amenity type or edits any existing one
- **THEN** category, brand or name, and individual place rules are all available for it

#### Scenario: Correcting one place
- **WHEN** a reviewed correction says a particular place does not belong to a type
- **THEN** that place no longer counts towards that type, whatever the general rules say

### Requirement: Groceries reflect everyday food shopping
The system SHALL count supermarkets, convenience stores, greengrocers, frozen food shops and listed general retailers that sell groceries as one groceries type.

#### Scenario: Shopping street without a large supermarket
- **WHEN** a street has a Tesco Express, a Sainsbury's Local and an Iceland but no large supermarket
- **THEN** spots on that street are within reach of groceries

#### Scenario: General discount shop
- **WHEN** a discount shop is not on the list of general retailers that sell groceries
- **THEN** it does not count as groceries

### Requirement: Places serve the general public
The system SHALL count a GP only where it offers general medical care, and a library only where the public can use it.

#### Scenario: Chiropody clinic labelled as a doctor
- **WHEN** the source data labels a chiropody clinic as a doctors' surgery and a rule or correction excludes it
- **THEN** it does not count as a GP

#### Scenario: University or hospital library
- **WHEN** a library is identified as serving only a university or hospital
- **THEN** it does not count as a library

### Requirement: Named amenity sets
The system SHALL define amenity sets as named lists of amenity types, with exactly one default set.

#### Scenario: Everyday set is the default
- **WHEN** a person opens the map without choosing a set
- **THEN** scores use the everyday set of groceries, primary school, GP, pharmacy, park, public transport stop, café/pub/restaurant, and library

#### Scenario: Set refers to an unknown type
- **WHEN** a set lists a type that is not defined
- **THEN** the build fails and names the set and the missing type

### Requirement: Private places are excluded
The system SHALL exclude places whose source data marks them as private or not open to the public.

#### Scenario: Private park
- **WHEN** a park is marked as private
- **THEN** it does not count as a reachable park

### Requirement: Primary schools are identified in any language
The system SHALL identify primary schools from explicit school-level data, recognised name patterns including Welsh ones, or a reviewed correction, with corrections taking priority.

#### Scenario: Welsh-medium primary without a revealing name
- **WHEN** a primary school's name does not show its level and a reviewed correction marks it as primary
- **THEN** it counts as a primary school

#### Scenario: School level cannot be determined
- **WHEN** no source shows a school's level
- **THEN** it is not counted and is listed in the build report for review

### Requirement: Corrections apply in every area
The system SHALL apply a reviewed correction of a place in every area whose results could use that place, and SHALL refuse corrections that contradict each other.

#### Scenario: Place near a shared boundary
- **WHEN** a correction written for one area excludes a library that people in a neighbouring area could reach
- **THEN** the neighbouring area's results exclude it too

#### Scenario: Contradicting corrections
- **WHEN** two corrections disagree about whether the same place counts as the same type
- **THEN** the build fails and names the place
