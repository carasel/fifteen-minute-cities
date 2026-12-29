import { describe, expect, test } from 'vitest';
import rawProfiles from '../config/profiles.json';
import { calculateArea, type AreaData } from './calculate.ts';
import { parseConfig, type Profile } from './config.ts';
import { packDataset, parseDataset } from './dataset.ts';
import { projectionAround } from './geometry.ts';
import { type Arrival, findNearest } from './nearest.ts';
import { buildNetwork, costFor, mayUse, type TravelCost } from './network.ts';
import type { OsmElement } from './osm.ts';
import { createLookup } from './streets.ts';
import { deg, node, squareBoundary, way } from './testing/fixtures.ts';

const config = parseConfig({
  types: [
    { id: 'shop', label: 'Shop', categories: [{ shop: ['convenience'] }] },
    { id: 'park', label: 'Park', categories: [{ leisure: ['park'] }] },
  ],
  sets: [{ id: 's', label: 'S', types: ['shop'], default: true }],
  profiles: rawProfiles,
  areas: [{ id: 'a', label: 'A', osmRelation: 1 }],
  corrections: {},
});
const walk = config.profiles[0] as Profile;
const flat = projectionAround([0, 0]);
const residential = { highway: 'residential' };

const minutesBetween = (ways: OsmElement[], from: [number, number], to: [number, number], cost: TravelCost = costFor(walk)) => {
  const network = buildNetwork(ways, flat, cost);
  const at = (p: [number, number]) => network.index.nearest(p, 5)!.index;
  const arrival: Arrival = { point: at(to), place: 0, seconds: 0 };
  return findNearest(network, [arrival], 60 * 60).seconds[at(from)]! / 60;
};

describe('which streets can be walked', () => {
  test.each([
    [{ highway: 'residential' }, true],
    [{ highway: 'steps' }, true],
    [{ highway: 'motorway' }, false],
    [{ highway: 'residential', access: 'private' }, false],
    [{ highway: 'service', access: 'private', foot: 'yes' }, true],
    [{ highway: 'cycleway', foot: 'no' }, false],
    [{ highway: 'trunk' }, false],
    [{ highway: 'trunk', sidewalk: 'left' }, true],
  ])('%j: %s', (tags, expected) => expect(mayUse(walk, tags as Record<string, string>)).toBe(expected));
});

describe('travel times', () => {
  test('1.2 km takes 15 minutes', () => {
    expect(minutesBetween([way([[0, 0], [1200, 0]], residential)], [0, 0], [1200, 0])).toBeCloseTo(15, 2);
  });

  test('goes round by the bridge, not across the river', () => {
    // Banks 50 m apart, joined 400 m away.
    const ways = [
      way([[0, 0], [400, 0]], residential, [1, 2]),
      way([[0, 50], [400, 50]], residential, [3, 4]),
      way([[400, 0], [400, 50]], { highway: 'footway', bridge: 'yes' }, [2, 4]),
    ];
    expect(minutesBetween(ways, [0, 0], [0, 50])).toBeCloseTo(850 / 80, 2);
  });

  test('uses the time in the direction of travel', () => {
    // 4 minutes going forward along the street, 2 minutes coming back.
    const hill: TravelCost = (_, metres, direction) => (metres / 100) * 60 * (direction === 'forward' ? 4 : 2);
    const ways = [way([[0, 0], [100, 0]], residential)];
    expect(minutesBetween(ways, [0, 0], [100, 0], hill)).toBeCloseTo(4, 2);
    expect(minutesBetween(ways, [100, 0], [0, 0], hill)).toBeCloseTo(2, 2);
  });

  test('stops at an hour', () => {
    const ways = [way([[0, 0], [4700, 0]], residential, [1, 2]), way([[4700, 0], [4900, 0]], residential, [2, 3])];
    expect(minutesBetween(ways, [4700, 0], [0, 0])).toBeCloseTo(58.75, 2);
    expect(minutesBetween(ways, [4900, 0], [0, 0])).toBe(Infinity);
  });

  test('remembers which place is nearest', () => {
    const network = buildNetwork([way([[0, 0], [900, 0]], residential)], flat, costFor(walk));
    const at = (x: number) => network.index.nearest([x, 0], 20)!.index;
    const { place } = findNearest(network, [0, 900].map((x, i) => ({ point: at(x), place: i, seconds: 0 })), 3600);
    expect([place[at(300)], place[at(600)]]).toEqual([0, 1]);
  });

  test('ignores tiny disconnected scraps', () => {
    const scrap = way([[0, 5000], [10, 5000]], { highway: 'path' });
    const network = buildNetwork([way([[0, 0], [9000, 0]], residential), scrap], flat, costFor(walk));
    expect(network.index.nearest([0, 5000], 100)).toBeNull();
  });
});

