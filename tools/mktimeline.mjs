// Generates public/timeline.json + subs.json + vo.json.
// Scenes declare duration + the transition type INTO them (trans); cards are RELATIVE to their scene.
// v5: total 178 s (< 3 min). Scene durations compressed; each scene's design-time beats
// scale automatically (u = uRaw * DESIGN/dur), so card nominals = old nominal x dur ratio.
//   node tools/mktimeline.mjs
import fs from 'node:fs';
const FPS = 24;

const stageOf = (code, label, waveHz, color, bg) => ({ code, label, waveHz, color, bg });
const SCENES = [
  {
    id: 'title', dur: 16, // was 18/20 — dead tail after the title card trimmed
    stage: stageOf('WAKE', '睡前 · 清醒', 11, '#ffd98a', 'rgba(20,16,40,0.72)'),
  },
  {
    id: 'transition1', dur: 16, trans: 'blink',
    stage: stageOf('N1', '入睡 · 昏昏欲睡', 7, '#9fd8f0', 'rgba(10,26,54,0.72)'),
  },
  {
    id: 'dream1', dur: 16, trans: 'blink', // was 18 — dead tail after the descent trimmed; blink hands off at 15.5
    stage: stageOf('N1–N2', 'NREM · 浅睡', 4.2, '#7fd8f0', 'rgba(8,28,58,0.72)'),
  },
  {
    id: 'dream2', dur: 24, trans: 'blink', // was 28
    stage: stageOf('N3', 'NREM · 深睡', 1.6, '#5aa7d8', 'rgba(4,14,34,0.78)'),
  },
  {
    id: 'dream3', dur: 26, trans: 'glitch', // was 30 — wordless nightmare stretch tightened
    stage: stageOf('REM', '快速眼动 · 梦活跃期', 9.5, '#e08fd8', 'rgba(30,10,44,0.74)'),
  },
  {
    id: 'dream4', dur: 14, trans: 'flash', // was 18 — filing visuals removed; concept card + 100-dreamers carry it
    stage: stageOf('REM', 'REM · 记忆巩固', 8.5, '#b8a0e8', 'rgba(20,12,46,0.74)'),
  },
  {
    id: 'dream5', dur: 19, trans: 'page', // was 21
    stage: stageOf('CYCLE', '睡眠周期 · 循环', 5.5, '#8fd8c8', 'rgba(6,26,40,0.74)'),
  },
  {
    id: 'wakeup', dur: 51, trans: 'shock', // 27 + 24 — backstage gallery pushes the film past 3 min
    stage: stageOf('WAKE', '清晨 · 醒来', 11, '#ffcf9a', 'rgba(30,22,12,0.7)'),
  },
];

