# Spec Delta

## MODIFIED Requirements

### Requirement: Direction can matter
The system SHALL allow a street to take different times in each direction, and SHALL let a travel profile choose whether results use the journey to the amenity or the average of the journeys there and back along the same route.

#### Scenario: Street is slower one way
- **WHEN** a street takes 4 minutes outbound and 2 minutes back, and the profile uses the journey to the amenity
- **THEN** the result uses the 4-minute outbound time

#### Scenario: Average of both directions
- **WHEN** a street takes 4 minutes outbound and 2 minutes back, and the profile uses the average
- **THEN** the result uses 3 minutes

## ADDED Requirements

### Requirement: Times allow for hills
The system SHALL adjust travel times for the slope of each street when the travel profile includes hill settings, and SHALL keep the profile's stated speed for level ground.

#### Scenario: Level street
- **WHEN** a walking route of 1.2 km is level and the profile's speed is 4.8 km/h
- **THEN** the travel time is 15 minutes

#### Scenario: Steep street
- **WHEN** two routes have the same length and one of them climbs steeply
- **THEN** the steep route takes longer, whether the profile uses the journey there or the average

#### Scenario: Profile without hill settings
- **WHEN** a travel profile has no hill settings
- **THEN** its times depend only on distance and speed

#### Scenario: Going round is quicker
- **WHEN** a slightly longer level route takes less time than a steep direct one
- **THEN** the travel time is for the level route

### Requirement: Bridges and tunnels are not treated as hills
The system SHALL take the slope of a bridge or tunnel from its two ends, not from the ground beneath or above it.

#### Scenario: Bridge over a river
- **WHEN** a level bridge crosses a river valley 10 metres deep
- **THEN** crossing it takes the same time as a level street of that length
