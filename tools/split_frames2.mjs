// One-off: build frames2/ for the v3 cut. Frames whose picture changed are LEFT OUT
// (render.mjs --resume will draw them fresh); everything else is copied from frames/.
// Changed = subtitle fingerprint diff (old vs new subs.json, ±0.45 s pad)
//        + full dream1 (caustic colour fix) + dream4 from u=9.4 (100-dreamers floor)
//        + full wakeup (all beats re-timed) + the new tail frames.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FPS = 24;
const oldS = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio/subs_v2_old.json'), 'utf8'));
const newS = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/subs.json'), 'utf8'));
const TL = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/timeline.json'), 'utf8'));
const TOTAL = Math.round(TL.duration * FPS);

const PAD = 0.45;
const vis = (subs, t) => subs.filter((s) => t >= s.start - PAD && t <= s.end + PAD).map((s) => s.en).sort().join('|');

const changed = new Set();
for (let f = 0; f < TOTAL; f++) {
  const t = f / FPS;
  if (vis(oldS, t) !== vis(newS, t)) changed.add(f);
}
const mark = (a, b) => { for (let f = Math.round(a * FPS); f < Math.round(b * FPS); f++) changed.add(f); };
mark(38, 71);    // dream1 — caustic colour fix (whole scene)
mark(135 + 9.4, 160); // dream4 — 100-dreamers floor sweep + sync pulse
mark(181, 209);  // wakeup — every beat re-timed

const dir2 = path.join(ROOT, 'frames2');
fs.mkdirSync(dir2, { recursive: true });
let copied = 0, kept = 0, missing = 0;
for (let f = 0; f < TOTAL; f++) {
  const src = path.join(ROOT, `frames/f${String(f).padStart(5, '0')}.png`);
  const dst = path.join(dir2, `f${String(f).padStart(5, '0')}.png`);
  if (changed.has(f)) { kept++; continue; }
  if (fs.existsSync(src)) { fs.copyFileSync(src, dst); copied++; } else missing++;
}
const per = {};
for (const f of changed) { const t = f / FPS; const sc = TL.scenes.find((s) => t >= s.t0 && t < s.t1); per[sc ? sc.id : '?'] = (per[sc ? sc.id : '?'] || 0) + 1; }
console.log(`total ${TOTAL} frames -> copy ${copied}, render ${kept} (missing src: ${missing})`);
console.log('render per scene:', JSON.stringify(per));
