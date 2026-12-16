/* dream3.js — 梦3《倒立马戏团》 · REM  (film t 72–98 s, design u 0–26 s, 1:1)
 * circus (0–8.9):     spring-cannon in; REM saturation pop; the clock-monster does a lap;
 *                     random signal bolts pop in the dark; the cortex stitches them into a story.
 * classroom (8.9–16.4): the impossible exam — 初中母校 blackboard, gaokao countdown flipping
 *                     -3/-2/-1/0 天 with chalk dust, elephant deskmate + 大学同学 tags, the
 *                     clock-monster returns as proctor (监考老师 tag, stays saturated while the
 *                     colours drain), REAL molars fall out and pile on the desk, paper rain,
 *                     desks buried under textbook stacks and loose papers.
 * teeth wipe (16.0–17.0): molars rain down and swallow the whole screen, then fade to
 *                     reveal the bedroom forming behind them.
 * bedroom (16.5–20.9): sleep paralysis — real room set (wardrobe + door), blanket, chest
 *                     monster pressing, the corner shadow glimpsed three times (17.5/18.5/19.5),
 *                     dread deepens wordlessly.
 * lunge (20.4):       the shadow lunges (red flash + speed lines); wings pop 21.0, break-free
 *                     flash; then the TESSERACT (Interstellar nod): the circus dissolves and
 *                     Zzz hangs weightless in a deep-blue void filled with stacked copies of
 *                     HIS OWN bedroom (time laid out as space) — warm window light vs cold
 *                     bulk, amber world-lines drifting between the slices, dust in the shafts.
 *                     The lattice pushes slowly in (21.6-23.9), Zzz reaches for one room and a
 *                     book tips off its shelf (24.0), then the whole lattice pulls back until
 *                     he is a tiny figure in a glowing memory-core (25.2+) — flash into dream4.
 * VO (film-local): 0–1.8 奇怪的事 · 1.9–3.9 欢迎REM · 4.0–6.4 随机信号 · 6.4–8.9 缝成故事 ·
 * 8.9–11.2 初中母校 · 11.2–13.9 同桌大学同学 · 13.9–16.0 牙齿掉 · 21.4–23.9 感觉真实逻辑全无
 * NOTE: every V.ink/V.fill alpha must be > 0 (p5.brush treats alpha 0 as FULL opacity).
 */