describe('a whole area', () => {
  const data = (over: Partial<AreaData> = {}): AreaData => ({
    boundary: squareBoundary(0, 0, 1000, 1000),
    streets: [way([[-2000, 50], [3000, 50]], residential)],
    amenities: [node(-350, 50, { shop: 'convenience', name: 'Over the line' })],
    homes: [],
    sourceDate: '2026-12-26',
    ...over,
  });
  const run = (d: AreaData) =>
    calculateArea(d, config, config.areas[0]!, walk, { buildDate: '2026-12-27', buildId: 'b', rulesFingerprint: 'f', cellMetres: 100 });
  const times = (d: AreaData, column: number, row: number) =>
    run(d).dataset.cells.find(([c, r]) => c === column && r === row)?.[2];

  test('produces a valid dataset', () => {
    expect(() => parseDataset(JSON.parse(JSON.stringify(packDataset(run(data()).dataset))))).not.toThrow();
  });

  test('uses amenities outside the boundary, with the place as evidence', () => {
    const { dataset } = run(data());
    expect(times(data(), 0, 0)?.[0]).toBe(5); // 400 m
    expect(dataset.places).toEqual([expect.objectContaining({ name: 'Over the line' })]);
  });

  test('leaves out cells more than 150 m from a street', () => {
    const { dataset, report } = run(data());
    expect(Math.max(...dataset.cells.map(([, row]) => row))).toBe(1);
    expect(dataset.cells).toHaveLength(20);
    expect(report.unscoredCells).toBe(80);
  });

  test('scores only the part of the area inside its box', () => {
    const within = { west: -1, south: -1, east: deg(500), north: 1 };
    const { dataset } = calculateArea(data(), config, { ...config.areas[0]!, within }, walk, { buildDate: '2026-12-27', buildId: 'b', rulesFingerprint: 'f', cellMetres: 100 });
    expect(dataset.cells).toHaveLength(10);
    expect(times(data(), 0, 0)).toEqual(dataset.cells[0]?.[2]);
    expect(Math.max(...dataset.area.boundary.flat().map(([lon]) => lon))).toBeCloseTo(deg(500), 5);
  });

  test('uses the typical street in a cell, not whichever is nearest its middle', () => {
    // A short cut-through crosses the cell's centre, but most of its street is a long way round.
    const streets = [
      way([[-2000, 50], [60, 50]], residential),
      way([[5, 95], [50, 95], [95, 95], [95, 5], [95, 95]], residential, [71, 72, 73, 74, 73]),
      way([[95, 95], [95, 900], [-400, 900], [-400, 50]], residential, [73, 75, 76, 77]),
      way([[-400, 50], [-390, 50]], residential, [77, 78]),
    ];
    const joined = way([[-400, 50], [-2000, 50]], residential, [77, 79]);
    const minutes = times(data({ streets: [...streets, joined], amenities: [node(-400, 50, { shop: 'convenience' })] }), 0, 0)?.[0];
    expect(minutes).toBeGreaterThan(20);
  });

  describe('scored only near homes', () => {
    const homes = {
      metres: 50,
      buildings: [
        { tags: { building: ['house', 'farm'] }, unless: [] },
        { tags: { building: ['yes'] }, unless: [{ shop: ['*'] }] },
      ],
      streets: [residential].map((tags) => ({ highway: [tags.highway] })),
    };
    /** Cells are 100 m, so cell n has its middle at n * 100 + 50. */
    const lane = way([[-2000, 50], [3000, 50]], { highway: 'unclassified' });
    const build = (d: Partial<AreaData>) =>
      calculateArea(data({ streets: [lane], ...d }), { ...config, homes }, config.areas[0]!, walk, {
        buildDate: '2026-12-27', buildId: 'b', rulesFingerprint: 'f', cellMetres: 100,
      });
    const scored = (d: Partial<AreaData>) => build(d).dataset.cells.map(([c, r]) => `${c},${r}`);

    test('scores an isolated farmhouse beside a lane, and nothing else along it', () => {
      expect(scored({ homes: [node(350, 60, { building: 'farm' })] })).toEqual(['3,0']);
    });

    test('scores a new residential street whose houses are not mapped', () => {
      expect(scored({ streets: [lane, way([[750, 50], [750, 250]], residential)] })).toEqual(['7,0', '7,1', '7,2']);
    });

    test('does not count buildings with another use', () => {
      expect(scored({ homes: [node(350, 60, { building: 'yes', shop: 'farm' }), node(550, 60, { building: 'yes' })] })).toEqual(['5,0']);
    });

    test('does not score a home with no street nearby', () => {
      const { dataset, report } = build({ homes: [node(550, 750, { building: 'house' })] });
      expect([dataset.cells.length, report.unscoredCells, report.awayFromHomes]).toEqual([0, 1, 99]);
    });

    test('records the rule, and keeps street times away from homes', () => {
      const { dataset, streets } = build({ homes: [node(350, 60, { building: 'farm' })] });
      expect(parseDataset(JSON.parse(JSON.stringify(packDataset(dataset)))).rules.homes).toEqual(homes);
      expect(createLookup(dataset, streets)([deg(850), deg(50)])).toMatchObject({ minutes: [15, null] });
      expect(run(data()).dataset.rules.homes).toBeUndefined();
    });
  });

  test('records nothing within an hour as null, not zero', () => {
    expect(times(data(), 0, 0)?.[1]).toBeNull();
  });

  test('a building is reached from its nearest street, not one behind it', () => {
    // The shop fronts the main street. The lane behind is within 30 m but a long way round.
    const shop = way([[500, 55], [520, 55], [520, 80], [500, 80], [500, 55]], { shop: 'convenience', building: 'yes' });
    const lane = way([[0, 50], [0, 100], [900, 100]], residential, [81, 82, 83]);
    const main = way([[0, 50], [-900, 50], [-900, -300], [510, -300], [510, 50]], residential, [81, 84, 85, 86, 87]);
    // From the lane beside the shop, walk all the way back round to the front door.
    expect(times(data({ streets: [lane, main], amenities: [shop] }), 5, 1)?.[0]).toBeGreaterThan(30);
  });

  test('a large park is reached at its edge, not its centre', () => {
    // The park runs from x = 130 to 2050, so its centre is about 1 km away.
    const park = way([[130, -900], [2050, -900], [2050, 900], [130, 900], [130, -900]], { leisure: 'park' });
    expect(times(data({ amenities: [park] }), 0, 0)?.[1]).toBe(1);
    expect(times(data({ amenities: [park] }), 5, 0)?.[1]).toBe(0);
  });
});
