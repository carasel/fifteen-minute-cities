# map-explorer Specification

## Purpose

Lets members of the public see how well each part of a city is served, adjust what "nearby" means, and understand the reasons behind any result.

## Requirements

### Requirement: City overview
The system SHALL open on a map of the whole area with each scored cell coloured by the selected score, together with a legend.

#### Scenario: First visit
- **WHEN** a person opens the map
- **THEN** they see all of Cardiff coloured by reach score at 15 minutes using the everyday set

#### Scenario: Switching score
- **WHEN** a person selects the closeness score
- **THEN** the colours and legend change to show closeness

### Requirement: Adjustable time
The system SHALL let people choose any whole number of minutes from 5 to 60, with 15 as the default.

#### Scenario: Changing the time
- **WHEN** a person changes the time to 20 minutes
- **THEN** the overview, legend and any open spot details update to 20 minutes

### Requirement: Spot details
The system SHALL show, for a selected spot, both scores and the travel time and name of the nearest place for each amenity type in the active set.

#### Scenario: Selecting a scored spot
- **WHEN** a person selects a spot on the map
- **THEN** they see both scores and each type marked as within or beyond the chosen time

#### Scenario: Selecting a spot that is not scored
- **WHEN** a person selects a spot with no score
- **THEN** they see an explanation instead of a zero score

### Requirement: Results can be questioned
The system SHALL show the source data's date and link each named place to its OpenStreetMap entry, with an explanation of how to correct or add places.

#### Scenario: Nearest shop has closed
- **WHEN** a person sees a place that no longer exists
- **THEN** they can open its OpenStreetMap entry from the details

### Requirement: Method explained
The system SHALL explain in plain language what counts as each amenity, the walking pace, how both scores work, and known limits, including that hills are ignored.

#### Scenario: Checking the method
- **WHEN** a person opens the explanation
- **THEN** they can read these points without technical knowledge

### Requirement: Works across devices
The system SHALL offer every feature on phones, tablets and computers, by touch, mouse or keyboard, without sideways page scrolling at widths of 320 pixels or more.

#### Scenario: Using a phone
- **WHEN** a person selects a spot on a phone
- **THEN** the details are readable and the selected spot stays visible

#### Scenario: Using only a keyboard
- **WHEN** a person searches for a place and changes the time using a keyboard
- **THEN** they can read the same spot details as someone using a mouse

### Requirement: Colour is not the only signal
The system SHALL use a colour scale that people with common forms of colour blindness can distinguish, and SHALL provide every spot's scores as text.

#### Scenario: Reading a result without colour
- **WHEN** a person cannot distinguish the colours
- **THEN** selecting a spot gives its scores in text

### Requirement: Translatable text
The system SHALL keep all interface text, including amenity labels, in per-language resources.

#### Scenario: Adding a language
- **WHEN** a maintainer adds a complete set of translated text
- **THEN** the interface can be shown in that language without changes to its components

### Requirement: Clear failure messages
The system SHALL explain in plain language when the results or background map cannot be loaded.

#### Scenario: Background map unavailable
- **WHEN** the background map fails to load but the dataset loads
- **THEN** the coloured results and search remain usable
