/* dream4.js — 梦4《记忆图书馆》 · REM 记忆巩固  (film t 98–112 s, design u 0–14 s, 1:1)
 * Continuity: dream3 ended with Zzz tiny inside the memory lattice — the flash drops him
 * into the memory LIBRARY and he drifts in small, growing to land (0–1.5). No more falling
 * from the sky.
 * 0.9–3.2  (卡1 做梦时，大脑在重放这一天):  drift-in + land + first look around.
 * 4.3–7.7  (卡2 技能、知识、情绪——存进长期记忆): the camera pans the shelves; at 5.6 the
 *          three gold books — the memories being locked in — flare together.
 * 7.8–9.6: THE 100 DREAMERS — three rows of tiny beds sweep across the floor, back to front.
 * 8.5+     (卡3 生活在相似环境里的人，会做相似的梦): the side-wall niches light up, each
 *          holding THE SAME gold book; once everyone is asleep (9.7+) every dream-bubble
 *          pulses ON THE BEAT — one shared dream.
 * 12.1–13.4: gold threads link the centre book to both niches.
 * 13.4–14: the whole library recedes (in-world scale, camera static) — flash into dream5.
 * Side perspective walls (baked) hug the main wall so the room reads as an infinite library.
 * VO cards: 0.9–3.2 / 4.3–7.7 / 8.5–11.9. Deterministic; shelf walls baked once.
 */
