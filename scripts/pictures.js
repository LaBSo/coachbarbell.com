// Draws share.png and apple-touch-icon.png from the same shapes as docs/icon.svg. Run: node scripts/pictures.js
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';

const bars = [[104, 231, 26, 83], [137, 197, 40, 151], [383, 197, 40, 151], [430, 231, 26, 83]];
const smile = Array.from({ length: 181 }, (_, i) => {
  const angle = (i * Math.PI) / 180;
  return [280 + 116 * Math.cos(angle), 262 + 89 * Math.sin(angle)];
});

/** Whether a point is black. The logo's middle is at 280, 280. */
export function isInk(x, y) {
  if (x < 104 || x > 456 || y < 197 || y > 366) return false;
  for (const [left, top, width, height] of bars) {
    const r = width / 2;
    const nearest = Math.min(Math.max(y, top + r), top + height - r);
    if (Math.hypot(x - left - r, y - nearest) <= r) return true;
  }
  if (Math.hypot(x - 243.5, y - 251) <= 15.5 || Math.hypot(x - 316.5, y - 251) <= 15.5) return true;
  return y >= 262 && smile.some(([sx, sy]) => Math.hypot(x - sx, y - sy) <= 13.5);
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

/** The logo in the middle of a yellow picture. Scale 1 is 480 pixels for the whole icon. */
export function png(width, height, scale) {
  const rows = Buffer.alloc((width * 3 + 1) * height);
  const at = (pixel, half) => (pixel - half) / scale + 280;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let ink = 0;
      for (let i = 0; i < 16; i++) {
        if (isInk(at(x + ((i % 4) + 0.5) / 4, width / 2), at(y + (Math.floor(i / 4) + 0.5) / 4, height / 2))) ink++;
      }
      const light = 1 - ink / 16;
      rows.set([255 * light, 229 * light, 0], y * (width * 3 + 1) + 1 + x * 3);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2], 8);
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([signature, chunk('IHDR', header), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const docs = new URL('../docs/', import.meta.url);
  writeFileSync(new URL('share.png', docs), png(1200, 630, 2));
  writeFileSync(new URL('apple-touch-icon.png', docs), png(180, 180, 0.375));
}
