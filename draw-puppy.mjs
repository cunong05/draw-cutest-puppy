// Draw the Cutest Puppy — draws ONE cute puppy image to /output/entry.png
// Pure procedural drawing: no photos, no network, no dependencies.
// A tiny software rasterizer (2x2 supersampling) + a hand-rolled PNG encoder.
import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 1024, H = 1024, SS = 2; // supersample factor
const SW = W * SS, SH = H * SS;
const buf = new Float32Array(SW * SH * 3);

function put(x, y, r, g, b) {
  if (x < 0 || y < 0 || x >= SW || y >= SH) return;
  const i = (y * SW + x) * 3;
  buf[i] = r; buf[i + 1] = g; buf[i + 2] = b;
}

// Soft vertical gradient background: warm cream -> peachy pink
for (let y = 0; y < SH; y++) {
  const t = y / SH;
  const r = 255 + (255 - 255) * t;
  const g = 244 - 22 * t;
  const b = 214 - 8 * t;
  for (let x = 0; x < SW; x++) put(x, y, r, g, b);
}

function fillEllipse(cx, cy, rx, ry, color) {
  const [r, g, b] = color;
  const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(SW - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(SH - 1, Math.ceil(cy + ry));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) put(x, y, r, g, b);
    }
  }
}

function fillCircle(cx, cy, rad, color) { fillEllipse(cx, cy, rad, rad, color); }