(function () {
  const E = V.E;
  const C = {
    bgTop: '#1a1038', bgMid: '#2a1850', bgBot: '#120b26',
    ink: '#140d28',
    wood: '#3a2a5c', woodHi: '#5a4488',
    gold: '#ffd98a', goldEdge: '#a5813a',
    teal: '#3ad8c8',
    spines: ['#6a4a9a', '#4a6a9a', '#9a4a6a', '#3a8a7a', '#8a6a3a', '#5a4488', '#7a3a5a'],
    lantern: '#ffcf9a',
  };
  const CX = 960, CY = 540;

  const glow = (key, col) => V.gfx('d4_glow_' + key, 240, 240, (ctx) => {
    const g = ctx.createRadialGradient(120, 120, 6, 120, 120, 120);
    g.addColorStop(0, col.replace('A', '0.8'));
    g.addColorStop(0.45, col.replace('A', '0.25'));
    g.addColorStop(1, col.replace('A', '0'));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 240, 240);
  });

  // the three long-term slots (back wall)
  const SLOTS = [[520, 500], [960, 452], [1400, 500]];
  // the side-wall niches: neighbouring dreamers, same gold book
  const NICHES = [[150, 560], [1770, 560]];

  // ------------------------------------------------------------ scene
  const SC = (V.scenes.dream4 = {});
  SC.cam = function (t, u) {
    const pan = E.io2(V.prog(u, 2.0, 4.0)) * (1 - V.prog(u, 8.0, 1.0));
    return { x: V.lerp(960, 880, pan), y: 540, z: 1 };
  };

  SC.draw = function (t, uRaw, meta) {
    const u = uRaw * (14 / Math.max(1, meta.t1 - meta.t0)); // design 14 s — 1:1 with film
    const pull = E.io2(V.prog(u, 13.4, 0.6));               // the library recedes into dream5

    // ---- the whole library wraps in a recede-scale (camera itself never moves)
    V.push();
    if (pull > 0.001) {
      const s = 1 - 0.06 * pull;
      V.translate(CX, CY);
      V.scale(s, s);
      V.translate(-CX, -CY);
    }

    // ---- shelf walls, baked once with brush (detailed)
    V.bake('d4_wall', () => {
      V.bg(C.bgTop);
      V.gradient([[0, C.bgTop], [0.5, C.bgMid], [1, C.bgBot]], 90);
      // distant arch at centre-top (the "infinite" depth cue)
      V.push();
      V.translate(960, 130);
      V.fill(V.arcPts(0, 0, 120, 150, Math.PI, Math.PI * 2, 20), { color: '#3a2464', alpha: 1, flat: true, seed: 1, smooth: true });
      V.ink(V.arcPts(0, 0, 120, 150, Math.PI, Math.PI * 2, 20), { w: 2, color: '#5a4488', alpha: 0.8, seed: 2, smooth: true, taper: [8, 8] });
      const lg = glow('arch', 'rgba(255,207,154,A)');
      V.blit(lg, 960 - 120, 10, 240, 220, { alpha: 0.55, blend: 'screen' });
      V.pop();
      // side perspective walls hugging the main wall (trapezoids, spines shrink toward centre)
      for (const side of [-1, 1]) {
        const xIn = 300, xOut = side < 0 ? 0 : 1920;
        for (let r = 0; r < 4; r++) {
          const yTop = 300 + r * 170;
          const yShelf = yTop + 10, yBot = yTop + 150;
          V.fill([[xOut, yShelf - 14], [xIn, yShelf], [xIn, yBot], [xOut, yBot + 18]],
            { color: '#1c1338', alpha: 1, flat: true, seed: 80 + r * 3 + side });
          const r3s = V.rng(90 + r * 7 + side);
          const n = 9;
          for (let q = 0; q < n; q++) {
            const f0 = q / n, f1 = Math.min(1, (q + 0.8) / n);
            const xA = xOut + (xIn - xOut) * f0, xB = xOut + (xIn - xOut) * f1;
            const hh = (86 + r3s() * 26) * (1 - 0.45 * f0);
            const base = yBot + 18 * (1 - f0);
            const col = r3s() < 0.15 ? C.gold : C.spines[Math.floor(r3s() * C.spines.length)];
            V.fill([[xA, base - hh], [xB, base - hh * 0.94], [xB, base], [xA, base]],
              { color: col, alpha: 0.8, flat: true, seed: 100 + r * 40 + q * 3 + side });
          }
        }
      }
      // main shelf wall: 5 rows across the back
      for (let r = 0; r < 5; r++) {
        const yTop = 240 + r * 140;
        const r3 = V.rng(40 + r);
        let x = 310;
        while (x < 1580) {
          const isSlot = (r === 2 && SLOTS.some(([sx]) => Math.abs(sx - (x + 20)) < 40));
          const w = 26 + r3() * 22;
          const h = 88 + r3() * 20;
          const col = r3() < 0.12 ? C.gold : C.spines[Math.floor(r3() * C.spines.length)];
          if (isSlot) { x += 52; continue; } // leave the three slots empty
          V.fill([[x, yTop + 120 - h], [x + w, yTop + 120 - h], [x + w, yTop + 120], [x, yTop + 120]],
            { color: col, alpha: 0.85, flat: true, seed: 10 + r * 30 + x });
          V.ink([[x + w / 2, yTop + 120 - h + 12], [x + w / 2, yTop + 120 - h + h * 0.5]], { w: 0.8, color: C.ink, alpha: 0.35, seed: x, taper: [4, 4] });
          x += w + 3 + r3() * 6;
        }
        // plank
        V.fill([[300, yTop + 120], [1620, yTop + 120], [1620, yTop + 136], [300, yTop + 136]], { color: C.wood, alpha: 1, flat: true, seed: 50 + r });
        V.ink([[300, yTop + 136], [1620, yTop + 136]], { w: 1.4, color: C.woodHi, alpha: 0.7, seed: 60 + r, taper: [6, 6] });
      }
      // lanterns
      for (const lx of [700, 1250]) {
        V.ink([[lx, 118], [lx, 168]], { w: 2, color: C.ink, alpha: 0.8, seed: lx, taper: [3, 3] });
        V.push();
        V.translate(lx, 178);
        V.rotate(Math.sin(lx) * 0.08);
        V.fill([[-16, -10], [16, -10], [10, 16], [-10, 16]], { color: C.lantern, alpha: 0.95, flat: true, seed: lx + 3 });
        V.ink([[-16, -10], [16, -10], [10, 16], [-10, 16]], { w: 1.2, color: C.ink, alpha: 0.9, closed: true, seed: lx + 4 });
        V.pop();
        const g = glow('lant', 'rgba(255,207,154,A)');
        V.blit(g, lx - 80, 178 - 60, 160, 200, { alpha: 0.3, blend: 'screen' });
      }
    });

    // ---- side-wall niches: neighbouring dream-lraries, THE SAME gold book (卡3, 8.5+)
    const nicheA = E.io2(V.prog(u, 8.5, 0.8));
    if (nicheA > 0.02) {
      const npulse = 0.55 + 0.25 * Math.sin((u - 8.5) * 4);
      for (const [nx, ny, sd] of NICHES) {
        V.push();
        V.translate(nx, ny);
        V.fill([[-95, -120], [95, -120], [95, 120], [-95, 120]], { color: '#100a24', alpha: 0.95 * nicheA, flat: true, seed: sd });
        V.ink([[-95, -120], [95, -120], [95, 120], [-95, 120]], { w: 2.4, color: '#3a2a5c', alpha: 0.95 * nicheA, closed: true, seed: sd + 1 });
        V.blit(glow('niche', 'rgba(255,207,154,A)'), -95, -120, 190, 240, { alpha: 0.3 * npulse * nicheA, blend: 'screen' });
        // two dim spines flanking the gold book
        for (const q of [-1, 1]) {
          V.fill([[q * 44 - 13, -38], [q * 44 + 13, -38], [q * 44 + 13, 40], [q * 44 - 13, 40]],
            { color: C.spines[(q + 3) % C.spines.length], alpha: 0.55 * nicheA, flat: true, seed: sd + 2 + q });
        }
        // THE gold book — same as the three on the main wall
        V.blit(glow('book', 'rgba(255,217,138,A)'), -34, -58, 68, 68, { alpha: 0.5 * npulse * nicheA, blend: 'screen' });
        V.fill([[-15, -22], [15, -22], [15, 22], [-15, 22]], { color: C.gold, alpha: 0.95 * nicheA, flat: true, seed: sd + 9 });
        V.ink([[-15, -22], [15, -22], [15, 22], [-15, 22]], { w: 1.2, color: C.goldEdge, alpha: 0.85 * nicheA, closed: true, seed: sd + 10 });
        V.pop();
      }
    }

    // ---- the three long-term slots hold the same gold book (卡2: flaring at 5.6 "存入")
    const bookGlow = Math.sin(V.prog(u, 5.6, 1.3) * Math.PI);
    SLOTS.forEach(([sx, sy], k) => {
      V.push();
      V.translate(sx, sy);
      if (bookGlow > 0.02) {
        V.blit(glow('book', 'rgba(255,217,138,A)'), -40, -40, 80, 80, { alpha: 0.55 * bookGlow, blend: 'screen' });
        for (let q = 0; q < 4; q++) {
          const a = q * Math.PI / 2 + 0.5;
          V.ink([[sx - 960 + Math.cos(a) * 22, sy - 540 + Math.sin(a) * 22], [sx - 960 + Math.cos(a) * (32 + bookGlow * 10), sy - 540 + Math.sin(a) * (32 + bookGlow * 10)]],
            { w: 1.6, color: C.gold, alpha: 0.8 * bookGlow, seed: 75 + k * 4 + q, taper: [4, 5] });
        }
      }
      V.fill([[-16, -22], [16, -22], [16, 22], [-16, 22]], { color: C.gold, alpha: 0.95, flat: true, seed: 70 + k });
      V.ink([[-16, -22], [16, -22], [16, 22], [-16, 22]], { w: 1.2, color: C.goldEdge, alpha: 0.9, closed: true, seed: 71 + k });
      V.ink([[-8, -12], [8, -12]], { w: 1, color: C.goldEdge, alpha: 0.7, seed: 72 + k, taper: [3, 3] });
      V.pop();
    });

    // ---- light threads linking the centre copy to both niches (12.1-13.4)
    const threadA = nicheA * E.io2(V.prog(u, 12.1, 1.3));
    if (threadA > 0.02) {
      for (const [ex] of NICHES) {
        const sx = SLOTS[1][0], sy = SLOTS[1][1];
        V.ink([[sx, sy], [(sx + ex) / 2, sy - 110], [ex, 540]],
          { w: 1.5, color: C.gold, alpha: 0.75 * threadA, seed: 80 + ex, reveal: E.io2(V.prog(u, 12.1, 1.3)), smooth: true, taper: [10, 10], wob: 0.6 });
      }
    }

    // ---- Zzz: drifts in SMALL from the tesseract core (continuity!), lands, watches
    let zp = { x: 960, y: 520, s: 30, rot: 0, sq: [1, 1], mood: 'calm', lid: 0.3, look: { x: 0.3, y: -0.15 } };
    {
      const drift = Math.min(1, V.prog(u, 0.1, 1.4));
      const k = E.io3(drift);
      zp.x = V.lerp(960, 500, k);
      zp.y = V.lerp(520, 640, k) - Math.sin(drift * Math.PI) * 14;
      zp.s = V.lerp(30, 84, k);
      zp.rot = Math.sin(drift * Math.PI * 2) * 0.08 * (1 - k);
      const lq = V.prog(u, 1.55, 0.55);
      if (lq > 0 && lq < 1) { const q = Math.sin(lq * Math.PI); zp.sq = [1 + q * 0.15, 1 - q * 0.12]; }
      if (u >= 2.2 && u < 5.4) { zp.mood = 'calm'; zp.lid = 0.35; zp.look = { x: Math.sin(u * 0.9) * 0.5, y: -0.25 }; }
      if (u >= 5.4 && u < 7.4) { zp.mood = 'wow'; zp.lid = 0.1; zp.look = { x: 0.5, y: -0.35 }; } // spots the gold books
      if (u >= 7.4 && u < 9.8) { zp.mood = u > 8.2 ? 'happy' : 'open'; zp.look = { x: 0.15, y: 0.5 }; } // the dreamers below
      if (u >= 9.8) { zp.mood = 'happy'; zp.lid = 0; zp.look = { x: 0.2, y: -0.1 }; }
      if (pull > 0.3) { zp.mood = 'calm'; zp.look = { x: 0, y: 0 }; }
    }
    const br = V.Z.breath(t, 4);
    const zsc = 1 - 0.06 * pull; // he recedes with the room
    V.Z.draw(t, {
      x: zp.x, y: zp.y + br.y * 5 * zsc, s: zp.s * zsc,
      sq: [zp.sq[0] + br.y * 0.015, zp.sq[1] - br.y * 0.02],
      rot: zp.rot, mood: zp.mood, lid: zp.lid, look: zp.look, seed: 9,
    });

    // ---- the 100 dreamers: a floor of tiny beds sweeps in (7.8–9.6, three rows,
    // back to front); once everyone is asleep (9.7+), every dream-bubble pulses IN SYNC —
    // one shared dream. 卡3 plays over the sweep and the sync.
    if (u >= 7.8) {
      const ROWS = [
        { y: 902, s: 0.5, n: 40, at: 7.8 },
        { y: 972, s: 0.72, n: 34, at: 8.3 },
        { y: 1042, s: 0.95, n: 26, at: 8.8 },
      ];
      const allIn = V.prog(u, 9.4, 0.4);
      // once asleep, every bubble flashes ON the musical beat (features.json) — one shared dream
      const sync = allIn >= 1 ? 0.42 + 0.5 * V.beatPulse(t, 0.55) : 0.55;
      const dim = 1 - 0.18 * pull; // ease back for the closing
      const dgm = glow('dreamer', 'rgba(255,217,138,A)');
      let idx = 0;
      for (const R of ROWS) {
        const wGap = 1920 / R.n;
        for (let c = 0; c < R.n; c++) {
          const i = idx++;
          const j = V.hash(i * 1.37 + 7);
          const at = R.at + (i % 20) * 0.045 + j * 0.2;
          const p = V.prog(u, at, 0.45);
          if (p <= 0) continue;
          const pop = E.outBack(Math.min(1, p), 1.6);
          const x = c * wGap + wGap / 2 + (j - 0.5) * wGap * 0.5;
          const y = R.y + (V.hash(i * 2.9) - 0.5) * 12;
          const s = R.s * Math.max(0.01, pop);
          const a = Math.min(1, p * 1.5) * dim;
          const bx = x + 10 * s, by = y - 30 * s;
          V.blit(dgm, bx - 30 * s, by - 30 * s, 60 * s, 60 * s, { alpha: sync * a, blend: 'screen' });
          V.fill([[x - 24 * s, y - 7 * s], [x + 24 * s, y - 7 * s], [x + 24 * s, y + 4 * s], [x - 24 * s, y + 4 * s]],
            { color: '#1c1338', alpha: 0.92 * a, flat: true, seed: 300 + i });
          V.fill([[x - 21 * s, y - 7 * s], [x + 10 * s, y - 7 * s], [x + 10 * s, y + 2 * s], [x - 21 * s, y + 2 * s]],
            { color: C.spines[i % C.spines.length], alpha: 0.7 * a, flat: true, seed: 310 + i });
          V.dot(x - 15 * s, y - 10 * s, 4.6 * s, '#f2d8b8', { alpha: 0.95 * a, seed: 320 + i });
          V.dot(bx, by, 3 * s, C.gold, { alpha: (0.4 + 0.5 * sync) * a, seed: 330 + i });
        }
      }
    }

    // drifting dust
    V.with2d((ctx) => {
      ctx.fillStyle = 'rgba(200,180,255,0.4)';
      for (let i = 0; i < 26; i++) {
        const h1 = V.hash(i * 9.1), h2 = V.hash(i * 4.7 + 20), h3 = V.hash(i * 2.3 + 50);
        const x = h1 * 1920 + Math.sin(u * 0.24 + h2 * 7) * 34;
        const y = ((h2 * 1200 - u * (9 + h3 * 14)) % 1180 + 1180) % 1180 - 40;
        ctx.globalAlpha = 0.14 + h1 * 0.2;
        ctx.fillRect(x, y, 1.6 + h3 * 2, 1.6 + h3 * 2);
      }
      ctx.globalAlpha = 1;
    });

    V.pop(); // end recede scale

    V.vignette({ amt: 0.42, color: '8,4,20' });
    V.grain({ amt: 0.12, mode: 'multiply' });
  };
})();
