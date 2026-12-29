# area-dataset Specification

## Purpose

Produces a dated, self-describing dataset for an area, which the map and future tools can use without knowing how it was calculated.

## Requirements

### Requirement: Areas are configuration
The system SHALL build a dataset for any configured area with one documented command, and SHALL include Cardiff, the Vale of Glamorgan and Bristol. An area's configuration MAY trim its boundary to a box.

#### Scenario: Building Cardiff
- **WHEN** a maintainer runs the documented build command for Cardiff
- **THEN** a dataset covering the council area is produced

#### Scenario: Building another area
- **WHEN** a maintainer adds an area's configuration and runs the build
- **THEN** a dataset is produced without code changes

#### Scenario: Boundary that runs far out to sea
- **WHEN** an area's configuration gives a box
- **THEN** only the part of the area inside the box is downloaded, scored and outlined on the map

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

### Requirement: Places outside the boundary count
The system SHALL include streets and amenities outside the area's boundary that could be reached within 60 minutes from inside it.

#### Scenario: Nearest GP is over the boundary
- **WHEN** the nearest GP to a cell is outside the council area
- **THEN** the cell's GP travel time uses that GP

### Requirement: Datasets describe themselves
Each dataset SHALL record its format version, area, travel profile, amenity types, source date, build date, sources and required attribution.

#### Scenario: Unsupported format
- **WHEN** the map is given a dataset with a format version it does not support
- **THEN** it shows a clear error instead of incorrect scores

### Requirement: Amenity rules are traceable
Each dataset SHALL record the amenity rules and corrections it was built with, so that a changed definition can be told apart from a real change in the area.

#### Scenario: Groceries definition changes
- **WHEN** two datasets for an area were built with different groceries rules
- **THEN** the datasets show that their rules differ

### Requirement: Evidence for each result
For every cell and amenity type reached within 60 minutes, the dataset SHALL identify the nearest place, including its name where known, position and OpenStreetMap reference.

#### Scenario: Place has no name
- **WHEN** the nearest place has no recorded name
- **THEN** the dataset still identifies it by position and reference

### Requirement: Earlier results are kept
The system SHALL keep datasets built from different source dates side by side, and SHALL identify the latest one.

#### Scenario: Rebuilding later
- **WHEN** an area is rebuilt from newer source data
- **THEN** the earlier dataset remains and the map uses the newer one

### Requirement: Failed builds do no harm
The system SHALL check a dataset before publishing it, and SHALL leave the current one in place if a download or check fails.

#### Scenario: Incomplete download
- **WHEN** the map data service fails or returns no places for a required amenity type
- **THEN** the build stops with a clear message and the current dataset is unchanged

### Requirement: Street-level times
Each dataset SHALL include, along every usable street and path in the area, the travel time to the nearest place of each amenity type, which place that is, and the street's name where known.

#### Scenario: Two streets in one cell
- **WHEN** two unconnected streets pass through the same cell
- **THEN** the dataset holds separate times for each

### Requirement: Earlier formats stay readable
The map SHALL still show datasets saved before street-level times were added, using each cell's times for spots within it.

#### Scenario: Opening an earlier dataset
- **WHEN** the map loads a dataset without street-level times
- **THEN** the overview and spot details work, and the details say the times are typical for the square

### Requirement: Addresses of places
The dataset SHALL include each nearest place's address where the source data records one, and SHALL leave it out otherwise.

#### Scenario: Partly recorded address
- **WHEN** the source data has a street and postcode but no house number
- **THEN** the dataset holds the street and postcode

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
