import test from 'node:test';
import assert from 'node:assert/strict';
import { TOP, tap, panel, clock } from '../docs/demo.js';

test('the first tap logs the top of the range, the next ones count down', () => {
  assert.deepEqual(tap([null, null], 0), [TOP, null]);
  assert.deepEqual(tap([TOP, null], 0), [TOP - 1, null]);
});

test('counting down stops at one', () => {
  assert.deepEqual(tap([1], 0), [1]);
});

test('a tap leaves the earlier list as it was', () => {
  const sets = [null];
  tap(sets, 0);
  assert.deepEqual(sets, [null]);
});

test('the panel is black when a set is ready, and yellow while resting', () => {
  assert.deepEqual(panel([null, null, null], 0), { state: 'work', line: 'Set 1 of 3, 8 to 10 times', next: 0 });
  assert.deepEqual(panel([10, null, null], 120), { state: 'rest', line: 'Rest 2:00, then set 2 of 3', next: 1 });
  assert.deepEqual(panel([10, null, null], 0), { state: 'work', line: 'Set 2 of 3, 8 to 10 times', next: 1 });
});

test('the panel ends calmly when every set is done', () => {
  assert.deepEqual(panel([10, 9, 8], 90), { state: 'rest', line: 'All 3 sets done', next: -1 });
});

test('the clock shows minutes and seconds', () => {
  assert.equal(clock(120), '2:00');
  assert.equal(clock(65), '1:05');
  assert.equal(clock(-3), '0:00');
});