function fillPoly(points, color) {
  const [r, g, b] = color;
  let minX = SW, maxX = 0, minY = SH, maxY = 0;
  for (const [x, y] of points) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  for (let y = Math.max(0, Math.floor(minY)); y <= Math.min(SH - 1, Math.ceil(maxY)); y++) {
    for (let x = Math.max(0, Math.floor(minX)); x <= Math.min(SW - 1, Math.ceil(maxX)); x++) {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i], [xj, yj] = points[j];
        if ((yi > y + 0.5) !== (yj > y + 0.5) &&
          x + 0.5 < ((xj - xi) * (y + 0.5 - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) put(x, y, r, g, b);
    }
  }
}

function fillRoundRect(x, y, w, h, rad, color) {
  fillPoly([[x + rad, y], [x + w - rad, y], [x + w, y + rad], [x + w, y + h - rad],
    [x + w - rad, y + h], [x + rad, y + h], [x, y + h - rad], [x, y + rad]], color);
  fillCircle(x + rad, y + rad, rad, color);
  fillCircle(x + w - rad, y + rad, rad, color);
  fillCircle(x + rad, y + h - rad, rad, color);
  fillCircle(x + w - rad, y + h - rad, rad, color);
}

// Colors
const CREAM = [250, 226, 178];
const CREAM_D = [238, 205, 150];
const BROWN = [146, 96, 58];
const BROWN_D = [120, 74, 42];
const DARK = [52, 38, 30];
const PINK = [244, 150, 168];
const PINK_D = [232, 120, 145];
const WHITE = [255, 255, 255];
const RED = [226, 74, 84];

// Gentle sun rays from top-left corner
for (let i = 0; i < 7; i++) {
  const a = (i / 7) * Math.PI * 0.5 + 0.12;
  const x2 = Math.cos(a) * SW * 1.6, y2 = Math.sin(a) * SH * 1.6;
  const steps = 400;
  for (let s = 0; s < steps; s++) {
    const t = s / steps;
    const x = Math.round(x2 * t), y = Math.round(y2 * t);
    for (let w = -26; w <= 26; w++) {
      put(x + w, y, 255, 250, 226);
      put(x, y + w, 255, 250, 226);
    }
  }
}

// Soft polka dots
const dots = [[150, 300, 26], [900, 220, 20], [880, 760, 30], [120, 830, 22],
  [700, 120, 16], [320, 120, 18], [960, 470, 18], [60, 520, 16], [560, 950, 20], [950, 950, 24]];
for (const [x, y, r] of dots) fillCircle(x * SS / 2 * 2, y * SS / 2 * 2, r * SS, [255, 238, 214]);

// ---- PUPPY BODY ----
// Little sitting body, cream with a soft belly patch
fillEllipse(1024, 1580, 470, 330, CREAM);          // body
fillEllipse(1024, 1620, 330, 240, [255, 240, 205]); // belly patch

// ---- FLOPPY EARS (behind the head) ----
// Left ear: long floppy flap
fillEllipse(560, 780, 210, 380, BROWN);
fillEllipse(560, 860, 150, 300, BROWN_D);
// Right ear
fillEllipse(1488, 780, 210, 380, BROWN);
fillEllipse(1488, 860, 150, 300, BROWN_D);

// ---- HEAD ----
// Big round head, the star of the show
fillCircle(1024, 880, 540, CREAM);
// Slightly darker cheek fur tufts at the sides
fillCircle(520, 1050, 120, CREAM_D);
fillCircle(1528, 1050, 120, CREAM_D);

// Forehead tuft: three little spikes
fillPoly([[960, 360], [1000, 240], [1040, 360]], CREAM_D);
fillPoly([[1024, 350], [1070, 230], [1110, 350]], CREAM);

// ---- MUZZLE ----
fillEllipse(1024, 1120, 300, 190, [255, 240, 205]);

// ---- EYES: huge, round, sparkling ----
// Left eye
fillCircle(780, 800, 128, DARK);
fillCircle(740, 760, 44, WHITE);   // big sparkle
fillCircle(830, 850, 20, WHITE);   // small sparkle
// Right eye
fillCircle(1268, 800, 128, DARK);
fillCircle(1228, 760, 44, WHITE);
fillCircle(1318, 850, 20, WHITE);

// ---- BLUSH CHEEKS ----
fillEllipse(600, 1080, 110, 60, PINK);
fillEllipse(1448, 1080, 110, 60, PINK);

// ---- NOSE: tiny heart-shaped nose ----
fillCircle(980, 1060, 52, DARK);
fillCircle(1068, 1060, 52, DARK);
fillPoly([[940, 1080], [1108, 1080], [1024, 1170]], DARK);
fillCircle(990, 1040, 16, WHITE); // nose shine

// ---- MOUTH + TONGUE: happy open smile ----
fillPoly([[1024, 1170], [940, 1260], [1108, 1260]], DARK);
fillEllipse(1024, 1290, 150, 90, DARK);
fillEllipse(1024, 1330, 110, 70, PINK_D); // tongue
fillEllipse(1024, 1310, 60, 28, [255, 170, 185]); // tongue highlight

// ---- RED BOW on the right ear ----
fillPoly([[1420, 560], [1560, 470], [1560, 650]], RED);
fillPoly([[1620, 560], [1480, 470], [1480, 650]], RED);
fillCircle(1520, 560, 46, [200, 50, 60]);

// ---- FRONT PAWS ----
fillEllipse(830, 1800, 150, 100, CREAM_D);
fillEllipse(1218, 1800, 150, 100, CREAM_D);
fillCircle(790, 1830, 22, BROWN_D);
fillCircle(870, 1830, 22, BROWN_D);
fillCircle(1178, 1830, 22, BROWN_D);
fillCircle(1258, 1830, 22, BROWN_D);

// ---- FLOATING HEARTS ----
function heart(cx, cy, s, color) {
  fillCircle(cx - s * 0.45, cy - s * 0.2, s * 0.5, color);
  fillCircle(cx + s * 0.45, cy - s * 0.2, s * 0.5, color);
  fillPoly([[cx - s * 0.9, cy - s * 0.1], [cx + s * 0.9, cy - s * 0.1], [cx, cy + s * 0.9]], color);
}
heart(340, 420, 70, PINK);
heart(1720, 330, 56, PINK_D);
heart(1800, 1250, 62, PINK);
heart(240, 1450, 56, PINK_D);

// ---- PAW PRINTS ----
function paw(cx, cy, s, color) {
  fillEllipse(cx, cy, s * 0.55, s * 0.45, color);
  fillCircle(cx - s * 0.55, cy - s * 0.55, s * 0.22, color);
  fillCircle(cx, cy - s * 0.7, s * 0.22, color);
  fillCircle(cx + s * 0.55, cy - s * 0.55, s * 0.22, color);
}
paw(300, 1900, 90, [255, 220, 200]);
paw(1760, 1850, 80, [255, 220, 200]);

// ---- DOWNSAMPLE + PNG ENCODE ----
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) {
  raw[y * (W * 3 + 1)] = 0; // filter none
  for (let x = 0; x < W; x++) {
    let r = 0, g = 0, b = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const i = ((y * SS + sy) * SW + (x * SS + sx)) * 3;
      r += buf[i]; g += buf[i + 1]; b += buf[i + 2];
    }
    const o = y * (W * 3 + 1) + 1 + x * 3, n = SS * SS;
    raw[o] = Math.round(r / n); raw[o + 1] = Math.round(g / n); raw[o + 2] = Math.round(b / n);
  }
}

function crc32(b) {
  let c, table = crc32.t;
  if (!table) {
    table = crc32.t = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
  }
  c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = table[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

mkdirSync("output", { recursive: true });
writeFileSync("output/entry.png", png);
console.log("wrote output/entry.png", png.length, "bytes");
