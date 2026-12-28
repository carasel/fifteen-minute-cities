import { describe, expect, test } from 'vitest';
import rawProfiles from '../config/profiles.json';
import { type AreaData, calculateArea } from './calculate.ts';
import { type LonLat, parseConfig } from './config.ts';
import { packStreets, parseStreets } from './dataset.ts';
import type { OsmElement } from './osm.ts';
import { createLookup, type SpotTimes } from './streets.ts';
import { deg, node, smallDataset, smallStreets, squareBoundary, way } from './testing/fixtures.ts';

const config = parseConfig({
  types: [{ id: 'shop', label: 'Shop', categories: [{ shop: ['convenience'] }] }],
  sets: [{ id: 's', label: 'S', types: ['shop'], default: true }],
  profiles: rawProfiles,
  areas: [{ id: 'a', label: 'A', osmRelation: 1 }],
  corrections: {},
});
const residential = (name: string) => ({ highway: 'residential', name });
const at = (x: number, y: number): LonLat => [deg(x), deg(y)];
const run = (streets: OsmElement[], cellMetres?: number) => {
  const data: AreaData = {
    boundary: squareBoundary(0, 0, 1000, 1000),
    streets,
    amenities: [node(0, 500, { shop: 'convenience', name: 'Shop' })],
    homes: [],
        sourceDate: '2026-12-26',
  };
  return calculateArea(data, config, config.areas[0]!, config.profiles[0]!, {
    buildDate: '2026-12-26', buildId: 'b', rulesFingerprint: 'f', cellMetres,
  });
};
const spot = (streets: OsmElement[], [x, y]: [number, number]) => {
  const result = run(streets);
  return createLookup(result.dataset, result.streets)(at(x, y)) as SpotTimes;
};

/** A close leading straight to the shop, with a tangle of footpaths behind it that only join up a long way round. */
const close = way([[0, 500], [310, 500]], residential('Justin Close'), [1, 2]);
const footpaths = [
  way([[0, 500], [0, 990], [990, 990], [990, 520], [300, 520]], { highway: 'footway' }, [1, 3, 4, 5, 6]),
  way([[300, 520], [300, 515], [310, 515], [310, 520]], { highway: 'footway' }),
  way([[290, 515], [305, 515], [305, 520]], { highway: 'footway' }),
  way([[300, 520], [285, 520], [285, 515]], { highway: 'footway' }, [6, 7, 8]),
];

describe('a spot uses its nearest street', () => {
  test('not the footpaths behind a cul-de-sac', () => {
    const { dataset, streets } = run([close, ...footpaths]);
    const here = at(300, 502);
    const found = createLookup(dataset, streets)(here) as SpotTimes;
    expect(found).toMatchObject({ minutes: [4], street: { name: 'Justin Close' } });
    // Behind the Close is a different matter.
    expect((createLookup(dataset, streets)(at(600, 520)) as SpotTimes).minutes[0]).toBeGreaterThan(20);
  });

  test('which a time for the whole square gets wrong', () => {
    // The same streets without names, so that squares cannot tell them apart. This was the mistake at Justin Close.
    const { dataset } = run([{ ...close, tags: { highway: 'residential' } }, ...footpaths], 50);
    expect((createLookup(dataset, null)(at(300, 502)) as SpotTimes).minutes[0]).toBeGreaterThan(20);
  });

  test('and keeps parallel streets apart', () => {
    const streets = [
      way([[0, 500], [600, 500]], residential('Quick Street'), [1, 2]),
      way([[600, 530], [0, 530], [0, 900], [-900, 900], [-900, 500], [0, 500]], residential('Slow Street'), [3, 4, 5, 6, 7, 1]),
    ];
    expect(spot(streets, [300, 503])).toMatchObject({ minutes: [4], street: { name: 'Quick Street' } });
    const slow = spot(streets, [300, 527]);
    expect(slow.street).toEqual({ name: 'Slow Street' });
    expect(slow.minutes[0]).toBeGreaterThan(20);
  });
});

describe('named streets are preferred', () => {
  const streets = [
    way([[0, 500], [990, 500]], residential('High Street'), [1, 2]),
    way([[0, 500], [0, 525], [990, 525]], { highway: 'footway' }, [1, 3, 4]),
    way([[0, 525], [0, 800], [990, 800]], { highway: 'path' }, [3, 5, 6]),
  ];
  test('when a path is only slightly closer', () => {
    expect(spot(streets, [405, 515]).street).toEqual({ name: 'High Street' });
  });
  test('but not when the path is much closer', () => {
    expect(spot(streets, [405, 795]).street).toEqual({ name: null });
  });
});

test('adds the walk to a street that is some way off', () => {
  const streets = [way([[0, 500], [990, 500]], residential('High Street'))];
  expect(spot(streets, [400, 500]).minutes).toEqual([5]);
  expect(spot(streets, [400, 640]).minutes).toEqual([7]); // 140 m is another 1.75 minutes, on top of 5.
});

test('explains spots it cannot score', () => {
  const { dataset, streets } = run([way([[0, 500], [990, 500]], residential('High Street'))]);
  const lookUp = createLookup(dataset, streets);
  expect(lookUp(at(400, 900))).toBe('not-scored');
  expect(lookUp(at(400, 1200))).toBe('outside');
});

test('works from squares alone, as with earlier datasets', () => {
  const lookUp = createLookup({ ...smallDataset(), formatVersion: 1 }, null);
  expect(lookUp([0.0005, 0.0005])).toEqual({ minutes: [3, 15], nearest: [0, 1], street: null });
  expect(lookUp([0.0025, 0.0005])).toBe('not-scored');
});

test('street files must belong to their dataset', () => {
  expect(parseStreets(packStreets(smallStreets(), 2), smallDataset())).toEqual(smallStreets());
  expect(() => parseStreets(packStreets({ ...smallStreets(), buildId: 'other' }, 2), smallDataset())).toThrow('different build');
  expect(() => parseStreets({ formatVersion: 9 }, smallDataset())).toThrow('format 9');
  const dangling = smallStreets();
  dangling.streets[0]!.points[0]![3][0] = 7;
  expect(() => parseStreets(packStreets(dangling, 2), smallDataset())).toThrow('does not match');
});