const CARDS = [
  // title (18 s) — hook / facts / follow Zzz / title card
  ['title', 0, 2.0, "Every night, your brain puts on a show.", '每晚，你的大脑都会放映一场电影。', 'casual, intrigued'],
  ['title', 2.0, 4.1, "4 to 6 dreams a night.", '每晚 4 到 6 个梦。', 'informative'],
  ['title', 4.1, 6.3, "Most fade by morning.", '大多数天亮就忘。', 'slightly dramatic'],
  ['title', 6.3, 8.6, "Tonight, follow Zzz.", '今晚，跟着 Zzz。', 'warm'],
  ['title', 8.6, 10.8, "A very sleepy little creature.", '一只永远睡不醒的小生物。', 'warm'],
  ['title', 10.8, 13.1, "What are dreams, really?", '看看梦，到底是什么。', 'inviting'],
  // transition1 (16 s) — not shutdown / switch modes / radio / stations / drift / first dream
  ['transition1', 0, 2.3, "Sleep isn't shutting down.", '睡眠，不是关机。', 'calm'],
  ['transition1', 2.3, 4.8, "Your brain just switches modes —", '大脑只是在换台——', 'explanatory'],
  ['transition1', 4.8, 7.1, "Like tuning a radio.", '就像收音机换了个频道。', 'explanatory'],
  ['transition1', 7.1, 9.6, "Each station — a different dream.", '每个台，都是一个梦。', 'curious'],
  ['transition1', 9.6, 12.3, "Drift deeper...", '慢慢沉入更深处——', 'soft'],
  ['transition1', 12.3, 14.8, "The first dream begins.", '第一个梦，开始了。', 'mysterious'],
  // dream1 (18 s) — beats re-paced: the descent outro is ~5 s, no dead air after "deeper"
  ['dream1', 0, 1.9, "Welcome to NREM sleep.", '欢迎来到 NREM 睡眠。', 'friendly'],
  ['dream1', 1.9, 4.0, "Heart rate drops. Muscles relax.", '心率下降，肌肉放松。', 'educational'],
  ['dream1', 4.0, 5.5, "Those glowing shapes?", '那些发光的碎片？', 'playful'],
  ['dream1', 5.5, 7.5, "Today's memories, being sorted.", '是今天的记忆，正在被整理。', 'gentle'],
  ['dream1', 7.5, 9.4, "Keep the good ones. Toss the rest.", '留下好的，扔掉没用的。', 'decisive'],
  ['dream1', 9.6, 11.2, "But this is just the shallow end.", '但这只是浅水区。', 'mysterious'],
  ['dream1', 12.2, 13.8, "Let's go deeper.", '我们往下走。', 'mysterious'],
  // dream2 (24 s)
  ['dream2', 0, 2.6, "Deep sleep. The repair zone.", '深睡，修复工厂。', 'steady'],
  ['dream2', 2.6, 5.3, "Growth hormone clocks in.", '生长激素，开始上班。', 'steady'],
  ['dream2', 5.3, 8.2, "Muscles mended. Bones strengthened.", '肌肉修补，骨骼强化。', 'educational'],
  ['dream2', 8.2, 11.1, "The cleanup crew sweeps out the debris.", '清洁小队，打扫垃圾。', 'steady'],
  ['dream2', 11.1, 13.9, "Out with the waste. In with the growth.", '排出废物，注入生长。', 'educational'],
  ['dream2', 13.9, 16.5, "Woken now? You'd feel groggy.", '这时被叫醒，会昏昏沉沉。', 'humorous'],
  ['dream2', 16.5, 19.0, "That's how deep this is.", '这就是深睡的力量。', 'relatable'],
  ['dream2', 19.0, 21.4, "But deep sleep can't last forever.", '但深睡不会永远持续。', 'transition'],
  ['dream2', 21.4, 24, "Something strange is stirring.", '奇怪的东西，正在苏醒。', 'suspenseful'],
  // dream3 (26 s) — nightmare beats tightened; only the punchline narrates
  ['dream3', 0, 1.9, "Now something weird happens.", '接下来，奇怪的事发生了。', 'suspenseful'],
  ['dream3', 1.9, 3.9, "Welcome to REM sleep.", '欢迎来到 REM 睡眠。', 'energetic'],
  ['dream3', 3.9, 6.1, "Random signals fire in the dark.", '随机信号，在黑暗中炸开。', 'energetic'],
  ['dream3', 6.1, 8.4, "Your visual cortex stitches a story.", '视觉皮层把它们缝成故事。', 'amused'],
  ['dream3', 8.4, 10.7, "A surprise exam at your middle school.", '初中母校，突然宣布考试。', 'dread'],
  ['dream3', 10.7, 13.4, "Cramming for gaokao — with college classmates.", '备战高考，同桌却是大学同学。', 'absurd'],
  ['dream3', 13.4, 15.4, "Your teeth start falling out.", '牙齿开始往下掉。', 'nightmare'],
  ['dream3', 21.5, 25.0, "Real feelings. Zero logic.", '感觉真实，逻辑全无。', 'amused'],
  // dream4 (14 s) — three cards: replay bridge / long-term memory / similar dreams
  ['dream4', 0.9, 3.2, "While you dream, your brain replays the day.", '做梦时，大脑在重放这一天。', 'warm'],
  ['dream4', 4.3, 7.7, "Skills, facts, feelings — locked into long-term memory.", '技能、知识、情绪——存进长期记忆。', 'informative'],
  ['dream4', 8.5, 11.9, "People who live the same life dream similar dreams.", '生活在相似环境里的人，会做相似的梦。', 'curious'],
  // dream5 (19 s)
  ['dream5', 0, 2.7, "One cycle: about 90 minutes.", '一个周期，约 90 分钟。', 'rhythmic'],
  ['dream5', 2.7, 6.3, "REM grows longer all night.", '整晚 REM 越来越长。', 'rhythmic'],
  ['dream5', 6.3, 8.7, "A whole season of stories,", '一整季的故事，荒诞又美丽。', 'dramatic'],
  ['dream5', 8.7, 11.6, "Sometimes you almost surface.", '有时你会差点醒过来。', 'playful'],
  ['dream5', 11.6, 14.5, "before your alarm goes off.", '都在闹钟响起之前。', 'dramatic'],
  ['dream5', 14.5, 19, "Almost.", '差不多。', 'deadpan'],
  // wakeup (27 s)
  ['wakeup', 0, 2.9, "BRRING! Zzz wakes up.", '闹钟响了！Zzz 醒来。', 'energetic'],
  ['wakeup', 2.9, 5.6, "Five more minutes...", '再睡五分钟……', 'sleepy'],
  ['wakeup', 5.6, 8.5, "The alarm rings again.", '闹钟又响了。', 'firm'],
  ['wakeup', 8.7, 13.3, "Dreams fade fast. Catch them.", '梦会很快消逝，记得抓住它。', 'warm'],
  ['wakeup', 13.3, 16.0, "Teens need 8 to 10 hours.", '青少年需要 8 到 10 小时。', 'caring'],
  ['wakeup', 16.0, 18.7, "Don't skip it.", '别跳过它。', 'firm'],
  ['wakeup', 18.7, 21.4, "Tonight, your brain builds another world.", '今夜，大脑又会为你造一个世界。', 'warm'],
  ['wakeup', 21.4, 24.5, "Wish you a good sleep, every night.", '愿你每晚，都睡个好觉。', 'soft'],
];

