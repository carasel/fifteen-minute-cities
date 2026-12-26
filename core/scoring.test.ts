import { describe, expect, test } from 'vitest';
import { closenessScore, reachScore } from './scoring.ts';

describe('reach score', () => {
  test('counts types within the chosen time, including exactly on the limit', () => {
    expect(reachScore([3, 8, 9, 12, 14, 15, 16, null], 15)).toBe(6);
  });
  test('beyond an hour never counts', () => {
    expect(reachScore([null, 60, 61 as number], 60)).toBe(1);
  });
  test('works for any chosen time', () => {
    expect(reachScore([22, 23, 24], 23)).toBe(2);
  });
});

describe('closeness score', () => {
  test.each([
    [[0], 100],
    [[5], 100],
    [[17, 18], 50],
    [[30], 0],
    [[45], 0],
    [[null], 0],
    [[5, null], 50],
    [[], 0],
  ])('%j scores %i', (times, score) => expect(closenessScore(times)).toBe(score));
  test('does not take a chosen time', () => expect(closenessScore).toHaveLength(1));
});
