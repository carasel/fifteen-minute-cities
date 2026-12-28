# Spec Delta

## MODIFIED Requirements

### Requirement: Areas are configuration
The system SHALL build a dataset for any configured area with one documented command, and SHALL include Cardiff and the Vale of Glamorgan.

#### Scenario: Building Cardiff
- **WHEN** a maintainer runs the documented build command for Cardiff
- **THEN** a dataset covering the council area is produced

#### Scenario: Building another area
- **WHEN** a maintainer adds an area's configuration and runs the build
- **THEN** a dataset is produced without code changes

### Requirement: Even coverage
The system SHALL divide an area into cells about 25 metres across, and SHALL mark cells away from any usable path, or away from any home, as not scored.

#### Scenario: Open water
- **WHEN** a cell lies in water with no path nearby
- **THEN** it is marked as not scored, not given a score of zero

#### Scenario: Footpath across fields
- **WHEN** a cell is on a footpath with no home or residential street nearby
- **THEN** it is marked as not scored

#### Scenario: Isolated farmhouse
- **WHEN** a cell contains a mapped farmhouse beside a lane
- **THEN** it is scored, however few places are in reach

#### Scenario: New estate without mapped houses
- **WHEN** a cell is on a residential street whose houses are not mapped yet
- **THEN** it is scored

## ADDED Requirements

### Requirement: What shows that people live nearby is configurable
The system SHALL define which mapped buildings and streets show that people live nearby, and how close they must be, as editable data that applies equally to every area.

#### Scenario: Changing the distance
- **WHEN** a maintainer changes the distance and rebuilds an area
- **THEN** the scored cells change without changes to code

### Requirement: Coverage is traceable
Each dataset SHALL record whether it scores only cells near homes and the rule used, and datasets without this record SHALL stay readable.

#### Scenario: Opening an earlier dataset
- **WHEN** the map loads a dataset built before this rule
- **THEN** it shows every scored cell and does not claim that they are near homes

### Requirement: Times away from homes are kept
Each dataset SHALL keep street-level times for every usable street and path in the area, including those away from homes.

#### Scenario: Remote footpath
- **WHEN** a footpath has no homes nearby
- **THEN** its cells are not scored but its street-level times are in the dataset
