import { expect, test } from 'vitest';
import { addressOf } from './matching.ts';
import { node } from './testing/fixtures.ts';

test.each([
  ['in full', { 'addr:housenumber': '12', 'addr:street': 'High Street', 'addr:postcode': 'CF10 1AA' }, '12 High Street, CF10 1AA'],
  ['with a building name', { 'addr:housename': 'The Hub', 'addr:street': 'High Street' }, 'The Hub, High Street'],
  ['without a number', { 'addr:street': 'High Street', 'addr:postcode': 'CF10 1AA' }, 'High Street, CF10 1AA'],
  ['without a street, so the number is no help', { 'addr:housenumber': '12', 'addr:postcode': 'CF10 1AA' }, 'CF10 1AA'],
  ['not at all', { name: 'Shop' }, undefined],
])('addresses recorded %s', (_, tags, expected) => {
  expect(addressOf(node(0, 0, tags as Record<string, string>))).toBe(expected);
});
