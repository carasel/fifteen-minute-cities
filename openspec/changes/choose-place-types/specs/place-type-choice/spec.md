# Spec Delta

## Purpose

Lets each person decide which types of place matter to them and see scores based on those, while keeping a shared default for everyone who doesn't choose.

## ADDED Requirements

### Requirement: Choosing what counts
The system SHALL let people choose any combination of the types of place available in the area's dataset, and SHALL base both scores on that choice.

#### Scenario: Mixing and matching
- **WHEN** a person starts from the default, ticks swimming pool and unticks primary school
- **THEN** both scores include swimming pools, leave out primary schools, and the reach score is still out of 8

#### Scenario: Only one kind of transport
- **WHEN** a person unticks bus stop and leaves train station ticked
- **THEN** a spot near a bus stop but beyond the chosen time from a station does not count as reaching transport

#### Scenario: Results update in place
- **WHEN** a person changes what counts
- **THEN** the map, legend and any open spot details update without reloading the page

#### Scenario: Results from before types could be chosen
- **WHEN** an area's latest results hold only the original eight types
- **THEN** the default scores are shown and the panel says that choosing is not available for that area

### Requirement: Choices carry over between areas
The system SHALL keep a person's choice when they switch area, and SHALL count a chosen type with no place within reach as not reached, not leave it out.

#### Scenario: Switching area
- **WHEN** a person has chosen five types and switches to another area
- **THEN** the same five types count there

#### Scenario: Area without a chosen type
- **WHEN** a chosen type has no place that can be reached from the area shown
- **THEN** it still counts towards the total, is not reached, and the panel says there are none within an hour's walk

### Requirement: Extra types load when needed
The system SHALL load results for types outside the default set only when a person's choice needs them, and SHALL keep showing the previous scores, marked as updating, until they arrive.

#### Scenario: Visiting without choosing
- **WHEN** a person uses the map with the default types
- **THEN** no results for other types are downloaded

#### Scenario: Extra results fail to load
- **WHEN** results for a newly ticked type cannot be loaded
- **THEN** the person is told, the last scores that worked stay on the map with the types they are based on, and they can try again

#### Scenario: Remembered choice fails to load
- **WHEN** a returning person's extra types cannot be loaded
- **THEN** default scores are shown and labelled as the default, and the remembered choice is kept for next time

### Requirement: Unchecked types are marked
The system SHALL mark a type in the panel when its places need checking by hand and have not been checked in the area shown.

#### Scenario: Type not checked in this area
- **WHEN** a person views an area whose theatres have not been checked
- **THEN** theatre can still be chosen, with a note that some places may be missing or wrongly included

### Requirement: Default choice
The system SHALL start from the default amenity set, and SHALL let people return to it in one action.

#### Scenario: First visit
- **WHEN** a person opens the map for the first time
- **THEN** the default set's types are ticked, all others are not, and the scores match those of the default set

#### Scenario: Returning to the default
- **WHEN** a person who has changed their choices selects reset
- **THEN** the default types and counting switches are restored

### Requirement: Counting grouped types
For groups that allow it, the system SHALL offer one switch that counts the group's ticked types either as one type, reached when any of them is, or separately.

#### Scenario: Count as one
- **WHEN** café, pub and restaurant are ticked and counted as one
- **THEN** together they add 1 to the total, and are reached if any of the three is within the chosen time

#### Scenario: Count separately
- **WHEN** café, pub and restaurant are ticked and counted separately
- **THEN** they add 3 to the total, and each is reached or not on its own

#### Scenario: Part of a group
- **WHEN** only café and pub are ticked
- **THEN** they add 1 to the total if counted as one, or 2 if counted separately, and restaurants are ignored

#### Scenario: One type ticked
- **WHEN** only one type in a group is ticked
- **THEN** it adds 1 to the total whichever way the switch is set

### Requirement: At least one type
The system SHALL keep at least one type ticked, and SHALL explain why when someone tries to untick the last one.

#### Scenario: Unticking the last type
- **WHEN** a person tries to untick the only ticked type
- **THEN** it stays ticked and they see that at least one type is needed

### Requirement: Choices are remembered privately
The system SHALL remember a person's choices on their own device only and SHALL say so beside the choices. It SHALL NOT send which types are chosen, and any request for extra results SHALL identify no more than the group they belong to.

#### Scenario: Coming back
- **WHEN** a person returns later in the same browser
- **THEN** their earlier choices are still in place

#### Scenario: Choosing a faith
- **WHEN** a person ticks mosque
- **THEN** the page requests the same files as it would for any other place of worship

#### Scenario: Forgetting choices
- **WHEN** a person selects reset
- **THEN** the remembered choices are deleted from their device

#### Scenario: Browser does not allow saving
- **WHEN** the browser blocks saved data
- **THEN** choices still work until the page is closed

#### Scenario: A remembered type no longer exists
- **WHEN** remembered choices include a type the current dataset does not have
- **THEN** that type is ignored and the rest are kept, or the default is used if none remain

### Requirement: Custom scores are recognisable
The system SHALL show whether scores use the default types or a person's own choice, without needing the list of types to be open.

#### Scenario: Returning with custom choices
- **WHEN** a person returns and their remembered choices differ from the default
- **THEN** they can see that the scores use their own choice and how many types count
