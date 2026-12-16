#!/usr/bin/env node
// Cut per-scene preview clips from already-rendered frames + the full mix.
// Usage: node tools/mkpreviews.mjs <outDir> [framesDir]
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || 'out7';
const framesDir = path.join(ROOT, process.argv[3] || `frames${(outDir.match(/\d+/) || ['7'])[0]}`);
const tl = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'timeline.json'), 'utf8'));
const FPS = tl.fps || 24;
const prev = path.join(ROOT, outDir, 'previews');
fs.mkdirSync(prev, { recursive: true });
for (const f of fs.readdirSync(prev)) if (f.endsWith('.mp4')) fs.unlinkSync(path.join(prev, f));

const mix = path.join(ROOT, 'audio', 'mix.wav');
for (let i = 0; i < tl.scenes.length; i++) {
  const s = tl.scenes[i];
  const t0 = s.t0, dur = s.t1 - s.t0;
  const start = Math.round(t0 * FPS);
  const name = `${String(i + 1).padStart(2, '0')}_${s.id}.mp4`;
  const dst = path.join(prev, name);
  // -t must be an OUTPUT option (after -map) or it never trims the stream.
  execSync(
    `ffmpeg -y -v error -framerate ${FPS} -start_number ${start} -i "${path.join(framesDir, 'f%05d.png')}"` +
    ` -ss ${t0} -i "${mix}" -map 0:v -map 1:a -t ${dur}` +
    ` -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "${dst}"`,
    { stdio: 'inherit' },
  );
  const d = execSync(`ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "${dst}"`).toString().trim();
  console.log(`${name}  scene ${t0}-${s.t1}s  clip ${d}s`);
}
