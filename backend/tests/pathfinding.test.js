import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSafestPath } from '../utils/pathfindingAlgorithm.js';

test('calculateSafestPath is exported as a function', () => {
  assert.equal(typeof calculateSafestPath, 'function');
});
