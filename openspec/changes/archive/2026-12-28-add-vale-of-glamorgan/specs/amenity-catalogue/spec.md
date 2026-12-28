# Spec Delta

## ADDED Requirements

### Requirement: Corrections apply in every area
The system SHALL apply a reviewed correction of a place in every area whose results could use that place, and SHALL refuse corrections that contradict each other.

#### Scenario: Place near a shared boundary
- **WHEN** a correction written for one area excludes a library that people in a neighbouring area could reach
- **THEN** the neighbouring area's results exclude it too

#### Scenario: Contradicting corrections
- **WHEN** two corrections disagree about whether the same place counts as the same type
- **THEN** the build fails and names the place
