/* dream2.js — 梦2《深海修复厂》 · NREM Stage 3–4  (film t 48–72 s, design u 0–24 s, 1:1)
 * Zzz lands on the repair bed; mini workers ferry glowing repair blocks FROM THEIR HANDS to
 * the sleeper while the power gauge fills; a hanging repair monitor shows a torn muscle
 * (spindle, same design as dream1) knitting back together and a cracked bone welding shut;
 * the cleanup crew sweeps debris into the skip (camera pans right to feature it); the pipe
 * puffs grey waste out while golden growth orbs rain into the sleeper; a far alarm freezes
 * the whole factory mid-step (sleep-inertia gag: one eye cracks open, dizzy swirl); the
 * gauge hits 100% — gold burst, workers cheer, one deep breath (VO 这就是深睡的力量);
 * then the power dies — flickers, the belt grinds to a halt, the factory goes dark, glitch
 * shimmers split the wall, a slender shadow + a pair of eyes stir behind the machines and
 * Zzz's eyes dart left-right under half-closed lids (REM stirring) — glitch hands off to
 * dream3.
 * VO cards (film-local): 0–2.0 修复工厂 · 2.5–4.7 生长激素 · 5.2–7.8 肌肉骨骼 ·
 * 8.1–10.6 清洁小队 · 11.0–13.2 排废物注生长 · 13.8–16.1 被叫醒 · 16.4–18.2 深睡力量 ·
 * 18.9–21.2 不会永远持续 · 21.3–23.6 奇怪的东西苏醒
 * NOTE: every V.ink/V.fill alpha must be > 0 (p5.brush treats alpha 0 as FULL opacity).
 */
