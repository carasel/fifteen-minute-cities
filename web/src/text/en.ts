/** Every word of the interface in English. To add a language, copy this file and list it in index.ts. */
export const en = {
  title: (area: string) => `How walkable is ${area}?`,
  intro: (area: string) => `See which everyday places are within a walk of any spot in ${area}.`,
  /** The page's title until an area has loaded. */
  anyTitle: 'How walkable is it?',
  loading: 'Loading the map…',
  /** `inSentence` is for the middle of a sentence. Areas not listed here use the label from their config. */
  areas: {
    cardiff: { name: 'Cardiff', inSentence: 'Cardiff' },
    'vale-of-glamorgan': { name: 'Vale of Glamorgan', inSentence: 'the Vale of Glamorgan' },
  } as Record<string, { name: string; inSentence: string }>,
  area: {
    label: 'Area',
    loading: (area: string) => `Loading ${area}…`,
    failed: (area: string, shown: string) => `The results for ${area} couldn’t be loaded, so this is still ${shown}. Choose it again to retry.`,
    notComparable: 'These areas were worked out with different rules, so don’t compare their scores directly.',
  },
  caution: {
    short: 'Scores show what is nearby, not how good or frequent it is. Take care when comparing town and countryside.',
    more: 'Where scores could mislead',
  },
  amenities: {
    groceries: 'Groceries',
    'primary-school': 'Primary school',
    gp: 'GP',
    pharmacy: 'Pharmacy',
    park: 'Park',
    'transit-stop': 'Bus stop or station',
    'eating-out': 'Café, pub or restaurant',
    library: 'Library',
  } as Record<string, string>,
  search: {
    label: 'Find a postcode or address',
    placeholder: 'Postcode or address',
    button: 'Search',
    searching: 'Searching…',
    choose: 'Choose a match:',
    none: 'No match found. Check the spelling, or try a postcode.',
    outside: (area: string, others: string[]) =>
      others.length > 0
        ? `That place is outside ${area}. You can also choose ${new Intl.ListFormat('en-GB', { type: 'disjunction' }).format(others)} at the top of the page.`
        : `That place is outside ${area}.`,
    unavailable: 'Search isn’t available right now. You can still select a spot on the map.',
    notice: 'Search uses outside services.',
    noticeMore: 'Details',
    privacy: 'When you press Search, your text is sent to postcodes.io or OpenStreetMap’s Nominatim to find the place.',
  },
  time: { label: 'Walking time', value: (minutes: number) => `${minutes} minutes` },
  score: {
    heading: 'What the map shows',
    label: 'Colour the map by',
    reach: 'Places in reach',
    closeness: 'Closeness',
    reachHint: (types: number, minutes: number) => `How many of ${types} types of place are within ${minutes} minutes’ walk.`,
    closenessHint: 'How near everything is, from 0 to 100. This doesn’t change with the walking time.',
  },
  legend: {
    reach: (minutes: number) => `Types of place within ${minutes} minutes`,
    closeness: 'Closeness score',
    blank: 'No street nearby',
    blankHomes: 'No homes or street nearby',
    notScored: 'No colour means no street or path nearby.',
    notScoredHomes: 'No colour means there are no homes or no street nearby. It isn’t a score of zero.',
  },
  spot: {
    heading: 'This spot',
    hint: 'Select a spot on the map, or search, to see what’s nearby.',
    checkCentre: 'Check the centre of the map',
    close: 'Close details',
    reach: (reached: number, types: number) => `${reached} of ${types}`,
    reachLabel: (minutes: number) => `within ${minutes} minutes`,
    closeness: (score: number) => `${score} out of 100`,
    closenessLabel: 'closeness score',
    minutes: (minutes: number) => `${minutes} min`,
    beyond: (minutes: number) => `Over ${minutes} min`,
    within: 'In reach',
    outOfReach: 'Out of reach',
    unnamed: 'Name not recorded',
    showPlace: (place: string) => `Show ${place} on the map`,
    openPlace: (place: string) => `${place} on OpenStreetMap`,
    notScored: 'This spot has no score, because there’s no public street or path close by. It may be water, farmland or private land.',
    notScoredHomes:
      'This spot has no score, because there seem to be no homes, or no public street or path, close by. It may be water, farmland or private land.',
    awayFromHomes: 'The map leaves this square uncoloured, because no one seems to live close by. These are the times from the nearest path or street.',
    /** Shown beneath results that are easily misread. */
    notes: {
      park: 'Only mapped parks count, not footpaths, beaches or open countryside.',
      'transit-stop': 'We don’t check how often it runs. It could be only a few times a day.',
    } as Record<string, string>,
    outside: (area: string) => `This spot is outside ${area}, so it has no score.`,
    street: (name: string | null) => (name ? `Walking from ${name}` : 'Walking from an unnamed path or road'),
    otherStreet: 'Not the street you meant? Select a spot closer to it, as streets side by side can have very different routes.',
    typical: (metres: number) => `Times are typical for the ${metres}-metre square around this spot. Your own street may differ by a few minutes.`,
    wrong: 'Something wrong or missing?',
    wrongHelp: (date: string) =>
      `Places come from OpenStreetMap, a map anyone can edit, as it was on ${date}. To correct a place, select its name and follow the link to its entry. Add a missing one at`,
    wrongLink: 'openstreetmap.org',
    wrongAfter: 'Changes appear here the next time the results are updated.',
  },
  place: {
    icon: (type: string, place: string, time: string, reach: string) => `${type}: ${place}, ${time}, ${reach}`,
    walk: (minutes: number) => (minutes === 1 ? '1 minute’s walk' : `${minutes} minutes’ walk`),
    entry: 'See or correct on OpenStreetMap',
    close: 'Close label',
  },
  method: {
    open: 'How this works',
    title: 'How this works',
    close: 'Close',
    walkingTitle: 'Walking times',
    walking: (speed: number, cell: number) =>
      `From points along every street, we work out the walk along real streets and paths to the nearest place of each type, at an average pace of ${speed} km/h (about ${Math.round(speed * 2.5) / 10} km in 15 minutes). When you select a spot, we use the street closest to it, and choose a named street over an unnamed path if they are about as close. The map’s colours show what is typical in each ${cell}-metre square. The square you select changes to the exact result for your spot, so it can differ a little from the squares around it.`,
    countsTitle: 'What counts',
    counts: {
      groceries: 'Any supermarket, convenience store, greengrocer or frozen food shop, plus a few general shops that sell groceries, such as Home Bargains.',
      'primary-school': 'State primary schools, teaching in English or Welsh. Private and special schools aren’t counted.',
      gp: 'GP surgeries. We don’t know whether they are taking new patients.',
      pharmacy: 'Any pharmacy or chemist that dispenses medicines.',
      park: 'Public parks of any size. You arrive when you reach the edge.',
      'transit-stop': 'Any bus stop or railway station, however often it is served.',
      'eating-out': 'Any café, pub or restaurant.',
      library: 'Public libraries, including council hubs with a library.',
    } as Record<string, string>,
    scoresTitle: 'The two scores',
    reach: (types: number) => `Places in reach counts how many of the ${types} types are within the walking time you choose.`,
    closeness: (full: number, none: number) =>
      `Closeness runs from 0 to 100. Each type earns full marks within ${full} minutes, falling steadily to nothing at ${none} minutes, and every type counts equally. It ignores your chosen walking time, so you can compare places fairly.`,
    cautionsTitle: 'Where scores could mislead',
    cautionsIntro: 'These matter in every area, but most in the countryside.',
    cautions: [
      { title: 'Green space', text: 'Only mapped parks count, not footpaths, beaches or open countryside. A village surrounded by fields can look as if it has nowhere green to go.' },
      { title: 'Buses and trains', text: 'We don’t check how often services run. A stop with five buses a day counts the same as one with a bus every ten minutes.' },
      { title: 'Lanes without pavements', text: 'Country lanes count as walkable even without a pavement. Some will feel unsafe, especially in the dark, so not everything “in reach” is a walk you would choose.' },
      { title: 'Missing places', text: 'Where there is only one shop or surgery, one mistake in the map data can change the score for a whole village.' },
      { title: 'Places, not people', text: 'Colours show places, not how many people live there. A large coloured area may have few homes.' },
    ],
    limitsTitle: 'What else to be careful about',
    limits: [
      'Hills are ignored, so steep walks take longer than shown.',
      'Times assume an average adult. They will be too short for many people, including some older or disabled people and anyone with small children.',
      'We don’t check for steps, lighting, busy crossings or opening hours.',
      'Schools and parks are timed to the edge of their grounds, so the entrance may be a few minutes further.',
      'Some places may be missing, closed or in slightly the wrong position.',
      'Being near something doesn’t mean it is good, affordable or has room for you.',
    ],
    sourceTitle: 'Where the data comes from',
    source: (source: string, built: string) => `Map data is from ${source}. The results were worked out on ${built}.`,
  },
  problems: {
    title: 'The results couldn’t be loaded',
    results: 'Check your connection, then reload the page.',
    format: 'This page is out of date and can’t read the latest results. Reload the page to update it.',
    reload: 'Reload',
    background: 'The background map isn’t available right now, but the results and search still work.',
    map: 'Your browser can’t draw the map, but you can still search for a postcode or address.',
  },
  /** Credits for map data, by the name of the source. */
  credits: {
    OpenStreetMap: '© OpenStreetMap contributors, available under the Open Database Licence',
  } as Record<string, string>,
  /** Words for the map's own buttons. */
  mapParts: { map: 'Map', pin: 'Selected spot', zoomIn: 'Zoom in', zoomOut: 'Zoom out', credits: 'Show or hide credits' },
  mapLabel: (area: string) => `Map of ${area}, coloured by score. Use search to look up a place without the map.`,
  date: (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
};

export type Text = typeof en;