(function () {
  const E = V.E;
  const C = {
    bgTop: '#2a1140', bgMid: '#471a5e', bgBot: '#1c1030',
    ink: '#1c0f2e',
    mag: '#e060a8', org: '#ff9a4a', yel: '#ffd98a', teal: '#3ad8c8', red: '#e05050',
    tent1: '#e060a8', tent2: '#ffd98a',
    gold: '#ffd98a', goldEdge: '#a5813a',
    goo: '#120820',
    elephant: '#f0a0c8',
    board: '#2a4a3a', wood: '#8a5a3a', chalk: '#e8e4d8',
    room: '#0c0a1c', blanket: '#3a5a8a',
    shadow: '#0d0618',
  };
  const CX = 960, CY = 540;
  const CN = 'LXGW WenKai,KaiTi';

  const glow = (key, col) => V.gfx('d3_glow_' + key, 240, 240, (ctx) => {
    const g = ctx.createRadialGradient(120, 120, 6, 120, 120, 120);
    g.addColorStop(0, col.replace('A', '0.85'));
    g.addColorStop(0.45, col.replace('A', '0.3'));
    g.addColorStop(1, col.replace('A', '0'));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 240, 240);
  });

  const BOLTS = [0, 1, 2, 3, 4, 5, 6].map((k) => {
    const h = (a) => V.hash(k * 13.7 + a);
    return {
      x: 380 + h(1) * 1160, y: 230 + h(2) * 380,
      col: [C.teal, C.yel, C.mag, C.org][k % 4],
      at: 4.0 + k * 0.3,
    };
  });

  function boltDraw(b, alpha, fresh) {
    const rot = (V.hash(b.x * 0.11 + 3) - 0.5) * 1.3;
    const pts = [];
    let px = 0, py = -34;
    for (let q = 0; q <= 5; q++) {
      pts.push([b.x + px, b.y + py]);
      px += (q % 2 ? -1 : 1) * (15 + V.hash(b.y * 0.07 + q) * 15);
      py += 15;
    }
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const rp = pts.map(([qx, qy]) => [b.x + (qx - b.x) * cs - (qy - b.y) * sn, b.y + (qx - b.x) * sn + (qy - b.y) * cs]);
    V.ink(rp, { w: 2.6, color: b.col, alpha, seed: Math.round(b.x) % 97, taper: [3, 3], wob: 0.3 });
    V.dot(b.x, b.y - 30, 3.6, b.col, { alpha: alpha * 0.9, seed: 1 + Math.round(b.y) % 50 });
    if (fresh > 0.01) { // spawn flash ring
      const fr = 14 + (1 - fresh) * 30;
      V.ink(V.ellipsePts(b.x, b.y - 20, fr, fr * 0.9, 16), { w: 1.6, color: b.col, alpha: fresh * 0.8, closed: true, seed: 40, taper: [8, 8] });
    }
  }

  function bunting(u, a = 1) {
    if (a <= 0.02) return; // alpha 0 renders FULL in p5.brush
    V.ink([[0, 96], [480, 178], [960, 196], [1440, 172], [1920, 88]], { w: 2, color: C.ink, alpha: 0.9 * a, seed: 5, smooth: true, taper: [6, 6] });
    for (let i = 0; i < 12; i++) {
      const q = (i + 0.5) / 12;
      const x = q * 1920;
      const y = 96 + Math.sin(q * Math.PI) * 100 - 4;
      const sway = Math.sin(u * 2.2 + i) * 7;
      V.push();
      V.translate(x + sway, y + 20);
      V.rotate(Math.sin(u * 2.2 + i * 1.3) * 0.1);
      V.fill([[-26, -20], [26, -20], [0, 24]], { color: i % 2 ? C.tent2 : C.tent1, alpha: 0.95 * a, flat: true, seed: 10 + i });
      V.ink([[-26, -20], [26, -20], [0, 24]], { w: 1, color: C.ink, alpha: 0.85 * a, seed: 20 + i, closed: true, taper: [4, 4] });
      V.pop();
    }
  }

  function elephantAt(x, y, earRot, alpha) {
    if (alpha <= 0.02) return;
    const g = glow('ele', 'rgba(240,160,200,A)');
    V.blit(g, x - 110, y - 110, 220, 220, { alpha: 0.4 * alpha, blend: 'screen' });
    V.push();
    V.translate(x, y);
    V.fill(V.ellipsePts(0, 0, 74, 52, 18), { color: C.elephant, alpha, flat: true, seed: 31, smooth: true });
    V.ink(V.ellipsePts(0, 0, 74, 52, 18), { w: 1.3, color: C.ink, alpha: 0.9 * alpha, seed: 32, smooth: true, closed: true, taper: [6, 6] });
    V.push();
    V.translate(-46, -22);
    V.rotate(earRot);
    V.fill(V.ellipsePts(0, 0, 30, 38, 14), { color: '#e286b0', alpha, flat: true, seed: 33, smooth: true });
    V.ink(V.ellipsePts(0, 0, 30, 38, 14), { w: 1.1, color: C.ink, alpha: 0.85 * alpha, seed: 34, smooth: true, closed: true, taper: [5, 5] });
    V.pop();
    V.ink(V.arcPts(58, 8, 30, 30, -Math.PI * 0.15, Math.PI * 0.55, 10), { w: 5.5, color: C.elephant, alpha, seed: 35, smooth: true, taper: [6, 10] });
    V.ink(V.arcPts(58, 8, 30, 30, -Math.PI * 0.15, Math.PI * 0.55, 10), { w: 1, color: C.ink, alpha: 0.7 * alpha, seed: 36, smooth: true, taper: [4, 4] });
    V.dot(30, -18, 4, C.ink, { alpha, seed: 37 });
    V.pop();
  }

  function elephantFly(u, alpha, at) {
    if (alpha <= 0.02) return;
    const p = V.prog(u, at, 2.2);
    if (p <= 0 || p >= 1) return;
    const x = V.lerp(-180, 2080, E.io2(p));
    const y = 260 + Math.sin(p * Math.PI * 3) * 46;
    elephantAt(x, y, Math.sin(u * 9) * 0.5, alpha);
    for (let q = 1; q <= 6; q++) {
      V.dot(x - q * 46 - 60, y - 6 + Math.sin(p * 9 - q) * 18, 5 - q * 0.6, C.yel, { alpha: (1 - q / 7) * 0.8 * alpha, seed: 30 + q });
    }
  }

  // circus-only alarm clock: hands spin wildly while the circus owns the stage, gone for
  // classroom/bedroom (the countdown blackboard owns time there), back with the finale
  function backClock(u, alpha) {
    if (alpha <= 0.02) return;
    const x = 330, y = 280, r = 88;
    const g = glow('clk', 'rgba(255,217,138,A)');
    V.blit(g, x - 130, y - 130, 260, 260, { alpha: 0.35 * alpha, blend: 'screen' });
    V.fill(V.ellipsePts(x, y, r, r, 22), { color: '#fdf3dc', alpha, flat: true, seed: 50 });
    V.ink(V.ellipsePts(x, y, r, r, 22), { w: 2.2, color: C.ink, alpha: 0.9 * alpha, seed: 51, closed: true, taper: [6, 6] });
    for (const bx of [x - 44, x + 44]) {
      V.fill(V.ellipsePts(bx, y - r - 12, 20, 16, 10), { color: C.gold, alpha, flat: true, seed: bx });
      V.ink(V.ellipsePts(bx, y - r - 12, 20, 16, 10), { w: 1.1, color: C.ink, alpha: 0.85 * alpha, seed: bx + 1, closed: true, taper: [4, 4] });
    }
    for (let q = 0; q < 12; q++) {
      const a = (q / 12) * Math.PI * 2;
      V.ink([[x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82], [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92]],
        { w: 1.6, color: C.ink, alpha: 0.8 * alpha, seed: 60 + q, taper: [2, 2] });
    }
    const mh = -u * 4.2, hh = -u * 0.5;
    V.ink([[x, y], [x + Math.cos(mh) * r * 0.72, y + Math.sin(mh) * r * 0.72]], { w: 2.6, color: C.ink, alpha, seed: 75, taper: [3, 4] });
    V.ink([[x, y], [x + Math.cos(hh) * r * 0.5, y + Math.sin(hh) * r * 0.5]], { w: 3.4, color: C.ink, alpha, seed: 76, taper: [3, 4] });
    V.dot(x, y, 5, C.red, { alpha, seed: 77 });
  }

  function upsideHouse(u, alpha) {
    if (alpha <= 0.02) return;
    const x = 1560, y = 300;
    const wob = Math.sin(u * 3.1) * 0.06 * (u > 2.7 ? 1 : 0.3);
    V.push();
    V.translate(x, y);
    V.rotate(Math.PI + wob);
    V.fill([[-80, 0], [80, 0], [80, 120], [-80, 120]], { color: '#c46ad0', alpha, flat: true, seed: 40 });
    V.ink([[-80, 0], [80, 0], [80, 120], [-80, 120]], { w: 1.3, color: C.ink, alpha: 0.9 * alpha, closed: true, seed: 41 });
    V.fill([[-96, 0], [96, 0], [0, -78]], { color: '#e060a8', alpha, flat: true, seed: 42 });
    V.ink([[-96, 0], [96, 0], [0, -78]], { w: 1.3, color: C.ink, alpha: 0.9 * alpha, closed: true, seed: 43 });
    V.fill([[-26, 40], [26, 40], [26, 92], [-26, 92]], { color: C.yel, alpha: 0.9 * alpha, flat: true, seed: 44 });
    V.ink([[-26, 40], [26, 40], [26, 92], [-26, 92]], { w: 1, color: C.ink, alpha: 0.8 * alpha, seed: 45 });
    V.pop();
  }

  function monsterAt(u, alpha, x, y, sc = 1, lunge = false) {
    if (alpha <= 0.02) return;
    const bob = Math.abs(Math.sin(u * 6)) * 6;
    V.push();
    V.translate(x, y - bob * sc);
    V.scale(sc, sc);
    // little tail curling behind
    V.ink(V.arcPts(-44, 20, 14, 12, Math.PI * 0.2, Math.PI * 1.1, 8), { w: 2.4, color: C.ink, alpha: 0.85 * alpha, seed: 97, smooth: true, taper: [4, 6] });
    for (const lx of [-24, 24]) {
      V.ink([[lx, 34], [lx + Math.sin(u * 6 + lx) * 8, 52]], { w: 3.2, color: C.ink, alpha, seed: lx, taper: [3, 3] });
    }
    V.fill(V.ellipsePts(0, 0, 46, 46, 18), { color: '#fdf3dc', alpha, flat: true, seed: 80 });
    V.ink(V.ellipsePts(0, 0, 46, 46, 18), { w: 2, color: C.ink, alpha: 0.95 * alpha, seed: 81, closed: true, taper: [5, 5] });
    for (const bx of [-30, 30]) {
      V.fill(V.ellipsePts(bx, -46, 15, 12, 10), { color: C.gold, alpha, flat: true, seed: 82 + bx });
      V.ink(V.ellipsePts(bx, -46, 15, 12, 10), { w: 1.2, color: C.ink, alpha: 0.9 * alpha, seed: 83 + bx, closed: true, taper: [3, 3] });
    }
    // two stubby horns
    for (const hx of [-12, 12]) {
      V.fill([[-4, -52], [4, -52], [3, -62], [-3, -62]], { color: '#fdf3dc', alpha, flat: true, seed: 98 + hx });
      V.ink([[-4, -52], [-3, -62], [3, -62], [4, -52]], { w: 1, color: C.ink, alpha: 0.85 * alpha, closed: true, seed: 99 + hx });
    }
    if (lunge) {
      V.fill(V.ellipsePts(0, 22, 30, 17, 12), { color: '#3a1020', alpha, flat: true, seed: 95 });
      for (let q = -2; q <= 2; q++) {
        V.fill([[q * 11 - 5, 8], [q * 11 + 5, 8], [q * 11, 18]], { color: '#fdf3dc', alpha, flat: true, seed: 96 + q });
      }
    } else {
      V.ink([[-26, 8], [-14, 16], [-2, 8], [10, 16], [22, 8]], { w: 1.6, color: C.ink, alpha, seed: 84, smooth: true, taper: [3, 3] });
    }
    for (const ex of [-16, 16]) {
      V.fill(V.ellipsePts(ex, -10, 10, 11, 10), { color: '#ffffff', alpha, flat: true, seed: 85 + ex });
      V.ink(V.ellipsePts(ex, -10, 10, 11, 10), { w: 1, color: C.ink, alpha: 0.85 * alpha, seed: 86 + ex, closed: true, taper: [3, 3] });
      V.dot(ex + 3, -9, 3.4, C.ink, { alpha, seed: 87 + ex });
    }
    V.ink([[-44, 4], [-66, -6 + Math.sin(u * 7) * 8]], { w: 3.4, color: C.ink, alpha, seed: 90, taper: [3, 3] });
    V.ink([[44, 4], [66, -6 - Math.sin(u * 7) * 8]], { w: 3.4, color: C.ink, alpha, seed: 91, taper: [3, 3] });
    V.pop();
  }

  function blackboard(u, alpha, pop) {
    const bx = 500, by = 250, bw = 560, bh = 300;
    V.push();
    V.translate(bx + bw / 2, by + bh / 2);
    V.scale(pop, pop);
    V.translate(-(bx + bw / 2), -(by + bh / 2));
    V.fill([[bx, by], [bx + bw, by], [bx + bw, by + bh], [bx, by + bh]], { color: C.board, alpha, flat: true, seed: 150 });
    V.ink([[bx, by], [bx + bw, by], [bx + bw, by + bh], [bx, by + bh]], { w: 3, color: C.wood, alpha: 0.95 * alpha, closed: true, seed: 151 });
    V.text('距离高考还有', bx + 40, by + 84, 44, { font: CN, weight: 'bold', color: C.chalk, alpha: 0.95 * alpha });
    const flip = Math.min(3, Math.floor(V.prog(u, 9.0, 3.2) * 4));
    const nums = ['-3 天', '-2 天', '-1 天', '0 天!'];
    V.text(nums[flip], bx + 380, by + 92, 58, { font: CN, weight: 'bold', color: flip >= 3 ? '#ff5a5a' : '#ff9a9a', alpha: 0.95 * alpha });
    V.ink([[bx + 370, by + 110], [bx + 520, by + 110]], { w: 2, color: '#ff9a9a', alpha: 0.7 * alpha, seed: 152, taper: [4, 4] });
    // chalk dust puff each time the countdown flips
    for (const ft of [9.8, 10.6, 11.4]) {
      const q = V.prog(u, ft, 0.35);
      if (q > 0 && q < 1) {
        for (let d = 0; d < 4; d++) {
          V.dot(bx + 388 + (d - 1.5) * 14 + Math.sin(ft + d) * 5, by + 88 - q * 18, 2.6 * (1 - q), C.chalk, { alpha: 0.7 * (1 - q) * alpha, seed: 155 + d });
        }
      }
    }
    V.text('π = 3.1415926…', bx + 40, by + 170, 38, { font: CN, weight: 'bold', color: C.chalk, alpha: 0.85 * alpha });
    V.text('x² + 猫² = 高考²', bx + 40, by + 240, 38, { font: CN, weight: 'bold', color: C.chalk, alpha: 0.85 * alpha });
    const rev = E.io2(V.prog(u, 10.2, 1.4)) * alpha;
    if (rev > 0.01) {
      const pts = [[bx + 40, by + 196], [bx + 300, by + 186], [bx + 470, by + 200], [bx + 300, by + 258], [bx + 120, by + 252]];
      V.ink(pts, { w: 1.4, color: C.gold, alpha: 0.9 * alpha, seed: 130, reveal: rev, smooth: true, taper: [8, 8], wob: 0.7 });
    }
    V.pop();
  }

  function desk(u, alpha, x, pop) {
    V.push();
    V.translate(x, 830);
    V.scale(pop, pop);
    V.translate(-x, -830);
    V.fill([[x - 110, 760], [x + 110, 760], [x + 110, 780], [x - 110, 780]], { color: C.wood, alpha, flat: true, seed: x });
    V.ink([[x - 110, 760], [x + 110, 760], [x + 110, 780], [x - 110, 780]], { w: 1.6, color: C.ink, alpha: 0.9 * alpha, closed: true, seed: x + 1 });
    for (const lx of [-84, 84]) {
      V.ink([[x + lx, 780], [x + lx, 834]], { w: 4.5, color: C.wood, alpha: 0.95 * alpha, seed: x + lx, taper: [3, 3] });
    }
    V.pop();
  }

  // every desk is buried under exam-nightmare clutter: a stack of textbooks + loose papers
  function deskClutter(x, alpha, pop, kind) {
    if (alpha <= 0.02 || pop <= 0.01) return;
    const bo = kind === 1 ? 40 : -52, po = kind === 1 ? -52 : 48;
    V.push();
    V.translate(x, 0);
    V.scale(Math.max(0.01, pop), Math.max(0.01, pop));
    for (let b = 0; b < 3; b++) { // textbook stack
      V.push();
      V.translate(bo + (b % 2 ? 5 : 0), 752 - b * 11);
      V.rotate((b % 2 ? 1 : -1) * 0.045);
      V.fill([[-30, -5], [30, -5], [30, 6], [-30, 6]], { color: ['#8a4a6a', '#3a6ea0', '#c88a3a'][b], alpha: 0.95 * alpha, flat: true, seed: 410 + b });
      V.ink([[-30, -5], [30, -5], [30, 6], [-30, 6]], { w: 1, color: C.ink, alpha: 0.8 * alpha, closed: true, seed: 413 + b });
      V.ink([[-24, 1], [24, 1]], { w: 0.8, color: '#f6f1e2', alpha: 0.5 * alpha, seed: 416 + b });
      V.pop();
    }
    for (let pI = 0; pI < 4; pI++) { // loose exam papers
      V.push();
      V.translate(po + pI * 7, 753 - pI * 5);
      V.rotate((pI - 1.5) * 0.12);
      V.fill([[-26, -17], [26, -17], [26, 17], [-26, 17]], { color: '#f6f1e2', alpha: 0.94 * alpha, flat: true, seed: 420 + pI });
      V.ink([[-26, -17], [26, -17], [26, 17], [-26, 17]], { w: 0.9, color: '#b8ac90', alpha: 0.7 * alpha, closed: true, seed: 423 + pI });
      for (let q = 0; q < 3; q++) V.ink([[-16, -7 + q * 8], [16, -8 + q * 8]], { w: 0.7, color: '#b8ac90', alpha: 0.45 * alpha, seed: 426 + pI * 3 + q });
      V.pop();
    }
    V.pop();
  }

  function gradCap(u, alpha, x, y, sc) {
    V.push();
    V.translate(x, y);
    V.scale(sc, sc);
    V.fill([[0, -8], [44, -20], [0, -32], [-44, -20]], { color: '#1c1826', alpha, flat: true, seed: 160 });
    V.ink([[0, -8], [44, -20], [0, -32], [-44, -20]], { w: 1.2, color: C.ink, alpha: 0.9 * alpha, closed: true, seed: 161 });
    V.ink([[0, -20], [0, 4]], { w: 1.6, color: C.gold, alpha, seed: 162, taper: [3, 3] });
    V.dot(0, 6, 3, C.gold, { alpha, seed: 163 });
    V.pop();
  }

  // dream-tag pinned above a head ("大学同学", "监考老师" — same visual language)
  function dreamTag(alpha, x, y, pop, text) {
    if (alpha <= 0.02 || pop <= 0.01) return;
    V.push();
    V.translate(x, y);
    V.rotate(Math.sin(V.T * 1.7 + x) * 0.05);
    V.scale(Math.max(0.01, pop), Math.max(0.01, pop));
    const tw = text.length > 4 ? 62 : 52;
    V.fill([[-tw, -16], [tw, -16], [tw, 16], [-tw, 16]], { color: '#f6f1e2', alpha, flat: true, seed: 260 + x });
    V.ink([[-tw, -16], [tw, -16], [tw, 16], [-tw, 16]], { w: 1.2, color: C.ink, alpha: 0.9 * alpha, closed: true, seed: 261 + x });
    V.text(text, 0, 11, 21, { font: CN, weight: 'bold', color: '#3a2a4a', align: 'center', alpha: 0.95 * alpha });
    V.ink([[0, 16], [0, 27]], { w: 1.4, color: C.ink, alpha: 0.8 * alpha, seed: 262 + x, taper: [3, 3] });
    V.pop();
  }

  // a proper molar: crown + two roots
  function toothDraw(x, y, sc, alpha, rot) {
    if (alpha <= 0.02) return;
    V.push();
    V.translate(x, y);
    V.rotate(rot);
    V.scale(sc, sc);
    const pts = [[-9, -9], [0, -12], [9, -9], [10, -2], [6, 3], [5, 12], [1, 5], [-1, 5], [-5, 12], [-6, 3], [-10, -2]];
    V.fill(pts, { color: '#fdf8ec', alpha, flat: true, seed: 250, smooth: true });
    V.ink(pts, { w: 1, color: '#b8ac90', alpha: 0.85 * alpha, closed: true, seed: 251, smooth: true });
    V.ink([[-6, -8], [0, -10], [6, -8]], { w: 0.9, color: '#e8dcc4', alpha: 0.8 * alpha, seed: 252, smooth: true, taper: [3, 3] });
    V.pop();
  }

  function paperRain(u, alpha) {
    for (let i = 0; i < 10; i++) {
      const h1 = V.hash(i * 7.7), h2 = V.hash(i * 3.3 + 9);
      const at = 12.5 + h1 * 1.4;
      const p = (u - at) / 3.0;
      if (p <= 0 || p >= 1) continue;
      const x = 200 + h2 * 1600 + Math.sin(u * 2 + i) * 40;
      const y = -60 + p * 1150;
      V.push();
      V.translate(x, y);
      V.rotate(Math.sin(u * 3 + i * 2) * 0.55);
      const cURL = Math.sin(u * 4 + i) * 3;
      V.fill([[-34, -24 + cURL], [34, -24 - cURL], [34, 24], [-34, 24]], { color: '#f6f1e2', alpha: 0.92 * alpha, flat: true, seed: 170 + i });
      V.ink([[-34, -24 + cURL], [34, -24 - cURL], [34, 24], [-34, 24]], { w: 1, color: '#b8ac90', alpha: 0.7 * alpha, seed: 171 + i, closed: true, taper: [4, 4] });
      for (let q = 0; q < 3; q++) {
        V.ink([[-22, -10 + q * 12], [22, -12 + q * 12]], { w: 0.8, color: '#b8ac90', alpha: 0.5 * alpha, seed: 172 + i * 3 + q, taper: [3, 3] });
      }
      V.pop();
    }
  }

  function bedroomSet(alpha) {
    if (alpha <= 0.02) return;
    V.with2d((ctx) => {
      ctx.fillStyle = 'rgba(6,4,16,' + (0.55 * alpha).toFixed(3) + ')';
      ctx.fillRect(0, 0, V.W, V.H);
    });
    V.push();
    V.translate(300, 240);
    V.scale(alpha, alpha);
    V.fill([[-90, -110], [90, -110], [90, 110], [-90, 110]], { color: '#141026', alpha: 0.95, flat: true, seed: 180 });
    V.ink([[-90, -110], [90, -110], [90, 110], [-90, 110]], { w: 3, color: '#241c3c', alpha: 0.9, seed: 181 });
    V.ink([[0, -110], [0, 110]], { w: 3, color: '#241c3c', alpha: 0.9, seed: 182 });
    V.dot(-28, -30, 34, '#d8d4e8', { alpha: 0.8, seed: 183 });
    V.dot(-40, -42, 6, '#c0bcd8', { alpha: 0.7, seed: 184 });
    V.pop();
    V.push();
    V.translate(1700, 430);
    V.scale(alpha, alpha);
    V.fill([[-80, -180], [80, -180], [80, 180], [-80, 180]], { color: '#171226', alpha: 0.95, flat: true, seed: 185 });
    V.ink([[-80, -180], [80, -180], [80, 180], [-80, 180]], { w: 3, color: '#241c3c', alpha: 0.9, seed: 186 });
    V.dot(48, 10, 6, '#3a3050', { alpha: 0.9, seed: 187 });
    V.pop();
  }

  function shadowAt(alpha, x, y, sc, mouth = 0) {
    if (alpha <= 0.02) return;
    V.push();
    V.translate(x, y);
    V.scale(sc, sc);
    const pts = V.ellipsePts(0, 0, 70, 100, 16).map(([px, py]) => [px + (V.noise2(px * 0.05, py * 0.05) - 0.5) * 30, py]);
    V.fill(pts, { color: C.shadow, alpha: 0.9 * alpha, flat: true, seed: 190, smooth: true });
    const blink = V.hash(Math.floor(V.T * 3)) > 0.12 ? 1 : 0.15;
    V.dot(-16, -26, 6, '#f2ecd8', { alpha: 0.95 * alpha * blink, seed: 191 });
    V.dot(18, -26, 6, '#f2ecd8', { alpha: 0.95 * alpha * blink, seed: 192 });
    if (mouth > 0.01) { // lunging: gaping dark mouth with white teeth (echoes the teeth gag)
      V.fill(V.ellipsePts(0, 26, 26, 14 * mouth, 10), { color: '#3a1020', alpha, flat: true, seed: 194, smooth: true });
      for (let q = -2; q <= 2; q++) {
        V.fill([[q * 10 - 4, 16], [q * 10 + 4, 16], [q * 10, 16 + 8 * mouth]], { color: '#fdf3dc', alpha, flat: true, seed: 196 + q });
      }
    }
    V.pop();
  }

  const SC = (V.scenes.dream3 = {});
  SC.cam = function (t, u) {
    // nightmare language, halved: gentle punch-ins on the teeth and the lunge (both z>1,
    // never any black edges), plus the finale swirl
    const teeth = 0.1 * E.io2(V.prog(u, 14.2, 2.2)) * (1 - V.prog(u, 16.4, 1.2));
    const lunge = 0.12 * E.io2(V.prog(u, 20.4, 0.7)) * (1 - V.prog(u, 21.2, 0.8));
    const swirl = 0.12 * E.io2(V.prog(u, 21.4, 3.6));
    const z = 1.0 + teeth + lunge + swirl;
    const y = 540 - teeth * 120 - swirl * 60;
    return { x: 960, y, z };
  };

  SC.draw = function (t, uRaw, meta) {
    const u = uRaw * (26 / Math.max(1, meta.t1 - meta.t0)); // design 26 s — 1:1 with film
    const jt = V.hash(Math.floor(t * 12));
    const inRoom = u >= 16.5 && u < 21.2;
    const lunging = u >= 20.4 && u < 21.0;
    const jAmp = lunging ? 18 : inRoom ? 0 : u >= 21.2 ? 0 : 6; // the tesseract is STILL
    const jx = (V.hash(jt * 91.7) - 0.5) * jAmp, jy = (V.hash(jt * 45.3) - 0.5) * jAmp;
    // the Tesseract: reveal -> slow push -> crane pull-back (all in-world scaling, camera stays put)
    const tzIn = u >= 21.2;
    const reveal = E.io2(V.prog(u, 21.4, 0.8));
    const pushK = E.io2(V.prog(u, 21.6, 2.3));
    const pullK = E.io2(V.prog(u, 23.9, 2.0));
    const lsc = (1.16 - 0.16 * pushK) * (1 - 0.30 * pullK);
    const circusA = 1 - E.io2(V.prog(u, 21.0, 0.6)); // the circus dissolves under the break-free flash
    // the alarm clock only owns the circus stage: gone for classroom/bedroom, back at the finale
    const clockA = u < 8.9 ? 1 : u < 9.4 ? 1 - E.io2(V.prog(u, 8.9, 0.5)) : u < 21.4 ? 0 : E.io2(V.prog(u, 21.4, 0.5));

    V.bake('d3_bg', () => {
      V.bg(C.bgTop);
      V.gradient([[0, C.bgTop], [0.5, C.bgMid], [1, C.bgBot]], 90);
      V.with2d((ctx) => {
        for (const [x, y, r, col] of [[300, 700, 260, '#5e2478'], [1600, 640, 300, '#3a1454'], [960, 900, 380, '#4c1c66']]) {
          const g = ctx.createRadialGradient(x, y, 10, x, y, r);
          g.addColorStop(0, col + 'cc');
          g.addColorStop(1, col + '00');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        }
      });
    });

    V.push();
    V.translate(jx, jy);

    // tesseract void: deep-blue space replacing the purple circus bg as the reveal ramps in
    if (reveal > 0.01) {
      V.with2d((ctx) => {
        const g = ctx.createRadialGradient(960, 540, 120, 960, 540, 1250);
        g.addColorStop(0, 'rgba(24,40,78,0.96)');
        g.addColorStop(1, 'rgba(5,10,22,0.98)');
        ctx.globalAlpha = reveal;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, V.W, V.H);
        ctx.globalAlpha = 1;
      });
    }

    V.push();
    if (tzIn) { // push/pull dolly done in-world — the camera itself never moves
      V.translate(CX, CY);
      V.scale(lsc, lsc);
      V.translate(-CX, -CY);
    }
    const swFade = circusA;

    // circus ring
    if (swFade > 0.02) {
    V.push();
    V.translate(960, 1010);
    for (let q = 0; q < 5; q++) {
      const rr = 760 - q * 34;
      V.ink(V.arcPts(0, 0, rr, rr * 0.24, Math.PI + 0.12, Math.PI * 2 - 0.12, 26),
        { w: 4.5 - q * 0.4, color: q % 2 ? '#fdf3dc' : C.mag, alpha: (0.85 - q * 0.08) * swFade, seed: 100 + q, taper: [10, 10] });
    }
    V.pop();
    }

    bunting(u, circusA);
    backClock(u, clockA * circusA);
    upsideHouse(u, circusA);
    elephantFly(u, circusA, 1.6);

    // spring cannon (entry)
    if (u < 1.8) {
      const comp = 1 - E.io3(V.prog(u, 0.12, 0.4));
      const ext = E.out3(V.prog(u, 0.55, 0.45));
      const top = 1010 - (60 + comp * 90 + ext * 150);
      V.fill(V.ellipsePts(300, 1010, 90, 26, 14), { color: '#5e2478', alpha: 1, flat: true, seed: 110 });
      V.ink(V.ellipsePts(300, 1010, 90, 26, 14), { w: 1.4, color: C.ink, alpha: 0.9, seed: 111, closed: true, taper: [5, 5] });
      const coil = [];
      for (let q = 0; q <= 8; q++) coil.push([300 + (q % 2 ? -44 : 44), 1010 - (q / 8) * (1010 - top)]);
      V.ink(coil, { w: 3.6, color: C.teal, alpha: 0.95, seed: 112, smooth: true, taper: [4, 4] });
      V.fill([[240, top - 26], [360, top - 26], [360, top], [240, top]], { color: C.mag, alpha: 0.95, flat: true, seed: 113 });
      V.ink([[240, top - 26], [360, top - 26], [360, top], [240, top]], { w: 1.2, color: C.ink, alpha: 0.9, closed: true, seed: 114 });
      const p = V.prog(u, 0.45, 0.4);
      if (p > 0 && p < 1) {
        for (let q = 0; q < 4; q++) {
          const a = (q / 4) * Math.PI * 2 + 0.6;
          V.dot(300 + Math.cos(a) * (30 + p * 80), 960 + Math.sin(a) * (14 + p * 30), 9 * (1 - p), C.yel, { alpha: 0.6 * (1 - p), seed: 115 + q });
        }
      }
      // launch smoke ring
      const sp = V.prog(u, 0.9, 0.5);
      if (sp > 0 && sp < 1) {
        const sr = 40 + E.out3(sp) * 90;
        V.ink(V.ellipsePts(310, 940 - sp * 60, sr, sr * 0.45, 20), { w: 2.4, color: '#c0b0d8', alpha: (1 - sp) * 0.5, closed: true, seed: 116, taper: [10, 10] });
      }
    }

    // goo puddle (dream-logic drool, after landing + at the lunge)
    const goo1 = V.prog(u, 1.8, 0.6) * (1 - V.prog(u, 3.6, 0.5));
    const goo2 = V.prog(u, 20.5, 0.4) * (1 - V.prog(u, 21.0, 0.4));
    const gooA = Math.max(goo1, goo2);
    if (gooA > 0.01) {
      V.fill(V.ellipsePts(960, 812, 150, 26, 18), { color: C.goo, alpha: 0.85 * gooA, flat: true, seed: 120, smooth: true });
      V.ink(V.ellipsePts(960, 812, 150, 26, 18), { w: 1.2, color: '#2a1a44', alpha: 0.9 * gooA, seed: 121, smooth: true, closed: true, taper: [5, 5] });
      for (let q = 0; q < 3; q++) {
        V.ink(V.arcPts(960 + (q - 1) * 44, 806, 30, 22, -Math.PI * 0.9, -Math.PI * 0.1, 8),
          { w: 2, color: C.goo, alpha: 0.9 * gooA, seed: 122 + q, taper: [4, 4] });
      }
    }

    // clock-monster does a lap during the REM reveal (2.2-4.6)
    if (u >= 2.2 && u < 4.6) {
      const walkIn = E.io3(V.prog(u, 2.2, 1.6));
      const mx = V.lerp(1660, 1230, walkIn) + Math.sin(u * 2.6) * 14;
      monsterAt(u, 1 - V.prog(u, 4.2, 0.4), mx, 796, 1);
    }

    // signal bolts + the stitched story thread
    if (u >= 4.0 && u < 9.7) {
      const fadeAll = 1 - V.prog(u, 8.8, 0.9);
      if (fadeAll > 0.01) {
        for (const b of BOLTS) {
          const p = V.prog(u, b.at, 0.5);
          if (p > 0) {
            boltDraw(b, (Math.sin(Math.min(1, p) * Math.PI) * 0.7 + 0.45) * fadeAll, 1 - p);
          }
        }
        const rev = E.io2(V.prog(u, 6.6, 2.0)) * fadeAll;
        if (rev > 0.01) {
          const pts = BOLTS.map((b) => [b.x, b.y - 30]);
          const tip = pts[Math.max(0, Math.min(pts.length - 1, Math.floor(rev * (pts.length - 1))))];
          const g = glow('thread', 'rgba(255,217,138,A)');
          V.blit(g, tip[0] - 60, tip[1] - 60, 120, 120, { alpha: 0.55 * fadeAll, blend: 'screen' });
          V.ink(pts, { w: 1.7, color: C.gold, alpha: 0.95 * fadeAll, seed: 130, reveal: rev, smooth: true, taper: [8, 8], wob: 0.7 });
        }
      }
    }

    // ================================================== CLASSROOM (8.9-16.4)
    if (u >= 8.9 && u < 16.4) {
      const popQ = Math.max(0.01, E.outBack(V.prog(u, 8.9, 0.8), 1.6));
      if (u >= 15.0) {
        monsterAt(u, 0.9 * V.prog(u, 15.0, 0.8), 960, 280, 3.3); // looming behind the board
      }
      blackboard(u, 1, popQ);
      desk(u, 1, 1400, Math.max(0.01, E.outBack(V.prog(u, 9.4, 0.8), 1.6)));
      deskClutter(1400, 1, Math.max(0.01, E.outBack(V.prog(u, 9.4, 0.8), 1.6)), 1);
      const cb = Math.max(0.01, E.outBack(V.prog(u, 9.5, 0.8), 1.6));
      const cc = Math.max(0.01, E.outBack(V.prog(u, 9.7, 0.8), 1.6));
      V.Z.draw(t, { x: 1400, y: 748, s: 62, sq: [1.03, 0.96], rot: 0, mood: 'calm', lid: 0.55, seed: 51, hat: null,
        armL: { a: 2.35, ext: 0.7 }, armR: { a: 2.35, ext: 0.7 }, look: { x: -0.2, y: -0.3 } });
      gradCap(u, cb, 1400, 690, 0.75);
      V.push();
      V.translate(1448, 716);
      V.scale(cb, cb);
      V.fill([[-11, -14], [11, -14], [9, 12], [-9, 12]], { color: '#f6f1e2', alpha: 0.96, flat: true, seed: 265 });
      V.ink([[-11, -14], [11, -14], [9, 12], [-9, 12]], { w: 1.1, color: C.ink, alpha: 0.85, closed: true, seed: 266 });
      V.ink([[11, -8], [20, -4], [12, 2]], { w: 1.4, color: C.ink, alpha: 0.8, seed: 267, smooth: true, taper: [3, 3] });
      V.pop();
      desk(u, 1, 240, Math.max(0.01, E.outBack(V.prog(u, 9.6, 0.8), 1.6)));
      deskClutter(240, 1, Math.max(0.01, E.outBack(V.prog(u, 9.6, 0.8), 1.6)), 2);
      V.Z.draw(t, { x: 240, y: 748, s: 60, sq: [1.03, 0.96], rot: 0, mood: 'worried', lid: 0.4, seed: 52, hat: null,
        armL: { a: 1.9, ext: 0.6 }, armR: { a: 1.9, ext: 0.6 }, look: { x: 0.1, y: -0.35 } });
      gradCap(u, cc, 240, 694, 0.72);
      V.push();
      V.translate(292, 754);
      V.scale(cc, cc);
      V.rotate(-0.5 + Math.sin(u * 10) * 0.1);
      V.ink([[-14, 0], [14, 0]], { w: 3.4, color: C.yel, alpha: 0.95, seed: 268, taper: [3, 3] });
      V.dot(18, 0, 3, C.ink, { alpha: 0.95, seed: 269 });
      V.pop();
      V.ink([[252, 772], [278, 768], [304, 774]], { w: 1.2, color: '#8a7a9a', alpha: 0.75, seed: 270, smooth: true, taper: [3, 3] });
      V.ink([[254, 780], [282, 776], [306, 782]], { w: 1.2, color: '#8a7a9a', alpha: 0.6, seed: 271, smooth: true, taper: [3, 3] });
      const tagPop = (at) => Math.max(0.01, E.outBack(V.prog(u, at, 0.7), 1.7));
      dreamTag(1, 1010, 618, tagPop(10.0), '大学同学');
      dreamTag(1, 1400, 636, tagPop(10.2), '大学同学');
      dreamTag(1, 240, 640, tagPop(10.4), '大学同学');
      const ea = Math.max(0.01, E.outBack(V.prog(u, 9.3, 0.8), 1.6));
      elephantAt(1010, 742, Math.sin(u * 3) * 0.2, ea);
      gradCap(u, ea, 1010, 668, 1);
      desk(u, 1, 1010, Math.max(0.01, E.outBack(V.prog(u, 9.2, 0.8), 1.6)));
      deskClutter(1010, 1, Math.max(0.01, E.outBack(V.prog(u, 9.2, 0.8), 1.6)), 1);
      V.push();
      V.translate(1075, 752);
      V.scale(ea, ea);
      V.fill([[-40, -14], [40, -14], [40, 14], [-40, 14]], { color: '#3a6ea0', alpha: 0.95, flat: true, seed: 195 });
      V.ink([[-40, -14], [40, -14], [40, 14], [-40, 14]], { w: 1.1, color: C.ink, alpha: 0.9, closed: true, seed: 196 });
      V.text('∑', 0, 10, 26, { font: 'Caveat', weight: 'bold', color: '#f6e8c8', align: 'center', alpha: 0.95 });
      V.pop();
      paperRain(u, 1);
      // colour drain (the proctor and its tag are drawn ABOVE this veil — the dream's enforcer)
      const drain = 0.4 * E.io2(V.prog(u, 14.4, 1.3));
      if (drain > 0.01) {
        V.with2d((ctx) => {
          ctx.fillStyle = '#141026';
          ctx.globalAlpha = drain;
          ctx.fillRect(0, 0, V.W, V.H);
          ctx.globalAlpha = 1;
        });
      }
      // the proctor: same clock-monster species, bell-tipped ruler, tagged 监考老师,
      // drawn above the drain veil so it stays readable while colours drain
      if (u >= 11.4) {
        const walk = E.io2(V.prog(u, 11.4, 2.4));
        const px = V.lerp(1750, 850, walk);
        monsterAt(u, 1, px, 690, 0.9);
        V.ink([[px + 58, 660], [px + 96, 700]], { w: 3, color: C.wood, alpha: 0.9, seed: 200, taper: [3, 3] });
        V.dot(px + 96, 700, 3.6, C.gold, { alpha: 0.95, seed: 201 });
        dreamTag(1, px, 616, Math.max(0.01, E.outBack(V.prog(u, 13.8, 0.7), 1.7)), '监考老师');
      }
    }

    // ================================================== THE TESSERACT (21.4-end)
    // time laid out as space: stacked copies of HIS bedroom, warm window light vs cold
    // bulk, amber world-lines drifting between the slices, dust in the light shafts
    if (tzIn && reveal > 0.01) {
      const pulse = Math.sin(V.prog(u, 23.9, 0.6) * Math.PI); // the world-lines flare at the touch
      // amber world-lines sweeping between the slices
      const LINES = [
        { y: 190, sl: 0.06, sp: 0.045, ph: 0.05, w: 1.0, a: 0.30 },
        { y: 330, sl: -0.04, sp: 0.06, ph: 0.45, w: 1.3, a: 0.42 },
        { y: 520, sl: 0.03, sp: 0.05, ph: 0.75, w: 1.6, a: 0.50 },
        { y: 700, sl: -0.06, sp: 0.055, ph: 0.2, w: 1.2, a: 0.40 },
        { y: 860, sl: 0.05, sp: 0.04, ph: 0.6, w: 1.0, a: 0.28 },
      ];
      for (const L of LINES) {
        const off = ((t * L.sp + L.ph) % 1.4) * 2800 - 1400;
        const pts = [[-80 + off, L.y], [700 + off, L.y + L.sl * 800], [2000 + off, L.y + L.sl * 1920]];
        V.ink(pts, { w: L.w * 3.2, color: '#6a4a1a', alpha: 0.10 * reveal, smooth: true, taper: [200, 200] });
        V.ink(pts, { w: L.w, color: '#ffcf7a', alpha: (L.a + pulse * 0.35) * reveal, smooth: true, seed: 500 + Math.round(L.ph * 10), taper: [160, 160] });
      }
      // warm dust motes drifting up
      V.with2d((ctx) => {
        ctx.fillStyle = 'rgba(255,207,122,0.8)';
        for (let i = 0; i < 16; i++) {
          const h1 = V.hash(i * 11.3), h2 = V.hash(i * 5.9 + 31);
          const x = h1 * 1920 + Math.sin(t * 0.2 + h2 * 9) * 60;
          const y = ((h2 * 1200 - t * (5 + h1 * 8)) % 1180 + 1180) % 1180 - 40;
          ctx.globalAlpha = (0.10 + h2 * 0.2) * reveal;
          ctx.fillRect(x, y, 2, 2);
        }
        ctx.globalAlpha = 1;
      });
      // light shafts falling from the near rooms
      for (const [x0, w0] of [[420, 220], [1240, 260]]) {
        V.with2d((ctx) => {
          const g = ctx.createLinearGradient(x0, 0, x0 + 90, 1080);
          g.addColorStop(0, 'rgba(255,190,110,0.10)');
          g.addColorStop(1, 'rgba(255,190,110,0)');
          ctx.globalAlpha = reveal;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(x0, 0); ctx.lineTo(x0 + w0, 0);
          ctx.lineTo(x0 + w0 + 90, 1080); ctx.lineTo(x0 + 30, 1080);
          ctx.closePath(); ctx.fill();
          ctx.globalAlpha = 1;
        }, { blend: 'screen' });
      }
      // one bedroom slice: warm interior, window glow, and a tiny prop scene
      const chamber = (x, y, w, h, alpha, litK, variant, sd) => {
        if (alpha <= 0.02) return;
        V.push();
        V.translate(x, y);
        V.fill([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], { color: '#141d33', alpha: 0.92 * alpha, flat: true, seed: sd });
        const g = glow('tzroom', 'rgba(255,185,110,A)');
        V.blit(g, -w / 2, -h / 2, w, h, { alpha: 0.15 * alpha * litK, blend: 'screen' });
        V.ink([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], { w: 1.4, color: '#31456e', alpha: 0.9 * alpha, closed: true, seed: sd + 1 });
        V.dot(-w * 0.26, -h * 0.22, w * 0.085, '#ffcf7a', { alpha: 0.5 * alpha * litK, seed: sd + 2 }); // window glow
        if (variant === 0 || variant === 3) { // his bed + blanket
          V.fill([[-w * 0.34, h * 0.08], [w * 0.30, h * 0.04], [w * 0.33, h * 0.34], [-w * 0.36, h * 0.36]], { color: '#3a5a8a', alpha: 0.85 * alpha, flat: true, seed: sd + 3, smooth: true });
          V.fill([[-w * 0.36, -h * 0.02], [-w * 0.14, -h * 0.04], [-w * 0.14, h * 0.08], [-w * 0.36, h * 0.1]], { color: '#f2ecdc', alpha: 0.8 * alpha, flat: true, seed: sd + 4 });
        }
        if (variant === 1) { // the clock
          V.dot(w * 0.24, h * 0.16, w * 0.10, '#f2ecdc', { alpha: 0.85 * alpha, seed: sd + 5 });
          V.ink([[w * 0.24, h * 0.16], [w * 0.24 + w * 0.05, h * 0.16 - h * 0.06]], { w: 1.2, color: '#1c0f2e', alpha: 0.8 * alpha, seed: sd + 6 });
        }
        if (variant === 2) { // desk + paper
          V.fill([[-w * 0.30, h * 0.18], [w * 0.18, h * 0.18], [w * 0.18, h * 0.28], [-w * 0.30, h * 0.28]], { color: '#6a4a3a', alpha: 0.85 * alpha, flat: true, seed: sd + 7 });
          V.fill([[w * 0.02, h * 0.10], [w * 0.16, h * 0.08], [w * 0.16, h * 0.18], [w * 0.02, h * 0.2]], { color: '#f6f1e2', alpha: 0.8 * alpha, flat: true, seed: sd + 8 });
        }
        if (variant >= 2) { // bookshelf lines
          for (let q = 0; q < 3; q++) V.ink([[w * 0.3, -h * 0.3 + q * h * 0.14], [w * 0.44, -h * 0.3 + q * h * 0.14]], { w: 1, color: '#31456e', alpha: 0.7 * alpha, seed: sd + 9 + q });
        }
        V.pop();
      };
      const drift = (sd, k) => Math.sin(t * 0.22 + sd * 0.7 + k) * 9;
      for (let k = 0; k < 18; k++) { // far ring
        const gx = ((k % 6) + 0.5) / 6 * 1920 - 960, gy = (Math.floor(k / 6) + 0.5) / 3 * 1080 - 540;
        const sd = 600 + k;
        chamber(960 + gx * 1.18 + (V.hash(sd) - 0.5) * 60, 540 + gy * 1.12 + drift(sd, 0) - 60, 170, 150, 0.5 * reveal, 0.65, Math.floor(V.hash(sd + 1) * 4), sd);
      }
      for (let k = 0; k < 10; k++) { // mid ring
        const a2 = (k / 10) * Math.PI * 2 + 0.35;
        const sd = 640 + k;
        chamber(960 + Math.cos(a2) * 640, 540 + Math.sin(a2) * 420 + drift(sd, 1), 250, 220, 0.72 * reveal, 0.85, Math.floor(V.hash(sd + 1) * 4), sd);
      }
      for (const [nx, ny, sd] of [[240, 300, 660], [470, 830, 661], [1560, 820, 662]]) { // near rooms
        chamber(nx, ny + drift(sd, 2), 340, 300, 0.95 * reveal, 1, Math.floor(V.hash(sd + 1) * 4), sd);
      }
      chamber(1330, 380 + drift(663, 3), 380, 330, reveal, 1.25, 3, 663); // the HERO room — his own
      // and the small clock inside it; its hand drifts like a second hand through time
      V.push();
      V.translate(1268, 330);
      V.scale(reveal, reveal);
      V.dot(0, 0, 22, '#f2ecdc', { alpha: 0.9, seed: 674 });
      V.ink(V.ellipsePts(0, 0, 22, 22, 14), { w: 1.2, color: '#1c0f2e', alpha: 0.85, closed: true, seed: 675 });
      const hnd = -Math.PI / 2 + t * 0.25;
      V.ink([[0, 0], [Math.cos(hnd) * 12, Math.sin(hnd) * 12]], { w: 1.4, color: '#1c0f2e', alpha: 0.8, seed: 676 });
      V.dot(0, 0, 2.4, C.red, { alpha: 0.85, seed: 677 });
      V.pop();
      if (u >= 23.9) { // the book tips off the hero shelf — the match-cut moment
        const bp = V.prog(u, 23.9, 0.55);
        const bxx = 1390, byy = 300;
        V.push();
        V.translate(bxx, byy + E.io2(bp) * 46);
        V.rotate(-0.2 + bp * 1.1);
        V.fill([[-16, -11], [16, -11], [16, 11], [-16, 11]], { color: '#27548c', alpha: reveal, flat: true, seed: 670 });
        V.ink([[-16, -11], [16, -11], [16, 11], [-16, 11]], { w: 1, color: '#16305a', alpha: 0.9 * reveal, closed: true, seed: 671 });
        V.pop();
        if (bp > 0.6) {
          const dq = (bp - 0.6) / 0.4;
          for (let q = 0; q < 3; q++) V.dot(bxx + (q - 1) * 12, byy + 52 - dq * 12, 4 * (1 - dq), '#cfd8ff', { alpha: 0.5 * (1 - dq) * reveal, seed: 672 + q });
        }
      }
    }

    V.pop(); // end swirl

    // ================================================== Zzz choreography
    let zp = { x: 960, y: 700, s: 92, rot: 0, sq: [1, 1], mood: 'wow', lid: 0, look: { x: 0, y: 0 }, wings: 0, arms: null, sweat: false, pencil: false };
    {
      const fly = V.prog(u, 0.15, 1.5);
      if (fly < 1) {
        const px = V.lerp(180, 960, E.io3(fly));
        const py = V.lerp(950, 700, E.out3(fly)) - Math.sin(fly * Math.PI) * 330;
        zp.x = px; zp.y = py;
        zp.rot = fly * Math.PI * 4;
        zp.mood = 'wow';
      }
      const lq = V.prog(u, 1.5, 0.7);
      if (lq > 0 && lq < 1) { const q = Math.sin(lq * Math.PI); zp.sq = [1 + q * 0.18, 1 - q * 0.15]; }
      if (u >= 2.2 && u < 4.6) { // watches the monster's lap
        zp.mood = u < 2.6 ? 'wow' : 'open';
        const ep = V.prog(u, 2.2, 1.6);
        zp.look = { x: ep < 1 ? 0.8 - ep * 0.4 : 0.4, y: -0.3 };
        zp.rot = Math.sin(u * 1.1) * 0.04;
      }
      if (u >= 4.6 && u < 8.9) { // bolts -> story thread
        zp.mood = 'open';
        zp.look = { x: -0.4 + V.prog(u, 4.6, 3.4) * 0.9, y: -0.25 };
      }
      if (u >= 8.9 && u < 16.4) {
        const sit = E.io2(V.prog(u, 8.9, 0.8));
        zp.x = V.lerp(960, 620, sit);
        zp.y = V.lerp(700, 742, sit);
        zp.s = 82;
        zp.rot = 0;
        zp.sq = [1.02, 0.98];
        zp.mood = u < 11.2 ? 'open' : u < 14.2 ? 'worried' : 'wow';
        zp.lid = 0.25;
        zp.look = { x: -0.75, y: -0.25 };
        zp.pencil = u >= 10.0 && u < 14.2;
        if (u >= 15.0) zp.sweat = true;
        if (u >= 15.0) zp.rot = Math.sin(u * 9) * 0.03;
        if (u >= 15.6) { // hands up in horror as the teeth pile up
          zp.mood = 'wow';
          zp.look = { x: 0, y: 0.4 };
          zp.arms = { a: 2.5, ext: 0.7 };
        }
      }
      if (u >= 16.5 && u < 21.0) {
        const lie = E.io2(V.prog(u, 16.5, 0.7));
        zp.x = 960; zp.y = V.lerp(742, 690, lie);
        zp.s = 88;
        zp.rot = -0.05;
        zp.sq = [1.12, 0.86];
        zp.mood = 'wow';
        zp.lid = 0.05;
        // three glances at the corner shadow (17.5 / 18.5 / 19.5)
        const glance = [17.5, 18.5, 19.5].reduce((acc, at) => {
          const q = V.prog(u, at, 0.5);
          return q > 0 && q < 1 ? q : acc;
        }, null);
        if (glance !== null) zp.look = { x: 0.85, y: 0.05 };
        else zp.look = { x: 0.3, y: 0.1 };
        if (u >= 17.2) zp.rot += Math.sin(u * 20) * 0.012;
        if (u >= 20.4) { zp.lid = 1; zp.mood = 'sleep'; } // braces shut at the lunge
      }
      if (u >= 21.0 && u < 22.0) { // wings + rise, then the sudden stop: hang weightless
        const bk = E.io3(V.prog(u, 21.0, 0.8));
        zp.y = V.lerp(690, 500, bk);
        zp.x = 960;
        zp.rot = Math.sin(u * 4) * 0.1 * (1 - bk);
        zp.sq = [1, 1];
        zp.mood = bk > 0.8 ? 'calm' : 'happy';
        zp.lid = 0;
        zp.wings = Math.min(1.15, E.outBack(V.prog(u, 21.0, 0.5), 2.2));
      }
      if (u >= 22.0 && u < 26.0) { // weightless hang in the tesseract -> reach -> recede
        zp.x = 960;
        zp.y = 500 + Math.sin(t * 0.8) * 9;
        zp.rot = Math.sin(t * 0.5) * 0.06;
        zp.sq = [1, 1];
        zp.mood = u >= 23.9 ? 'wow' : 'calm';
        zp.lid = 0;
        zp.wings = 1.15;
        zp.look = { x: 0.55, y: -0.3 };
        if (u >= 23.9) { // reach for the hero room — 近在咫尺, 无法触碰
          zp.armR = { a: 2.2, ext: 0.95 };
          zp.rot += 0.05;
        }
        if (u >= 25.2) { // the lattice recedes — he shrinks into the glowing core
          const pk = E.io2(V.prog(u, 25.2, 0.8));
          zp.s = 92 * (1 - 0.30 * pk);
          zp.y = V.lerp(500 + Math.sin(t * 0.8) * 9, 540, pk);
          zp.armR = { a: 1.4, ext: 0.5 };
          zp.mood = 'calm';
          zp.look = { x: 0, y: 0 };
        }
      }
    }

    const br = V.Z.breath(t, inRoom ? 5.5 : 3.6);
    V.Z.draw(t, {
      x: zp.x, y: zp.y + br.y * (inRoom ? 2.5 : 5), s: zp.s,
      sq: [zp.sq[0] + br.y * 0.02, zp.sq[1] - br.y * 0.02],
      rot: zp.rot, mood: zp.mood, lid: zp.lid, look: zp.look,
      wings: Math.max(0, zp.wings), seed: 9, hat: null,
      armL: zp.arms, armR: zp.arms,
    });

    // classroom props over Zzz
    if (u >= 8.9 && u < 16.4) {
      const popQ = Math.max(0.01, E.outBack(V.prog(u, 8.9, 0.8), 1.6));
      desk(u, 1, 620, popQ);
      deskClutter(620, 1, popQ, 0);
      if (zp.pencil) {
        const hx = zp.x + 58, hy = zp.y + 26;
        V.push();
        V.translate(hx, hy);
        V.rotate(-0.7 + Math.sin(u * 11) * 0.12);
        V.ink([[-16, 0], [16, 0]], { w: 4, color: C.yel, alpha: 1, seed: 220, taper: [3, 3] });
        V.dot(20, 0, 3.4, C.ink, { alpha: 1, seed: 221 });
        V.pop();
        const sp = V.prog(u, 12.0, 1.6);
        if (sp > 0) {
          for (let q = 0; q < 3; q++) {
            V.ink([[zp.x + 30, zp.y + 52 + q * 9], [zp.x + 58, zp.y + 48 + q * 9], [zp.x + 86, zp.y + 54 + q * 9]],
              { w: 1.2, color: '#8a7a9a', alpha: 0.8 * Math.min(1, sp * 2), seed: 222 + q, smooth: true, taper: [3, 3] });
          }
        }
      }
      if (zp.sweat) {
        const sp = V.fract(u * 1.4);
        V.dot(zp.x + 44, zp.y - 66 + sp * 26, 4.2, '#9fd8f0', { alpha: 0.85 * (1 - sp * 0.6), seed: 226 });
        V.dot(zp.x - 40, zp.y - 60 + V.fract(u * 1.4 + 0.5) * 24, 3.6, '#9fd8f0', { alpha: 0.8, seed: 227 });
      }
      // molars fall out of his mouth and pile up on the desk (14.2-15.8)
      for (let k = 0; k < 5; k++) {
        const at = 14.2 + k * 0.35;
        const p = (u - at) / 0.5;
        if (p <= 0) continue;
        const pp = Math.min(1, p);
        const tx = 620 + (k - 2) * 24 + Math.sin(k * 7) * 4;
        const ty = V.lerp(742, 762, E.io2(pp)) - Math.abs(Math.sin(pp * Math.PI * 2)) * (1 - pp) * 12;
        toothDraw(tx, ty, 1.1, 0.98, (k - 2) * 0.35 + (1 - pp) * 1.5);
      }
    }

    // bedroom: room set, blanket, chest monster, corner shadow glances
    if (inRoom) {
      const rp = E.io2(V.prog(u, 16.5, 0.7)) * (1 - V.prog(u, 20.9, 0.3));
      bedroomSet(rp);
      V.push();
      V.translate(960, 760);
      V.scale(rp, rp);
      V.translate(-960, -760);
      V.fill([[890, 716], [1230, 706], [1240, 800], [880, 800]], { color: C.blanket, alpha: 1, flat: true, seed: 230, smooth: true });
      V.ink([[890, 716], [1230, 706], [1240, 800], [880, 800]], { w: 1.8, color: '#22385c', alpha: 0.95, seed: 231, smooth: true, closed: true, taper: [6, 6] });
      V.pop();
      if (u < 20.4) {
        // the pressure on the chest is a SHADOW being — not the white clock-monster,
        // so it never reads as "the proctor followed me into the bedroom"
        const hx = 1035 + Math.sin(u * 1.8) * 6, hy = 660 + Math.sin(u * 1.8) * 4;
        const g = glow('press', 'rgba(200,60,90,A)');
        V.blit(g, hx - 120, hy - 120, 240, 240, { alpha: 0.4 * rp, blend: 'screen' });
        shadowAt(rp, hx, hy, 0.82);
      }
      // the corner shadow, glimpsed three times (17.5 / 18.5 / 19.5)
      for (const at of [17.5, 18.5, 19.5]) {
        const q = V.prog(u, at, 0.5);
        if (q > 0 && q < 1) {
          shadowAt(Math.sin(q * Math.PI) * 0.95, 1700, 430 + Math.sin(u * 2) * 4, 0.9 + q * 0.1);
        }
      }
    }

    // the lunge (speed lines behind the monster)
    if (lunging) {
      const lp = V.prog(u, 20.4, 0.6);
      const a = Math.sin(lp * Math.PI);
      for (let q = 0; q < 3; q++) {
        V.ink([[1330 + 90 + q * 46, 380 + q * 34], [1330 + 170 + q * 60, 380 + q * 34]], { w: 3 - q * 0.5, color: '#e0a0b8', alpha: 0.5 * a, seed: 205 + q, taper: [6, 10] });
      }
      shadowAt(a, 1330, 430, 2.4, 1); // the shadow itself lunges, jaws open
      V.with2d((ctx) => {
        ctx.fillStyle = '#e05050';
        ctx.globalAlpha = 0.16 * a;
        ctx.fillRect(0, 0, V.W, V.H);
        ctx.globalAlpha = 1;
      }, { blend: 'screen' });
    }

    // wings-pop sparkle
    {
      const p = V.prog(u, 21.0, 0.7);
      if (p > 0 && p < 1) {
        for (let q = 0; q < 8; q++) {
          const a = (q / 8) * Math.PI * 2 + 0.8;
          const rr = 30 + E.out3(p) * 110;
          V.dot(zp.x + Math.cos(a) * rr, zp.y + Math.sin(a) * rr * 0.7, 5 * (1 - p), C.yel, { alpha: 0.85 * (1 - p), seed: 240 + q });
        }
      }
    }

    V.pop(); // end jitter

    // the teeth swallow the screen (15.8-17.15): molars rain down, then an enamel base
    // floods every gap so the whole frame reads as one wall of teeth, holds, and fades
    // to reveal the bedroom forming behind it
    if (u >= 15.8 && u < 17.15) {
      const coverA = u < 16.72 ? 1 : 1 - E.io2(V.prog(u, 16.72, 0.42));
      if (coverA > 0.01) {
        // enamel base — no gap of the classroom survives the peak
        const baseA = E.io2(V.prog(u, 16.3, 0.3)) * coverA;
        if (baseA > 0.01) {
          V.with2d((ctx) => {
            const g = ctx.createLinearGradient(0, 0, 0, V.H);
            g.addColorStop(0, '#f8f2e2');
            g.addColorStop(1, '#e2d5bc');
            ctx.globalAlpha = 0.97 * baseA;
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, V.W, V.H);
            ctx.globalAlpha = 1;
          });
        }
        for (let k = 0; k < 32; k++) { // back wall: big molars on a jittered 8x4 grid
          const at = 15.82 + V.hash(k * 17.3 + 1) * 0.3;
          const p = Math.min(1, V.prog(u, at, 0.4));
          if (p <= 0) continue;
          const gx = ((k % 8) + 0.5) / 8 * 1920 + (V.hash(k * 3.1 + 2) - 0.5) * 130;
          const gy = (Math.floor(k / 8) + 0.5) / 4 * 1080 + (V.hash(k * 5.7 + 3) - 0.5) * 100;
          toothDraw(gx, V.lerp(-80, gy, E.io2(p)), 5.0 + V.hash(k * 7.7 + 4) * 2.4, 0.94 * coverA, V.hash(k * 9.1 + 5) * 6.28);
        }
        for (let k = 0; k < 20; k++) { // front scatter fills the gaps
          const at = 15.9 + V.hash(k * 23.7 + 6) * 0.3;
          const p = Math.min(1, V.prog(u, at, 0.36));
          if (p <= 0) continue;
          toothDraw(V.hash(k * 31.3 + 7) * 1920, V.lerp(-80, 120 + V.hash(k * 13.9 + 8) * 860, E.io2(p)),
            3.0 + V.hash(k * 6.1 + 9) * 1.6, coverA, V.hash(k * 8.3 + 10) * 6.28 + (1 - p) * 2);
        }
      }
    }
    // REM saturation pop
    const pop = V.prog(u, 1.9, 0.7);
    if (pop > 0 && pop < 1) {
      V.with2d((ctx) => {
        ctx.fillStyle = '#ff9ad0';
        ctx.globalAlpha = 0.3 * Math.sin(pop * Math.PI);
        ctx.fillRect(0, 0, V.W, V.H);
        ctx.globalAlpha = 1;
      }, { blend: 'screen' });
    }
    // break-free flash
    if (u >= 21.0 && u < 21.5) {
      const fp = V.prog(u, 21.0, 0.5);
      V.with2d((ctx) => {
        ctx.fillStyle = '#fff6dc';
        ctx.globalAlpha = 0.55 * (1 - fp);
        ctx.fillRect(0, 0, V.W, V.H);
        ctx.globalAlpha = 1;
      });
    }
    // bedroom dread tint
    if (inRoom) {
      const dread = V.prog(u, 17.0, 3.5);
      V.with2d((ctx) => {
        ctx.fillStyle = '#7a1020';
        ctx.globalAlpha = 0.14 * dread;
        ctx.fillRect(0, 0, V.W, V.H);
        ctx.globalAlpha = 1;
      });
      V.vignette({ amt: 0.5 + 0.3 * dread, color: '10,2,8' });
    } else if (tzIn) {
      V.vignette({ amt: 0.46, color: '4,10,26' }); // cold bulk vignette in the tesseract
    } else {
      V.vignette({ amt: 0.4, color: '10,4,22' });
    }
    V.grain({ amt: 0.13, mode: 'multiply' });
  };
})();
