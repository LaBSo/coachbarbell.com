import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isInk, png } from '../scripts/pictures.js';

const size = (data) => [data.readUInt32BE(16), data.readUInt32BE(20)];

test('the logo has bars, eyes and a smile, and yellow between them', () => {
  for (const [x, y] of [[117, 270], [157, 270], [243, 251], [317, 251], [280, 351], [403, 270], [443, 270]]) assert.ok(isInk(x, y), `${x}, ${y}`);
  for (const [x, y] of [[280, 251], [280, 300], [280, 380], [60, 60]]) assert.ok(!isInk(x, y), `${x}, ${y}`);
});

test('a picture is a PNG of the asked size', () => {
  const data = png(30, 20, 0.05);
  assert.equal(data.toString('latin1', 1, 4), 'PNG');
  assert.deepEqual(size(data), [30, 20]);
});

test('the pictures on the site have the sizes phones and link previews want', () => {
  assert.deepEqual(size(readFileSync(new URL('../docs/share.png', import.meta.url))), [1200, 630]);
  assert.deepEqual(size(readFileSync(new URL('../docs/apple-touch-icon.png', import.meta.url))), [180, 180]);
});
