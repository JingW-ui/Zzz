// Export the current (post-retime) subtitle cards to a readable txt with timing info.
//   node tools/mksubs_txt.mjs [outdir]   (default: out3)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTDIR = process.argv[2] || 'out3';
const subs = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/subs.json'), 'utf8'));
const TL = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/timeline.json'), 'utf8'));
const stageLabel = { title: '片头 · 睡前', transition1: '入睡过渡', dream1: '梦1 果冻湖 · NREM浅睡', dream2: '梦2 修复工厂 · NREM深睡', dream3: '梦3 马戏团/考场/鬼压床 · REM', dream4: '梦4 记忆图书馆', dream5: '梦5 循环过山车', wakeup: '清晨醒来 + 片尾' };

const mmss = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
const lines = [];
lines.push('《Zzz · A Sleepy Adventure / 梦境漫游指南》字幕清单');
lines.push(`来源: v7b 工程时间线 (${TL.duration}s) · 时间为成片绝对时间码，已按实际配音对齐 · 共 ${subs.length} 张卡`);
lines.push('');

let idx = 0;
for (const sc of TL.scenes) {
  const cards = subs.filter((s) => s.start >= sc.t0 - 0.01 && s.start < sc.t1);
  if (!cards.length) continue;
  lines.push('──────────────────────────────────────────────────────────');
  lines.push(`${sc.id} · ${stageLabel[sc.id] || ''}   场景 ${mmss(sc.t0)} – ${mmss(sc.t1)}`);
  lines.push('──────────────────────────────────────────────────────────');
  for (const s of cards) {
    idx++;
    lines.push(`#${String(idx).padStart(2, '0')}  [${mmss(s.start)} – ${mmss(s.end)}]  (${(s.end - s.start).toFixed(1)}s)`);
    lines.push(`     EN  ${s.en}`);
    lines.push(`     CN  ${s.cn}`);
    lines.push('');
  }
}
fs.mkdirSync(path.join(ROOT, OUTDIR), { recursive: true });
fs.writeFileSync(path.join(ROOT, OUTDIR, 'subtitles.txt'), '\ufeff' + lines.join('\r\n') + '\r\n', 'utf8');
console.log(`wrote ${OUTDIR}/subtitles.txt (${idx} cards)`);