(function () {
  const E = V.E;
  const C = {
    bgTop: '#04101f', bgMid: '#071a30', bgBot: '#0b2138',
    ink: '#0a1626',
    steel: '#14335c', steelHi: '#1d4a7c',
    belt: '#0d1e34', tread: '#1e3f66',
    lamp: '#ffb95c',
    gold: '#ffd98a', goldEdge: '#a5813a',
    stitch: '#e0604a',
    grime: '#5a6678',
    worker: '#e3c9a8',
    hat: '#f2b95c',
    wood: '#6a4a3a',
  };

  const glow = (key, col) => V.gfx('d2_glow_' + key, 240, 240, (ctx) => {
    const g = ctx.createRadialGradient(120, 120, 6, 120, 120, 120);
    g.addColorStop(0, col.replace('A', '0.8'));
    g.addColorStop(0.45, col.replace('A', '0.25'));
    g.addColorStop(1, col.replace('A', '0'));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 240, 240);
  });

  const BLOCK = { w: 26, h: 18 };
  function blockDraw(x, y, sc, alpha, rot) {
    if (alpha <= 0.02) return;
    V.push();
    V.translate(x, y);
    V.rotate(rot || 0);
    V.scale(sc, sc);
    V.fill([[-BLOCK.w, -BLOCK.h], [BLOCK.w, -BLOCK.h], [BLOCK.w, BLOCK.h], [-BLOCK.w, BLOCK.h]], { color: C.gold, alpha, flat: true, seed: 61 });
    V.ink([[-BLOCK.w, -BLOCK.h], [BLOCK.w, -BLOCK.h], [BLOCK.w, BLOCK.h], [-BLOCK.w, BLOCK.h]], { w: 1.1, color: C.goldEdge, alpha: 0.95 * alpha, closed: true, seed: 62, taper: [5, 5] });
    V.ink([[-BLOCK.w * 0.55, 0], [BLOCK.w * 0.55, 0]], { w: 0.7, color: C.goldEdge, alpha: 0.6 * alpha, seed: 63, taper: [4, 4] });
    V.pop();
  }

  // stitch points on the sleeper's BODY (sides / lower) — never the face or chin
  const STITCHES = [
    { lx: 0.72, ly: 0.55, seed: 71 }, { lx: -0.70, ly: 0.58, seed: 72 },
    { lx: 0.40, ly: 0.78, seed: 73 }, { lx: -0.44, ly: 0.42, seed: 74 },
    { lx: -0.12, ly: 0.82, seed: 75 },
  ];

  const WORKERS = [
    { base: 300, dir: 1, speed: 52, size: 33, hatSeed: 101, carryFrom: 2.5, lane: 0 },
    { base: 660, dir: -1, speed: 46, size: 30, hatSeed: 102, carryFrom: 2.9, lane: 1 },
    { base: 1180, dir: 1, speed: 50, size: 31, hatSeed: 103, carryFrom: 3.3, lane: 0 },
    { base: 1560, dir: -1, speed: 44, size: 28, hatSeed: 104, carryFrom: 3.7, lane: 1 },
    { base: 900, dir: 1, speed: 40, size: 26, hatSeed: 105, carryFrom: 4.1, lane: 2 },
  ];
  const BELT_Y = 902; // belt surface — feet land here

  function workerPose(w, u, i) {
    const frozen = u >= 13.8 && u < 16.2;             // alarm: the whole factory freezes mid-step
    const scare = 1 - 0.85 * E.io2(V.prog(u, 18.9, 2.0)); // slow to a stop as the power dies
    const uf = u < 13.8 ? u : (u < 16.2 ? 13.8 : u - 2.4); // freeze the clock, resume seamlessly
    const span = 180 + w.lane * 30;
    const ph = uf * w.speed * scare * w.dir / 60 + i * 2.1;
    let x = w.base + Math.sin(ph) * span;
    if (frozen) x += Math.sin(u * 42 + i) * 1.2;      // trembling while frozen
    const dir = Math.cos(ph) >= 0 ? 1 : -1;
    const step = Math.sin(uf * w.speed * scare / 14 + i);
    const hop = u > 16.4 && u < 17.9 ? Math.abs(Math.sin((u - 16.4) * 6.5)) * Math.sin(Math.min(1, Math.max(0, (17.9 - u)) / 0.6) * Math.PI) : 0;
    return { x, y: BELT_Y - w.size * 1.02 - Math.abs(step) * 3 - hop * 12, step, dir, frozen, hop };
  }

  function workerDraw(t, w, u, i, carrying) {
    const p = workerPose(w, u, i);
    const bob = Math.abs(p.step) * 3;
    const face = p.dir;
    let mood = 'calm', lid = 0.4;
    let armA = carrying ? { a: 2.2 + p.step * 0.1, ext: 0.8 } : { a: 0.55 - p.step * 0.25, ext: 0.45 };
    let armB = carrying ? { a: 2.2 - p.step * 0.1, ext: 0.8 } : { a: 0.55 + p.step * 0.25, ext: 0.45 };
    if (p.frozen) { mood = 'wow'; armA = { a: 2.3, ext: 0.85 }; armB = { a: 2.3, ext: 0.85 }; }
    else if (p.hop > 0.01) { mood = 'happy'; armA = { a: 2.25, ext: 0.9 }; armB = { a: 2.25, ext: 0.9 }; }
    else if (u >= 18.9) { mood = 'worried'; armA = { a: 2.5, ext: 0.8 }; armB = { a: 2.5, ext: 0.8 }; } // hands to head
    V.Z.draw(t, {
      x: p.x, y: p.y - bob, s: w.size,
      sq: [1 + Math.abs(p.step) * 0.02, 1 - Math.abs(p.step) * 0.03],
      rot: p.step * 0.05,
      mood, lid,
      armL: armA, armR: armB,
      hat: C.hat, seed: w.hatSeed, look: { x: 0.2 * face, y: 0 },
    });
    if (carrying) {
      const g = glow('blk', 'rgba(255,214,130,A)');
      V.blit(g, p.x - 46, p.y - w.size * 2.5 - 34, 92, 92, { alpha: 0.5 + 0.15 * Math.sin(u * 4 + i), blend: 'screen' });
      blockDraw(p.x, p.y - w.size * 2.35, 0.9, 1, Math.sin(u * 2 + i) * 0.08);
    }
    return p;
  }

  function stitchFX(t, u, zx, zy, zs) {
    for (let k = 0; k < STITCHES.length; k++) {
      const st = STITCHES[k];
      const at = 3.7 + k * 0.52;
      const p = V.prog(u, at, 2.2);
      if (p <= 0 || p >= 1) continue;
      const px = zx + st.lx * zs, py = zy + st.ly * zs;
      if (p < 0.7) {
        const a = 1 - p / 0.7;
        V.ink([[px - zs * 0.09, py - zs * 0.03], [px - zs * 0.02, py + zs * 0.04], [px + zs * 0.09, py - zs * 0.03]],
          { w: 1.6, color: C.stitch, alpha: 0.85 * a, seed: st.seed, smooth: true, taper: [4, 4] });
      }
      if (p > 0.45) {
        const a = (p - 0.45) / 0.55;
        V.dot(px, py, zs * 0.05, C.gold, { alpha: 0.8 * a, seed: st.seed });
        const g = glow('heal', 'rgba(255,214,130,A)');
        V.blit(g, px - 24, py - 24, 48, 48, { alpha: 0.5 * a, blend: 'screen' });
      }
    }
  }

  // blocks fly FROM the nearest carrying worker's hands (not from thin air)
  function transferFX(u, zx, zy, zs) {
    for (let k = 0; k < 5; k++) {
      const at = 2.7 + k * 0.52;
      const p = V.prog(u, at, 1.0);
      if (p <= 0 || p >= 1) continue;
      const st = STITCHES[k];
      const tx = zx + st.lx * zs * 0.9, ty = zy + st.ly * zs * 0.9;
      // nearest carrying worker at launch time
      let sx = 960 + (k - 2) * 130 + 40, sy = BELT_Y - 60, best = 1e9;
      for (let i = 0; i < WORKERS.length; i++) {
        const w = WORKERS[i];
        if (at < w.carryFrom) continue;
        const wp = workerPose(w, at, i);
        const d = Math.abs(wp.x - tx);
        if (d < best) { best = d; sx = wp.x; sy = wp.y - w.size * 2.2; }
      }
      const x0 = sx, y0 = sy;
      const side = st.lx >= 0 ? 1 : -1;
      const appX = tx + side * 66, appY = BELT_Y - 88;
      // two-phase flight: skim along the belt to OUTSIDE the body, then rise up the body
      // edge to the stitch — the path never crosses the sleeper's face
      let x, y;
      if (p < 0.55) {
        const e1 = E.io3(p / 0.55);
        x = V.lerp(x0, appX, e1);
        y = V.lerp(y0, appY, e1) - Math.sin((p / 0.55) * Math.PI) * 14;
      } else {
        const e2 = E.io3((p - 0.55) / 0.45);
        x = V.lerp(appX, tx, e2);
        y = V.lerp(appY, ty, e2) - Math.sin(((p - 0.55) / 0.45) * Math.PI) * 10;
      }
      const g = glow('blk', 'rgba(255,214,130,A)');
      V.blit(g, x - 46, y - 46, 92, 92, { alpha: 0.6, blend: 'screen' });
      blockDraw(x, y, 0.85, 1, Math.sin(p * 6) * 0.15);
      for (let q = 1; q <= 3; q++) {
        const pp = Math.max(0, p - q * 0.06);
        let tx2, ty2;
        if (pp < 0.55) {
          const e2 = E.io3(pp / 0.55);
          tx2 = V.lerp(x0, appX, e2); ty2 = V.lerp(y0, appY, e2) - Math.sin((pp / 0.55) * Math.PI) * 14;
        } else {
          const e2 = E.io3((pp - 0.55) / 0.45);
          tx2 = V.lerp(appX, tx, e2); ty2 = V.lerp(appY, ty, e2) - Math.sin(((pp - 0.55) / 0.45) * Math.PI) * 10;
        }
        V.dot(tx2, ty2, 3.2 - q * 0.8, C.gold, { alpha: (1 - q / 4) * 0.8, seed: 80 + k * 3 + q });
      }
    }
  }

  const SC = (V.scenes.dream2 = {});
  SC.cam = function (t, u) {
    // static camera — the factory is a fixed stage: no zoom, no pan, no black edges.
    // All storytelling lives in the scene animation; main.js still layers its global
    // scene-boundary beat bump on top.
    return { x: 960, y: 540, z: 1 };
  };

  SC.draw = function (t, uRaw, meta) {
    const u = uRaw * (24 / Math.max(1, meta.t1 - meta.t0)); // design 24 s — 1:1 with film

    // ---- baked deep background (readability pass: machines/windows one stop brighter)
    V.bake('d2_bg', () => {
      V.bg(C.bgTop);
      V.gradient([[0, C.bgTop], [0.5, C.bgMid], [1, C.bgBot]], 90);
      V.with2d((ctx) => {
        // overhead pipes
        ctx.strokeStyle = 'rgba(16,44,78,0.95)'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(-20, 200); ctx.lineTo(1940, 200); ctx.stroke();
        ctx.strokeStyle = 'rgba(12,36,66,0.95)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(-20, 228); ctx.lineTo(1940, 228); ctx.stroke();
        // back machines
        ctx.fillStyle = 'rgba(10,30,56,0.92)';
        for (const [x, y, w, h] of [[120, 420, 200, 520], [1720, 380, 240, 560], [420, 260, 130, 260], [1430, 300, 150, 220]]) {
          ctx.beginPath(); ctx.roundRect(x, y, w, h, 60); ctx.fill();
        }
        ctx.fillStyle = 'rgba(12,34,64,0.92)';
        for (const [x, y, w, h] of [[60, 760, 300, 180], [1580, 740, 340, 200]]) {
          ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.fill();
        }
        // window lights — brighter, bigger
        for (const [x, y] of [[180, 500], [230, 620], [1790, 470], [1840, 600], [480, 330], [1490, 360]]) {
          ctx.fillStyle = 'rgba(255,185,92,0.75)';
          ctx.beginPath(); ctx.roundRect(x, y, 26, 38, 6); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(10,28,52,0.95)'; ctx.lineWidth = 26;
        ctx.beginPath(); ctx.moveTo(-20, 130); ctx.lineTo(1940, 130); ctx.stroke();
      });
    });

    // ---- dim dust
    V.with2d((ctx) => {
      ctx.fillStyle = 'rgba(160,190,230,0.4)';
      for (let i = 0; i < 30; i++) {
        const h1 = V.hash(i * 13.7), h2 = V.hash(i * 7.9 + 40), h3 = V.hash(i * 3.3 + 80);
        const x = h1 * 1920 + Math.sin(u * 0.22 + h2 * 9) * 40;
        const y = ((h2 * 1200 - u * (8 + h3 * 12)) % 1180 + 1180) % 1180 - 50;
        ctx.globalAlpha = 0.14 + h1 * 0.2;
        ctx.fillRect(x, y, 1.5 + h3 * 2, 1.5 + h3 * 2);
      }
      ctx.globalAlpha = 1;
    });

    // ---- conveyor belt: steady, then grinds to a halt as the power dies
    const beltSpd = 40 * (1 - E.io2(V.prog(u, 18.9, 2.2)));
    const treadOff = (u * beltSpd) % 96;
    V.fill([[-40, 900], [1960, 900], [1960, 1010], [-40, 1010]], { color: C.belt, alpha: 1, flat: true, seed: 90 });
    V.ink([[-40, 900], [1960, 900]], { w: 2, color: C.steelHi, alpha: 0.9, seed: 91, taper: [0, 0] });
    V.ink([[-40, 1010], [1960, 1010]], { w: 1.5, color: C.ink, alpha: 0.9, seed: 92, taper: [0, 0] });
    for (let x = -96; x < 1960; x += 96) {
      const xx = x - treadOff;
      V.ink([[xx, 906], [xx + 44, 906]], { w: 3.2, color: C.tread, alpha: 0.8, seed: 100 + x, taper: [2, 2] });
    }
    for (let rx = 120; rx < 1920; rx += 320) {
      const rr = 26;
      const spin = (u * beltSpd / (2 * Math.PI * rr)) * Math.PI * 2;
      V.fill(V.ellipsePts(rx, 958, rr, rr, 16), { color: C.steel, alpha: 1, flat: true, seed: rx });
      V.ink(V.ellipsePts(rx, 958, rr, rr, 16), { w: 1.2, color: C.steelHi, alpha: 0.9, seed: rx + 1, closed: true, taper: [4, 4] });
      for (let q = 0; q < 3; q++) {
        const a = spin + (q * Math.PI * 2) / 3;
        V.ink([[rx, 958], [rx + Math.cos(a) * rr * 0.8, 958 + Math.sin(a) * rr * 0.8]], { w: 1, color: C.steelHi, alpha: 0.8, seed: rx + q, taper: [3, 3] });
      }
    }
    V.with2d((ctx) => {
      ctx.fillStyle = C.grime;
      for (let i = 0; i < 9; i++) {
        const h = V.hash(i * 17.1);
        const x = ((h * 2200 - u * beltSpd * (0.6 + h * 0.5)) % 2200 + 2200) % 2200 - 140;
        const y = 908 + h * 40;
        ctx.globalAlpha = 0.5;
        ctx.beginPath(); ctx.arc(x, y, 3 + h * 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    // ---- steam vent on the overhead pipe (till the lights die)
    const steamGate = 1 - E.io2(V.prog(u, 19.5, 1.6));
    if (steamGate > 0.02) {
      const sp = V.fract(u / 2.4);
      if (sp < 0.5) {
        const sa = Math.sin(sp * 2 * Math.PI) * steamGate;
        for (let q = 0; q < 3; q++) {
          const qq = sp * 2 + q * 0.18;
          if (qq > 1) continue;
          V.dot(1350 + Math.sin(qq * 7 + q) * 8, 206 - qq * 46, 6 + qq * 10, '#a8c0d8', { alpha: 0.28 * (1 - qq) * sa, seed: 155 + q });
        }
      }
    }

    // ---- repair gantry + lamp (warning stripes; lamp flares at the power peak, dies after)
    const burst = Math.sin(Math.min(1, Math.max(0, V.prog(u, 16.4, 1.9))) * Math.PI); // 深睡的力量 gold burst
    const dimA = 0.32 * E.io2(V.prog(u, 18.9, 2.2)) + 0.34 * E.io2(V.prog(u, 21.3, 1.6));
    const lampA = (0.55 + 0.35 * burst + 0.22 * V.beatPulse(t, 0.3)) * (1 - dimA * 0.9);
    V.fill([[700, 470], [1220, 470], [1180, 520], [740, 520]], { color: C.steel, alpha: 0.95, flat: true, seed: 110 });
    V.ink([[700, 470], [1220, 470], [1180, 520], [740, 520]], { w: 1.4, color: C.steelHi, alpha: 0.9, closed: true, seed: 111 });
    for (let sx = 760; sx < 1180; sx += 44) { // warning stripes along the beam edge
      V.fill([[sx, 506], [sx + 22, 506], [sx + 14, 518], [sx - 8, 518]], { color: sx % 88 === 0 ? C.gold : C.steelHi, alpha: 0.55, flat: true, seed: sx });
    }
    for (const px of [740, 1180]) {
      V.ink([[px, 520], [px, 620]], { w: 5, color: C.steel, alpha: 0.9, seed: px, taper: [4, 4] });
    }
    V.ink([[960, 130], [960, 250]], { w: 2.4, color: C.ink, alpha: 0.9, seed: 120, taper: [4, 4] });
    V.fill([[920, 250], [1000, 250], [978, 292], [942, 292]], { color: C.steel, alpha: 1, flat: true, seed: 121 });
    V.ink([[920, 250], [1000, 250], [978, 292], [942, 292]], { w: 1.3, color: C.steelHi, alpha: 0.9, closed: true, seed: 122 });
    const lampG = glow('lamp', 'rgba(255,185,92,A)');
    V.blit(lampG, 960 - 170, 292 - 30, 340, 380, { alpha: 0.5 * lampA, blend: 'screen' });
    V.blit(lampG, 960 - 260, 620 - 60, 520, 500, { alpha: 0.3 * lampA, blend: 'screen' });

    // ---- repair monitor hanging on the left gantry leg: the mend plays on screen
    const MPX = 720, MPY = 592;
    {
      const mflick = 0.85 + 0.15 * Math.sin(u * 3.1);
      V.ink([[MPX, 497], [MPX, 470]], { w: 2.4, color: C.ink, alpha: 0.9, seed: 125, taper: [4, 4] });
      V.fill([[MPX - 118, MPY - 98], [MPX + 118, MPY - 98], [MPX + 118, MPY + 92], [MPX - 118, MPY + 92]], { color: '#10233e', alpha: 0.96, flat: true, seed: 126 });
      V.ink([[MPX - 118, MPY - 98], [MPX + 118, MPY - 98], [MPX + 118, MPY + 92], [MPX - 118, MPY + 92]], { w: 1.8, color: '#3a6ea8', alpha: 0.95, closed: true, seed: 127 });
      const sg0 = glow('screen', 'rgba(120,200,240,A)');
      V.blit(sg0, MPX - 90, MPY - 70, 180, 140, { alpha: 0.18 * mflick, blend: 'screen' });
    }

    // ---- bed (straight legs + foot caps)
    V.fill([[830, 690], [1090, 690], [1090, 736], [830, 736]], { color: C.steel, alpha: 1, flat: true, seed: 130 });
    V.ink([[830, 690], [1090, 690], [1090, 736], [830, 736]], { w: 1.4, color: C.steelHi, alpha: 0.9, closed: true, seed: 131 });
    V.fill([[850, 676], [1070, 676], [1070, 694], [850, 694]], { color: '#3c6ea0', alpha: 0.9, flat: true, seed: 132 });
    V.ink([[850, 676], [1070, 676], [1070, 694], [850, 694]], { w: 1, color: C.steelHi, alpha: 0.8, closed: true, seed: 133 });
    for (const lx of [848, 1072]) {
      const dir2 = lx < 960 ? -1 : 1;
      V.ink([[lx, 736], [lx + dir2 * 6, 792]], { w: 4.5, color: C.steel, alpha: 0.9, seed: lx, taper: [3, 3] });
      V.ink([[lx - 12 + dir2 * 6, 794], [lx + 14 + dir2 * 6, 794]], { w: 3, color: C.steelHi, alpha: 0.85, seed: lx + 2 });
    }

    // ---- Zzz (state machine with reactions)
    let zp = null;
    {
      const land = E.out3(V.prog(u, 0.1, 2.0));
      const lp2 = V.prog(u, 2.0, 0.9);
      const bounce = Math.sin(Math.max(0, lp2) * Math.PI) * Math.exp(-Math.max(0, lp2) * 3) * 26;
      const settle = E.io2(V.prog(u, 3.4, 1.8));
      let y = V.lerp(-120, 610, land) - bounce + settle * 34;
      let sq = [1, 1];
      if (lp2 > 0 && lp2 < 1) { const q = Math.sin(lp2 * Math.PI); sq = [1 + q * 0.16, 1 - q * 0.14]; }
      sq = [sq[0] + settle * 0.06, sq[1] - settle * 0.05];
      let rot = Math.sin(u * 1.2) * 0.04 * (1 - settle) + settle * 0.1;
      let mood = 'sleep', lid = 0, look = { x: 0, y: 0 };
      const zzzFall = V.prog(u, 0.4, 0.6) * (1 - V.prog(u, 2.4, 1.2));
      const zzzDeep = V.prog(u, 3.0, 2) * (1 - V.prog(u, 13.2, 1.5));
      let zzzA = Math.max(zzzFall, zzzDeep * 0.8);
      // stitches being applied: tiny jolts at each landing
      for (let k = 0; k < 5; k++) {
        const tl = 3.7 + k * 0.52;
        const tw = V.prog(u, tl, 0.35);
        if (tw > 0 && tw < 1) { const q = Math.sin(tw * Math.PI); y -= q * 4; rot += q * 0.015 * (k % 2 ? 1 : -1); }
      }
      if (u >= 2.0 && u < 3.0) { mood = 'wow'; lid = 0.4; zzzA = 0; }
      else if (u >= 3.0 && u < 13.8) { mood = u > 4.4 ? 'sleep' : 'calm'; lid = 0.5 + 0.5 * V.prog(u, 3.4, 3.2); }
      else if (u >= 13.8 && u < 16.2) { // sleep inertia: eyes crack open, dizzy swirl, groggy drift
        mood = 'worried'; lid = 0.75;
        look = { x: Math.sin(u * 1.5) * 0.4, y: 0.15 };
        zzzA = 0;
      }
      else if (u >= 16.2 && u < 18.9) { // the power peak: one long satisfied breath
        const db = Math.sin(V.prog(u, 16.5, 1.6) * Math.PI);
        y -= db * 10; sq = [sq[0] + db * 0.05, sq[1] - db * 0.05];
        mood = u > 17.2 ? 'happy' : 'calm'; lid = 1;
        look = { x: 0, y: 0 };
      }
      else if (u >= 18.9 && u < 21.3) { mood = 'sleep'; lid = 1; }
      else if (u >= 21.3) { // REM stirring: eyes dart under half-closed lids
        mood = 'calm'; lid = 0.85;
        look = { x: Math.sin(u * 10) * 0.9, y: 0.1 };
        rot += Math.sin(u * 18) * 0.015;
      }
      zp = { x: 960, y, s: 92, sq, rot, mood, lid, look, zzz: zzzA };
    }
    const br = V.Z.breath(t, 4.6);
    V.Z.draw(t, {
      x: zp.x, y: zp.y + br.y * 4, s: zp.s,
      sq: [zp.sq[0] + br.y * 0.015, zp.sq[1] - br.y * 0.02],
      rot: zp.rot, mood: zp.mood, lid: zp.lid, look: zp.look,
      hat: C.hat, seed: 9, zzz: zp.zzz,
    });
    // dizzy swirl over the groggy sleeper
    {
      const dp = V.prog(u, 14.3, 1.3);
      if (dp > 0 && dp < 1) {
        const da = Math.sin(dp * Math.PI) * 0.7;
        const pts = [];
        for (let k = 0; k < 16; k++) { const q = k / 16, an = q * Math.PI * 3.5 + u * 2; pts.push([zp.x + Math.cos(an) * (5 + q * 11), zp.y - zp.s * 1.45 + Math.sin(an) * (5 + q * 11) * 0.8]); }
        V.ink(pts, { w: 1.4, color: '#cfd8ff', alpha: da, seed: 128, smooth: true, taper: [6, 4] });
      }
    }

    // ---- workers (carry -> freeze mid-step at the alarm -> cheer at the peak -> panic as it dies)
    for (let i = 0; i < WORKERS.length; i++) {
      const w = WORKERS[i];
      const carrying = u >= w.carryFrom && u < 13.5 && (Math.sin(u * 1.3 + i * 2.1) > -0.55);
      workerDraw(t, w, u, i, carrying);
    }
    transferFX(u, zp.x, zp.y, zp.s);
    stitchFX(t, u, zp.x, zp.y, zp.s);

    // landing dust
    {
      const p = V.prog(u, 2.0, 0.9);
      if (p > 0 && p < 1) {
        for (let q = 0; q < 4; q++) {
          const a = (q / 4) * Math.PI * 2 + 0.5;
          const rr = 20 + E.out3(p) * 70;
          V.dot(960 + Math.cos(a) * rr, 700 + Math.sin(a) * rr * 0.4, 8 * (1 - p), '#3c5a80', { alpha: 0.5 * (1 - p), seed: 140 + q });
        }
      }
    }

    // ---- power gauge on the gantry leg: fills with every delivered block, bursts at the peak
    {
      const lvl = V.prog(u, 3.7, 2.1); // five blocks land 3.7-5.8
      const gx = 1180, gy = 565, gs = 1.3;
      V.push();
      V.translate(gx, gy);
      V.scale(gs, gs);
      V.fill([[-13, -56], [13, -56], [13, 56], [-13, 56]], { color: '#10233e', alpha: 0.95, flat: true, seed: 300 });
      V.ink([[-13, -56], [13, -56], [13, 56], [-13, 56]], { w: 1.6, color: '#3a6ea8', alpha: 0.9, closed: true, seed: 301 });
      for (let q = 0; q < 4; q++) V.ink([[-13, 32 - q * 22], [-6, 32 - q * 22]], { w: 1, color: '#3a6ea8', alpha: 0.7, seed: 302 + q });
      const fh = 100 * Math.min(1, lvl);
      V.fill([[-8, 52 - fh], [8, 52 - fh], [8, 52], [-8, 52]], { color: C.gold, alpha: 0.92, flat: true, seed: 306 });
      V.pop();
      if (lvl >= 1 && burst > 0.02) { // 100%: the gauge flares
        const gg = glow('blk', 'rgba(255,214,130,A)');
        V.blit(gg, gx - 90, gy - 90, 180, 180, { alpha: 0.7 * burst, blend: 'screen' });
        for (let q = 0; q < 4; q++) {
          const a = q * Math.PI / 2 + 0.5;
          V.ink([[gx + Math.cos(a) * 22, gy + Math.sin(a) * 22 * 1.15], [gx + Math.cos(a) * (34 + burst * 14), gy + Math.sin(a) * (39 + burst * 16)]],
            { w: 2, color: C.gold, alpha: 0.85 * burst, seed: 310 + q, taper: [4, 5] });
        }
      }
    }

    // ---- repair monitor content: spindle muscle knits + cracked bone welds (same muscle
    // design as dream1 — one visual language across dreams)
    {
      const mv = V.prog(u, 5.2, 0.6) * (1 - V.prog(u, 8.2, 0.6));
      if (mv > 0.015) {
        const mend = E.io3(V.prog(u, 5.4, 1.5));
        const strong = V.prog(u, 7.0, 1.5);
        const pulse = 1 + 0.05 * strong * Math.sin(u * 6);
        const sg = glow('strong', 'rgba(255,214,130,A)');
        // muscle spindle (torn -> knit -> flex)
        {
          const my = MPY - 34, mw = 96;
          const flexK = V.prog(u, 7.0, 1.5) * (1 - V.prog(u, 8.1, 0.4));
          const fy = 1 + 0.2 * Math.abs(Math.sin((u - 7.0) * 7.5)) * flexK;
          V.blit(sg, MPX - 60, my - 52, 120, 104, { alpha: 0.4 * strong * mv, blend: 'screen' });
          V.push();
          V.translate(MPX, my);
          V.scale(pulse * (2 - fy) * 0.72, pulse * fy * 0.72);
          const L = 96, th = 34;
          const top = [], bot = [];
          for (let q = 0; q <= 10; q++) {
            const x = -L / 2 + (q / 10) * L;
            const bulge = (th / 2) * Math.sin((q / 10) * Math.PI);
            top.push([x, -bulge]);
            bot.push([x, bulge]);
          }
          const sp2 = top.concat(bot.slice().reverse());
          V.fill(sp2, { color: '#b0526a', alpha: mv, flat: true, seed: 320, smooth: true });
          V.ink(sp2, { w: 1.5, color: '#7a3550', alpha: mv, closed: true, seed: 321, smooth: true });
          V.ink(V.ellipsePts(-L / 2, 0, 6, 9, 8), { w: 1.3, color: '#7a3550', alpha: mv, closed: true, seed: 322, smooth: true });
          V.ink(V.ellipsePts(L / 2, 0, 6, 9, 8), { w: 1.3, color: '#7a3550', alpha: mv, closed: true, seed: 323, smooth: true });
          const gap = 26 * (1 - mend);
          for (let q = -1; q <= 1; q++) {
            const fy2 = q * 8;
            if (gap > 1) {
              V.ink([[-L / 2 + 8, fy2], [-gap / 2, fy2]], { w: 1.9, color: '#e8b8c8', alpha: mv, seed: 324 + q, taper: [4, 4] });
              V.ink([[gap / 2, fy2], [L / 2 - 8, fy2]], { w: 1.9, color: '#e8b8c8', alpha: mv, seed: 327 + q, taper: [4, 4] });
            } else {
              V.ink([[-L / 2 + 8, fy2], [L / 2 - 8, fy2]], { w: 1.9, color: '#e8b8c8', alpha: mv, seed: 324 + q, taper: [4, 4] });
            }
          }
          if (mend >= 0.92) {
            const sa = V.prog(u, 6.9, 0.5);
            V.ink([[-6, -10], [6, 0], [-6, 10]], { w: 1.8, color: C.stitch, alpha: (1 - sa) * 0.9 * mv, seed: 330, smooth: true, taper: [4, 4] });
          }
          V.pop();
          if (flexK > 0.1 && Math.abs(Math.sin((u - 7.0) * 7.5)) > 0.55) { // power lines on the flex peak
            const fa = flexK * mv * ((Math.abs(Math.sin((u - 7.0) * 7.5)) - 0.55) / 0.45);
            for (let q = -2; q <= 2; q++) {
              const a = -Math.PI / 2 + q * 0.4;
              V.ink([[MPX + q * 18, my - 20 * fy - 3], [MPX + q * 18 + Math.cos(a) * 12, my - 20 * fy - 14 + Math.sin(a) * 8]],
                { w: 1.6, color: C.gold, alpha: 0.75 * fa, seed: 350 + q, taper: [4, 4] });
            }
          }
        }
        // bone: crack welds shut with sparks, gleam sweep, density pulse
        {
          const by = MPY + 52, bw2 = 116, sh = 15;
          V.blit(sg, MPX - 70, by - 52, 140, 104, { alpha: 0.5 * strong * mv, blend: 'screen' });
          V.push();
          V.translate(MPX, by);
          V.scale(pulse * 0.68, pulse * 0.68);
          V.fill([[-bw2 / 2 + 16, -sh], [bw2 / 2 - 16, -sh], [bw2 / 2 - 16, sh], [-bw2 / 2 + 16, sh]], { color: '#e8dcc4', alpha: mv, flat: true, seed: 360 });
          V.fill(V.ellipsePts(-bw2 / 2 + 14, 0, 21, 21, 12), { color: '#e8dcc4', alpha: mv, flat: true, seed: 361, smooth: true });
          V.fill(V.ellipsePts(bw2 / 2 - 14, 0, 21, 21, 12), { color: '#e8dcc4', alpha: mv, flat: true, seed: 362, smooth: true });
          for (const ex of [-bw2 / 2 + 14, bw2 / 2 - 14]) {
            V.ink(V.ellipsePts(ex, 0, 21, 21, 12), { w: 1.3, color: '#a89878', alpha: mv, closed: true, seed: 363 + (ex > 0 ? 1 : 0), smooth: true });
            V.ink([[ex, -sh], [ex, sh]], { w: 1.3, color: '#a89878', alpha: mv, seed: 365 + (ex > 0 ? 1 : 0) });
          }
          V.ink([[-bw2 / 2 + 14, -sh], [bw2 / 2 - 14, -sh]], { w: 1.3, color: '#a89878', alpha: mv, seed: 367 });
          V.ink([[-bw2 / 2 + 14, sh], [bw2 / 2 - 14, sh]], { w: 1.3, color: '#a89878', alpha: mv, seed: 368 });
          if (mend < 0.97) {
            const cw = 9 * (1 - mend);
            V.ink([[0, -sh - 2], [cw * 0.6, -sh * 0.4], [-cw * 0.4, 0], [cw * 0.5, sh * 0.5], [-cw * 0.3, sh + 2]],
              { w: 2, color: C.stitch, alpha: mv, seed: 369, smooth: true, taper: [4, 4] });
          } else {
            const wp = V.prog(u, 6.9, 0.6);
            if (wp > 0 && wp < 1) {
              for (let q = 0; q < 4; q++) {
                const a = (q / 4) * Math.PI * 2 + 1.1;
                V.dot(Math.cos(a) * (12 + wp * 22), Math.sin(a) * (8 + wp * 16), 3 * (1 - wp), C.gold, { alpha: (1 - wp) * 0.9, seed: 370 + q });
              }
            }
            const gs2 = V.prog(u, 7.4, 0.9);
            if (gs2 > 0 && gs2 < 1) {
              const gx0 = -bw2 / 2 - 6 + gs2 * (bw2 + 16);
              V.ink([[gx0, -sh - 3], [gx0 + 8, sh + 3]], { w: 4, color: '#fff6dc', alpha: Math.sin(gs2 * Math.PI) * 0.85 * mv, seed: 374, taper: [6, 6] });
            }
            const sk = V.prog(u, 8.0, 0.5);
            if (sk > 0 && sk < 1) {
              V.ink([[-8, 0], [8, 0]], { w: 1.4, color: C.gold, alpha: (1 - sk) * 0.9 * mv, seed: 375, taper: [4, 4] });
              V.ink([[0, -8], [0, 8]], { w: 1.4, color: C.gold, alpha: (1 - sk) * 0.9 * mv, seed: 376, taper: [4, 4] });
            }
          }
          V.pop();
        }
      }
    }

    // ---- cleanup crew sweeps the debris into the skip (8.1-11.4, camera pans right)
    if (u >= 8.1 && u < 11.8) {
      const cp = V.prog(u, 8.3, 2.6);
      const skipA = 1 - V.prog(u, 11.0, 0.6);
      const skp = Math.max(0.01, E.outBack(Math.min(1, V.prog(u, 8.3, 0.7)), 1.6)) * Math.max(0.01, skipA);
      let lidA = 0;
      for (const L of [0.42, 0.58, 0.74]) { const q = (cp - L) / 0.12; if (q > 0 && q < 1) lidA += 1 - q; }
      // the skip sits ON the belt on a small pedestal
      V.push();
      V.translate(1690, 868);
      V.scale(skp, skp);
      V.fill([[-58, -26], [58, -26], [50, 30], [-50, 30]], { color: '#2a3c58', alpha: 0.95 * Math.max(0.01, skipA), flat: true, seed: 350 });
      V.ink([[-58, -26], [58, -26], [50, 30], [-50, 30]], { w: 1.6, color: C.steelHi, alpha: 0.9 * skipA, closed: true, seed: 351 });
      V.ink([[-50, 30], [-38, 32]], { w: 4, color: C.steel, alpha: 0.9 * skipA, seed: 352, taper: [2, 2] });
      V.ink([[50, 30], [38, 32]], { w: 4, color: C.steel, alpha: 0.9 * skipA, seed: 353, taper: [2, 2] });
      V.push();
      V.translate(0, -28);
      V.rotate(-1.1 * lidA);
      V.fill([[-60, -6], [60, -6], [60, 6], [-60, 6]], { color: '#33506e', alpha: 0.95 * Math.max(0.01, skipA), flat: true, seed: 354 });
      V.ink([[-60, -6], [60, -6], [60, 6], [-60, 6]], { w: 1.4, color: C.steelHi, alpha: 0.9 * skipA, closed: true, seed: 356 });
      V.pop();
      V.ink([[-58, -26], [58, -26]], { w: 3, color: C.gold, alpha: 0.8 * skipA, seed: 357, taper: [4, 4] });
      V.pop();
      V.blit(glow('skip', 'rgba(255,214,130,A)'), 1690 - 70, 868 - 50, 140, 120, { alpha: 0.35 * skp, blend: 'screen' });
      // landing puffs at the skip mouth
      for (const L of [0.42, 0.58, 0.74]) {
        const q = (cp - L) / 0.2;
        if (q > 0 && q < 1) {
          const pa = 0.55 * (1 - q) * skipA;
          if (pa > 0.02) {
            for (let s2 = 0; s2 < 3; s2++) {
              V.dot(1690 + (s2 - 1) * 24, 838 - q * 20, 5 * (1 - q), '#9aacbe', { alpha: pa, seed: 358 + s2 });
            }
          }
        }
      }
      const chunk = (cx3, cy3, cs, rr, ca) => {
        if (ca <= 0.02) return;
        V.push();
        V.translate(cx3, cy3);
        V.rotate(rr);
        V.fill([[-cs, -cs * 0.5], [0, -cs], [cs, -cs * 0.4], [cs * 0.7, cs * 0.5], [-cs * 0.6, cs * 0.6]],
          { color: '#5a6678', alpha: ca, flat: true, seed: 360 + Math.round(cx3) });
        V.ink([[-cs, -cs * 0.5], [0, -cs], [cs, -cs * 0.4], [cs * 0.7, cs * 0.5], [-cs * 0.6, cs * 0.6]],
          { w: 1, color: '#8a96a8', alpha: ca * 0.8, closed: true, seed: 361 + Math.round(cx3) });
        V.pop();
      };
      for (const dx of [480, 1420]) {
        for (let q = 0; q < 3; q++) {
          const hx = dx + (q - 1) * 34 + (V.hash(dx + q) - 0.5) * 20;
          const hy = 888 + (V.hash(dx * 2 + q) - 0.5) * 10;
          const cs = 15 - q * 3;
          const rr0 = V.hash(dx + q * 3) * 1.5 + u * 0.2;
          const fly0 = 0.25 + q * 0.17, fly1 = fly0 + 0.2;
          if (cp < fly0) {
            chunk(hx, hy, cs, rr0, (1 - cp * 0.4) * 0.9 * skipA);
          } else if (cp <= fly1) {
            const e2 = E.io3((cp - fly0) / 0.2);
            chunk(V.lerp(hx, 1690, e2), V.lerp(hy, 838, e2) - Math.sin(e2 * Math.PI) * 110, cs * (1 - 0.4 * e2), rr0 + e2 * 3, 0.9 * skipA);
          }
        }
        const walk = E.io2(Math.min(1, V.prog(u, 8.3, 0.8)));
        const out = V.prog(u, 10.8, 0.7);
        const wx = dx + (1 - walk) * 260 - out * 320;
        const wy = 876;
        const sweep = Math.sin(u * 9 + dx) * 0.5;
        V.Z.draw(t, {
          x: wx, y: wy, s: 26, sq: [1, 1], rot: 0,
          mood: 'calm', lid: 0.4, seed: 310 + dx, hat: C.hat,
          armL: { a: 1.1 + sweep, ext: 0.85 }, armR: { a: 0.4, ext: 0.5 },
          look: { x: 0.4, y: 0.3 },
        });
        V.ink([[wx - 6, wy + 4], [wx - 38 - sweep * 10, 894]], { w: 3, color: C.wood, alpha: 0.95 * (1 - out), seed: dx + 1, taper: [3, 3] });
        V.ink([[wx - 6, wy + 4], [wx - 38 - sweep * 10, 894]], { w: 6, color: '#c8b090', alpha: 0.5 * (1 - out), seed: dx + 2, taper: [3, 3] });
      }
    }

    // ---- "Out with the waste. In with the growth." (11.0-13.5): pipe puffs grey waste,
    // golden growth orbs rain into the sleeper (he visibly fills out as one lands)
    let gpb = 0;
    {
      const wg = V.prog(u, 11.0, 0.5) * (1 - V.prog(u, 13.2, 0.5));
      if (wg > 0.015) {
        V.ink([[1700, 556], [1795, 592], [1858, 592]], { w: 9, color: '#1d4a7c', alpha: 0.9 * wg, seed: 380, smooth: true, taper: [10, 8] });
        V.ink([[1700, 556], [1795, 592], [1858, 592]], { w: 3, color: '#2a6ea8', alpha: 0.8 * wg, seed: 381, smooth: true, taper: [8, 6] });
        for (let q = 0; q < 3; q++) {
          const pp = V.fract(u * 0.85 + q / 3);
          if (pp > 0.62) continue;
          const px = 1770 + pp * 130;
          const py = 590 + Math.sin(pp * 9 + q * 2) * 14;
          const pa = (1 - pp / 0.62) * wg;
          V.fill(V.ellipsePts(px, py, 13 + pp * 16, 10 + pp * 12, 10), { color: '#7a8a9c', alpha: 0.55 * pa, flat: true, seed: 382 + q, smooth: true });
          V.ink(V.ellipsePts(px, py, 13 + pp * 16, 10 + pp * 12, 10), { w: 1.1, color: '#9aacbe', alpha: 0.6 * pa, closed: true, seed: 383 + q, smooth: true });
          for (let s2 = 0; s2 < 2; s2++) {
            const sx0 = px - 6 + s2 * 12, sy0 = py - 16 - pp * 10;
            V.ink([[sx0 - 3, sy0], [sx0, sy0 - 7], [sx0 + 3, sy0 - 2], [sx0 + 5, sy0 - 10]],
              { w: 1.3, color: '#8a9cb0', alpha: 0.55 * pa, seed: 384 + q * 2 + s2, smooth: true, taper: [3, 3] });
          }
        }
        for (let q = 0; q < 4; q++) {
          const gp = V.fract(u * 0.5 + q / 4);
          const gx = 960 + Math.sin(q * 2.7 + u * 0.7) * 60;
          const gy = 320 + gp * 320;
          const ga = Math.sin(Math.min(1, gp * 1.2) * Math.PI) * wg;
          if (ga > 0.02) {
            V.blit(glow('blk', 'rgba(255,214,130,A)'), gx - 30, gy - 30, 60, 60, { alpha: 0.65 * ga, blend: 'screen' });
            V.dot(gx, gy, 6.5, C.gold, { alpha: 0.95 * ga, seed: 390 + q });
            V.ink([[gx - 12, gy], [gx + 12, gy]], { w: 1.4, color: C.gold, alpha: 0.6 * ga, seed: 393 + q, taper: [5, 5] });
            V.ink([[gx, gy - 12], [gx, gy + 12]], { w: 1.4, color: C.gold, alpha: 0.6 * ga, seed: 397 + q, taper: [5, 5] });
          }
          if (gp > 0.85) gpb = Math.max(gpb, (gp - 0.85) / 0.15);
        }
        if (gpb > 0.02) { // the sleeper drinks in the growth
          V.blit(glow('lamp', 'rgba(255,185,92,A)'), 960 - 80, 610 - 55, 160, 110, { alpha: 0.4 * gpb * wg, blend: 'screen' });
        }
      }
    }

    // ---- far-away alarm echoes; the factory freezes mid-step (13.8-16.2)
    if (u >= 13.8 && u < 16.2) {
      const e = V.prog(u, 13.8, 2.4);
      const a = Math.sin(e * Math.PI) * 0.5;
      V.with2d((ctx) => {
        ctx.strokeStyle = 'rgba(255,120,90,0.6)';
        ctx.lineWidth = 3;
        for (let q = 1; q <= 2; q++) {
          const r = 40 + ((e * 2.4 + q * 0.5) % 1) * 130;
          ctx.globalAlpha = 0.5 * (1 - r / 170) * a * 2;
          ctx.beginPath(); ctx.arc(1560, 190, r, 0, 6.283); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }, { blend: 'screen' });
      const fz = 1 - V.prog(u, 13.8, 0.3); // freeze flash
      if (fz > 0.02) {
        V.with2d((ctx) => {
          ctx.fillStyle = `rgba(220,235,255,${0.14 * fz})`;
          ctx.fillRect(0, 0, V.W, V.H);
        }, { blend: 'screen' });
      }
    }

    // ---- power peak: warm gold wash over everything (16.4-18.2)
    if (burst > 0.02) {
      V.with2d((ctx) => {
        ctx.fillStyle = `rgba(255,214,130,${0.1 * burst})`;
        ctx.fillRect(0, 0, V.W, V.H);
      }, { blend: 'screen' });
    }

    // ---- the power dies: flicker bursts fade out, deep dark rises (18.9-end)
    if (dimA > 0.01) {
      const fl = (V.hash(Math.floor(u * 16)) > 0.6 ? 1 : 0) * (1 - E.io2(V.prog(u, 18.9, 2.2)));
      if (fl > 0.02) {
        V.with2d((ctx) => {
          ctx.fillStyle = 'rgba(191,228,255,0.2)';
          ctx.globalAlpha = fl;
          ctx.fillRect(0, 0, V.W, V.H);
          ctx.globalAlpha = 1;
        }, { blend: 'screen' });
      }
      V.with2d((ctx) => {
        ctx.fillStyle = `rgba(2,6,16,${Math.min(0.62, dimA)})`;
        ctx.fillRect(0, 0, V.W, V.H);
      });
    }

    // ---- "something strange is stirring" (21.3-23.6): purple wash sweeps the wall,
    // glitch shards split the frame, a slender shadow rises behind the belt, eyes blink open
    if (u >= 21.3) {
      const st = V.prog(u, 21.3, 2.3);
      // purple wash band sweeping left -> right
      {
        const bx = -500 + E.io2(Math.min(1, st * 1.15)) * 2600;
        V.with2d((ctx) => {
          const g = ctx.createLinearGradient(bx, 0, bx + 500, 0);
          g.addColorStop(0, 'rgba(90,40,110,0)');
          g.addColorStop(0.5, 'rgba(120,60,150,0.16)');
          g.addColorStop(1, 'rgba(90,40,110,0)');
          ctx.fillStyle = g;
          ctx.fillRect(bx, 0, 500, V.H);
        }, { blend: 'screen' });
      }
      // glitch shards
      {
        for (let q = 0; q < 6; q++) {
          const h1 = V.hash(q * 9.7 + Math.floor(u * 12)), h2 = V.hash(q * 5.3 + Math.floor(u * 12) * 1.7);
          if (h1 < 0.45) continue;
          const gx = h1 * 1800, gy = 160 + h2 * 560, gw = 26 + h2 * 70;
          ctx2Fill(gx, gy, gw, 2.6, h2 > 0.75 ? 'rgba(224,143,216,0.4)' : 'rgba(140,220,255,0.35)');
        }
      }
      // a slender shadow rises from behind the belt, sways, sinks back
      {
        const sp = V.prog(u, 22.1, 1.3);
        if (sp > 0 && sp < 1) {
          const sa = Math.sin(sp * Math.PI) * 0.4;
          const bx = 1180 + Math.sin(u * 0.9) * 30;
          for (const [ox, hgt, w2] of [[-26, 120, 5], [10, 160, 6], [40, 96, 4]]) {
            const pts = [];
            for (let k = 0; k <= 6; k++) {
              const q = k / 6;
              pts.push([bx + ox + Math.sin(q * 5 + u * 1.4 + ox) * 9 * q, 900 - q * hgt * Math.sin(sp * Math.PI)]);
            }
            V.ink(pts, { w: w2, color: '#5a3a6a', alpha: sa, smooth: true, taper: [10, 14], wob: 0.6, seed: 400 + ox });
          }
        }
      }
      // a pair of eyes blink open in the dark between machines
      {
        const ep = V.prog(u, 22.5, 0.8);
        if (ep > 0.25 && ep < 0.9) {
          const ea = Math.sin((ep - 0.25) / 0.65 * Math.PI) * 0.55;
          V.dot(1520, 402, 3.4, '#e0a0ff', { alpha: ea, seed: 410 });
          V.dot(1544, 404, 3.4, '#e0a0ff', { alpha: ea, seed: 411 });
        }
      }
    }

    V.vignette({ amt: 0.45 + 0.12 * dimA, color: '1,6,16' });
    V.grain({ amt: 0.13, mode: 'multiply' });

    function ctx2Fill(x, y, w, h, style) {
      V.with2d((ctx) => {
        ctx.fillStyle = style;
        ctx.fillRect(x, y, w, h);
      }, { blend: 'screen' });
    }
  };
})();