// ---- scenes with absolute windows
const S = [];
let t = 0;
for (const { id, dur, trans, stage } of SCENES) {
  S.push({ id, trans, stage, t0: t, t1: t + dur });
  t += dur;
}
S.forEach((s, i) => { s.idx = i; });
const sceneById = Object.fromEntries(S.map((s) => [s.id, s]));

fs.writeFileSync(new URL('../public/timeline.json', import.meta.url),
  JSON.stringify({ fps: FPS, bpm: 96, duration: t, scenes: S }, null, 1));

const SUBS = CARDS.map(([id, a, b, en, cn]) => {
  const sc = sceneById[id];
  return { start: sc.t0 + a, end: sc.t0 + b, en, cn };
});
fs.writeFileSync(new URL('../public/subs.json', import.meta.url), JSON.stringify(SUBS, null, 1));

const VO = CARDS.map(([id, a, b, en, cn, mood]) => {
  const sc = sceneById[id];
  return { start: sc.t0 + a, end: sc.t0 + b, text: en, mood, voice: 'bm_george' };
});
fs.writeFileSync(new URL('../public/vo.json', import.meta.url), JSON.stringify(VO, null, 1));

console.log(`timeline.json + subs.json + vo.json written. duration ${t} s, ${S.length} scenes, ${SUBS.length} cards`);
console.log('scene windows:', S.map((s) => `${s.id} ${s.t0}-${s.t1}`).join(', '));
