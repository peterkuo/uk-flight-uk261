// Minimalist aircraft & claim document emblem for UK261 Flight Claim Letter.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const lenSq = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq));
  const cx = ax + t * vx;
  const cy = ay + t * vy;
  return Math.hypot(px - cx, py - cy);
}

function mixRgb(bg, fg, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  const r = Math.round(((bg >> 16) & 255) * (1 - a) + ((fg >> 16) & 255) * a);
  const g = Math.round(((bg >> 8) & 255) * (1 - a) + ((fg >> 8) & 255) * a);
  const b = Math.round((bg & 255) * (1 - a) + (fg & 255) * a);
  return (r << 16) | (g << 8) | b;
}

mkdirSync('icons', { recursive: true });
const BG = 0x1f445c;
const FG = 0xf5f3ec;
const ACCENT = 0xc9b48a;

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const pxScale = 1 / n;
  const aa = pxScale * 1.4;
  for (let y = 0; y < n; y++) {
    const ny = (y + 0.5) / n;
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;

      // Outer rounded claim-card frame (thin hairline border)
      const qx = Math.abs(nx - 0.5) - 0.31;
      const qy = Math.abs(ny - 0.5) - 0.31;
      const boxDist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 0.06;
      const frameRing = Math.abs(boxDist) - 0.022;
      const frameAlpha = Math.max(0, Math.min(1, 0.5 - frameRing / aa));

      // Minimalist ascending aircraft silhouette (fuselage + swept wings + tail)
      const fuselage = distToSegment(nx, ny, 0.33, 0.65, 0.69, 0.29) - 0.024;
      const leftWing = distToSegment(nx, ny, 0.54, 0.44, 0.34, 0.37) - 0.021;
      const rightWing = distToSegment(nx, ny, 0.54, 0.44, 0.61, 0.64) - 0.021;
      const leftTail = distToSegment(nx, ny, 0.37, 0.61, 0.30, 0.56) - 0.015;
      const rightTail = distToSegment(nx, ny, 0.37, 0.61, 0.42, 0.68) - 0.015;
      const planeDist = Math.min(fuselage, leftWing, rightWing, leftTail, rightTail);
      const planeAlpha = Math.max(0, Math.min(1, 0.5 - planeDist / aa));

      // Subtle horizontal baseline (stationery letter line) at bottom-right inside frame
      const ruleDist = distToSegment(nx, ny, 0.46, 0.72, 0.70, 0.72) - 0.012;
      const ruleAlpha = Math.max(0, Math.min(1, 0.5 - ruleDist / aa));

      let color = BG;
      if (frameAlpha > 0) color = mixRgb(color, ACCENT, frameAlpha * 0.78);
      if (ruleAlpha > 0) color = mixRgb(color, ACCENT, ruleAlpha * 0.85);
      if (planeAlpha > 0) color = mixRgb(color, FG, planeAlpha);

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
