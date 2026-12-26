# area-dataset Specification

## Purpose

Produces a dated, self-describing dataset for an area, which the map and future tools can use without knowing how it was calculated.

## Requirements

### Requirement: Areas are configuration
The system SHALL build a dataset for any configured area with one documented command, and SHALL include Cardiff as the first area.

#### Scenario: Building Cardiff
- **WHEN** a maintainer runs the documented build command for Cardiff
- **THEN** a dataset covering the council area is produced

#### Scenario: Building another area
- **WHEN** a maintainer adds an area's configuration and runs the build
- **THEN** a dataset is produced without code changes

### Requirement: Even coverage
The system SHALL divide an area into cells about 50 metres across, and SHALL mark cells away from any usable path as not scored.

#### Scenario: Open water
- **WHEN** a cell lies in water with no path nearby
- **THEN** it is marked as not scored, not given a score of zero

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
