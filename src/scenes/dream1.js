/* dream1.js — 梦1《蓝色果冻湖》 · NREM Stage 1–2  (film t 32–48 s, design u 0–16 s, 1:1)
 * Beat A (u 0–4.8):  Zzz floats into the jelly lake and settles; his heart slows 72→44 bpm
 *                     while a tensed muscle spindle unclenches (VO 心率下降，肌肉放松).
 * Beat B (u 4.8–10): glowing memory fragments catch his eye; the hero fragment unfolds into
 *                     a memory book (one page turn, VO 正在被整理); then the day is sorted —
 *                     good memories fly to the keep-shelf (gold ✓), useless ones arc into the
 *                     trash bin, lid pops twice (VO 留下好的，扔掉没用的).
 * Beat C (u 10–16):  a whirlpool opens; Zzz spirals down into deeper sleep and sinks below
 *                     the front band as the light dies (VO 浅水区 / 我们往下走).
 * VO cards (film-local): 0–1.9 欢迎NREM · 1.9–4.3 心率肌肉 · 4.3–5.8 碎片 ·
 * 5.8–8.0 被整理 · 8.0–10.0 留好扔坏 · 10.1–12.1 浅水区 · 12.1–13.6 往下走
 * Deterministic: all randomness via V.hash/noise/rng; statics baked (V.bake/V.gfx).
 * NOTE: every V.ink/V.fill alpha must be > 0 (p5.brush treats alpha 0 as FULL opacity).
 */
(function () {
  const E = V.E;
  const C = {
    bgTop: '#0a1c38', bgMid: '#0f2c55', bgBot: '#143a6e',
    ink: '#0b1a34',
    band: ['#173f6e', '#1f5488', '#2a67a0'],
    gold: '#ffd98a', goldEdge: '#a5813a',
    cool: '#a5e6ff', coolEdge: '#3a76a8',
  };

  // ---------------------------------------------------------------- cached assets
  const glow = (key, col) => V.gfx('d1_glow_' + key, 300, 300, (ctx) => {
    const g = ctx.createRadialGradient(150, 150, 8, 150, 150, 150);
    g.addColorStop(0, col.replace('A', '0.8'));
    g.addColorStop(0.45, col.replace('A', '0.28'));
    g.addColorStop(1, col.replace('A', '0'));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 300, 300);
  });

  // memory doodles (little line sketches inside fragments) — 2D canvas, painted once
  const DOODLE_STROKE = '#eaf6ff';
  const D = {
    eat(ctx) {
      ctx.beginPath(); ctx.arc(0, 8, 34, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 8, 21, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-46, -26); ctx.lineTo(-46, 6); ctx.stroke();
      for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(-46 + dx, -26); ctx.lineTo(-46 + dx, -38); ctx.stroke(); }
    },
    read(ctx) {
      ctx.beginPath(); ctx.moveTo(-32, -14); ctx.quadraticCurveTo(0, -24, 32, -14); ctx.lineTo(32, 22); ctx.quadraticCurveTo(0, 12, -32, 22); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, 14); ctx.stroke();
      for (const [x0, y] of [[-26, -2], [-26, 8], [4, -4], [4, 6]]) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 22, y - 4); ctx.stroke(); }
    },
    walk(ctx) {
      for (const [x, y] of [[-18, -18], [14, -4], [-14, 10], [16, 24]]) {
        ctx.beginPath(); ctx.ellipse(x, y, 9, 14, 0.3, 0, Math.PI * 2); ctx.stroke();
      }
    },
    ball(ctx) {
      ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(-44, 0, 34, -0.9, 0.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(44, 0, 34, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    },
    pen(ctx) {
      ctx.beginPath(); ctx.moveTo(-30, 22); ctx.lineTo(14, -26); ctx.lineTo(26, -14); ctx.lineTo(-18, 30); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-30, 22); ctx.lineTo(-40, 34); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, -26); ctx.lineTo(26, -14); ctx.stroke();
    },
    song(ctx) {
      ctx.beginPath(); ctx.ellipse(-10, 16, 10, 8, -0.4, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(0, -28); ctx.lineTo(20, -22); ctx.stroke();
    },
    bus(ctx) {
      ctx.strokeRect(-34, -18, 68, 32);
      for (const x of [-24, -4, 16]) ctx.strokeRect(x, -12, 14, 10);
      ctx.beginPath(); ctx.arc(-18, 18, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(18, 18, 7, 0, Math.PI * 2); ctx.stroke();
    },
    game(ctx) {
      ctx.beginPath(); ctx.roundRect(-34, -16, 68, 34, 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-22, -6); ctx.lineTo(-22, 8); ctx.moveTo(-29, 1); ctx.lineTo(-15, 1); ctx.stroke();
      ctx.beginPath(); ctx.arc(18, 0, 4, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(28, -4, 4, 0, Math.PI * 2); ctx.stroke();
    },
  };
  const doodle = (k) => V.gfx('d1_do_' + k, 150, 150, (ctx) => {
    ctx.translate(75, 75);
    ctx.strokeStyle = DOODLE_STROKE;
    ctx.fillStyle = DOODLE_STROKE;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    D[k](ctx);
  });

  // proper anatomical-ish heart path (parametric heart curve), sampled once
  const HEART_PTS = [];
  for (let k = 0; k < 30; k++) {
    const th = (k / 30) * Math.PI * 2;
    HEART_PTS.push([
      16 * Math.pow(Math.sin(th), 3) * 2.6,
      -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th)) * 2.6 - 4,
    ]);
  }

  // ---------------------------------------------------------------- fragments
  const FRAGS = [
    { bx: 340, by: 300, r: 74, gold: false, k: 'read', ph: 0.0, shape: 0 },
    { bx: 1240, by: 250, r: 58, gold: false, k: 'bus', ph: 2.1, shape: 1 },
    { bx: 430, by: 700, r: 68, gold: true, k: 'eat', ph: 4.2, shape: 2 },
    { bx: 1690, by: 640, r: 82, gold: false, k: 'walk', ph: 1.2, shape: 0 },
    { bx: 970, by: 200, r: 56, gold: false, k: 'song', ph: 3.3, shape: 1 },
    { bx: 230, by: 500, r: 54, gold: false, k: 'ball', ph: 5.1, shape: 2 },
    { bx: 1250, by: 760, r: 64, gold: false, k: 'game', ph: 6.0, shape: 0 },
  ];
  const HERO = { bx: 1460, by: 420, r: 104, gold: true, k: 'pen', ph: 2.8, shape: 1 };

  const fragDrift = (f, u) => ({
    x: f.bx + (V.noise1(u * 0.16 + f.ph * 3.1) - 0.5) * 110,
    y: f.by + Math.sin(u * 0.33 + f.ph) * 26 + (V.noise1(u * 0.12 + f.ph * 7) - 0.5) * 50,
    rot: u * 0.2 * (f.ph > 3 ? -1 : 1) + f.ph,
  });

  function shapePts(shape, r, rot, x, y) {
    let local;
    if (shape === 0) local = [[-r * 0.85, 0], [0, -r * 0.85], [r * 0.85, 0], [0, r * 0.85]];
    else if (shape === 1) local = [0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      return [Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9];
    });
    else local = V.ellipsePts(0, 0, r * 0.85, r * 0.85, 20);
    const cs = Math.cos(rot), sn = Math.sin(rot);
    return local.map(([px, py]) => [x + px * cs - py * sn, y + px * sn + py * cs]);
  }

  function fragDraw(f, u, x, y, r, rot, alpha) {
    if (alpha <= 0.02) return; // alpha 0 would render at FULL opacity in p5.brush
    const gc = glow(f.gold ? 'g' : 'c', f.gold ? 'rgba(255,214,130,A)' : 'rgba(140,220,255,A)');
    const gs = r * 2.7;
    V.blit(gc, x - gs / 2, y - gs / 2, gs, gs, { alpha: (0.55 + 0.2 * Math.sin(u * 1.7 + f.ph)) * alpha, blend: 'screen' });
    const pts = shapePts(f.shape, r, rot, x, y);
    V.fill(pts, { color: f.gold ? '#8a6a2a' : '#2a5a8a', alpha: 0.3 * alpha, flat: true, seed: 35 + f.ph });
    V.ink(pts, { w: 1.3, color: f.gold ? C.goldEdge : C.coolEdge, alpha: 0.95 * alpha, closed: true, seed: 30 + f.ph, wob: 0.9, taper: [8, 8] });
    V.blit(doodle(f.k), x, y, r * 1.5, r * 1.5, { rot, ox: r * 0.75, oy: r * 0.75, alpha: 0.95 * alpha });
  }

  // ---------------------------------------------------------------- the memory book
  function drawBook(x, y, sc, alpha, closedK) {
    if (alpha <= 0.02) return;
    V.push();
    V.translate(x, y);
    V.scale(sc, sc);
    const w = 92, h = 60;
    if (closedK >= 1) {
      // closed book flying away
      V.fill([[0, 0], [-w * 0.42, -h * 0.9], [w * 0.42, -h * 1.05], [w * 0.5, h * 0.55]], { color: '#27548c', alpha, flat: true, seed: 76, smooth: true });
      V.ink([[0, 0], [-w * 0.42, -h * 0.9], [w * 0.42, -h * 1.05], [w * 0.5, h * 0.55]], { w: 1.3, color: '#16305a', alpha, closed: true, seed: 77, smooth: true });
      V.text('z', 0, -h * 0.35, 44, { font: 'Caveat', weight: 'bold', color: C.gold, align: 'center', alpha });
    } else {
      // back cover
      V.fill([[-w - 10, -h - 6], [w + 10, -h - 6], [w + 10, h * 0.72], [-w - 10, h * 0.72]], { color: '#27548c', alpha, flat: true, seed: 71 });
      V.ink([[-w - 10, -h - 6], [w + 10, -h - 6], [w + 10, h * 0.72], [-w - 10, h * 0.72]], { w: 1.2, color: '#16305a', alpha, closed: true, seed: 72 });
      // open pages
      for (const side of [-1, 1]) {
        V.fill([[0, -h * 0.92], [side * w, -h * 1.02], [side * w, h * 0.48], [0, h * 0.58]], { color: side < 0 ? '#f1e9d2' : '#f7f1de', alpha, flat: true, seed: 73 - side, smooth: true });
        for (let i = 0; i < 3; i++) {
          const yy = -h * 0.45 + i * 16;
          V.ink([[side * w * 0.82, yy], [side * w * 0.24, yy + 3]], { w: 0.55, color: '#8a7a5a', alpha: 0.5 * alpha, seed: 80 + i - side, smooth: true, taper: [6, 6] });
        }
      }
      // turning page (flip in 0..1)
      if (closedK > 0) {
        const phi = Math.PI * E.io2(V.clamp(closedK));
        const tx = Math.cos(phi) * w, ty = -h * 0.72 - Math.abs(Math.sin(phi)) * 10;
        V.fill([[0, -h * 0.92], [tx, ty], [tx * 0.9, h * 0.42], [0, h * 0.58]], { color: '#fbf5e4', alpha, flat: true, seed: 78 });
        V.ink([[0, -h * 0.92], [tx, ty], [tx * 0.9, h * 0.42], [0, h * 0.58]], { w: 0.7, color: '#b8a880', alpha: 0.7 * alpha, closed: true, seed: 79 });
      }
      V.ink([[0, -h * 0.92], [0, h * 0.58]], { w: 0.9, color: '#6a5a3a', alpha: 0.6 * alpha, seed: 82, smooth: true, taper: [8, 8] });
    }
    V.pop();
  }

  function heroPose(u, zz) {
    const H = HERO;
    if (u < 5.8) {
      const d = fragDrift(H, u);
      return { x: d.x, y: d.y, r: H.r, rot: d.rot, mode: 'frag', flip: 0, alpha: 1 };
    }
    const tx = zz.x + zz.s * 1.25, ty = zz.y + zz.s * 0.05;
    if (u < 6.5) {
      const d = fragDrift(H, u);
      const k = E.io3(V.prog(u, 5.8, 0.7));
      return { x: V.lerp(d.x, tx, k), y: V.lerp(d.y, ty, k), r: H.r * (1 + 0.1 * k), rot: V.lerp(d.rot, -0.3, k), mode: 'frag', flip: 0, alpha: 1 };
    }
    if (u < 8.0) {
      const k = E.out3(V.prog(u, 6.5, 0.7));
      const bx = V.lerp(tx, zz.x + 300, k) + Math.sin(u * 0.8) * 6;
      const by = V.lerp(ty, zz.y - 70, k);
      const flip = V.clamp((u - 6.9) / 0.9); // one clean page turn
      return { x: bx, y: by, r: H.r * (1 + 0.55 * k), rot: 0, mode: 'book', flip, alpha: 1 };
    }
    if (u < 9.4) {
      const k = E.in2(V.prog(u, 8.0, 1.4));
      const bx = zz.x + 300 + k * 700, by = zz.y - 70 - Math.sin(Math.min(1, k * 1.4) * Math.PI) * 170 - k * 330;
      const alpha = 1 - k * 0.95;
      if (alpha < 0.03) return null;
      return { x: bx, y: by, r: H.r * 1.55 * (1 - k * 0.72), rot: k * 0.9, mode: 'closed', flip: 0, alpha };
    }
    return null;
  }

  function flash(u, x, y) {
    const p = V.prog(u, 6.5, 0.9);
    if (p <= 0 || p >= 1) return;
    const r = 26 + E.out3(p) * 150;
    V.ink(V.ellipsePts(x, y, r, r * 0.92, 22), { w: 1.6, color: C.gold, alpha: (1 - p) * 0.9, closed: true, seed: 90, taper: [20, 20] });
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.4;
      const r1 = r * 0.5, r2 = r * (1.02 + V.hash(i * 3.3) * 0.35);
      V.ink([[x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.9], [x + Math.cos(a) * r2, y + Math.sin(a) * r2 * 0.9]], { w: 1.4, color: C.gold, alpha: (1 - p) * 0.85, seed: 91 + i, taper: [8, 8] });
    }
  }

  // ---------------------------------------------------------------- Zzz pose (state machine over u)
  // spiral descent path (beat C): starts upper-left near Zzz's float position, coils into the whirlpool
  const spiralPt = (k) => {
    const ang = 2.6 + k * 4.3;
    const rad = 500 * (1 - 0.92 * k) + 30;
    return [960 + Math.cos(ang) * rad, 820 + Math.sin(ang) * rad * 0.3];
  };

  function zzzPose(u) {
    const p = {
      x: 760, y: 470, s: 95, rot: Math.sin(u * 0.55) * 0.05,
      mood: 'sleep', lid: 0, look: { x: 0, y: 0 },
      armL: null, armR: null, wings: 0, zzz: V.prog(u, 0.3, 0.8) * (1 - V.prog(u, 1.6, 0.8)),
    };
    if (u >= 1.5 && u < 2.2) {           // stirs awake under the NREM welcome
      p.mood = 'calm'; p.lid = 0.5 * (1 - V.prog(u, 1.5, 0.7));
    } else if (u >= 2.2 && u < 4.9) {    // watches his own heart slow down
      p.mood = 'calm';
      p.look = { x: 0.55 + Math.sin(u * 0.5) * 0.06, y: -0.05 };
    } else if (u >= 4.9 && u < 5.8) {    // the glowing fragments catch his eye
      p.mood = 'open';
      p.look = { x: Math.sin(u * 0.7) * 0.45, y: Math.sin(u * 0.31 + 1) * 0.22 };
    } else if (u >= 5.8 && u < 6.5) {    // reaches for the hero fragment
      p.mood = 'open';
      p.look = { x: 0.9, y: -0.1 };
      p.armR = { a: V.lerp(0.5, 1.5, E.io3(V.prog(u, 5.8, 0.7))), ext: 0.85 };
    } else if (u >= 6.5 && u < 8.0) {    // the memory book unfolds in his hand
      p.mood = u > 6.9 ? 'happy' : 'wow';
      p.look = { x: 0.85, y: -0.15 };
      p.armR = { a: 1.5, ext: 0.85 };
    } else if (u >= 8.0 && u < 10.0) {   // sorting day: keeps and tosses (two little giggles)
      p.mood = 'happy';
      p.look = { x: 0.5, y: -0.2 };
      const q1 = V.prog(u, 9.35, 0.25), q2 = V.prog(u, 9.75, 0.25);
      if ((q1 > 0 && q1 < 1) || (q2 > 0 && q2 < 1)) p.y -= Math.abs(Math.sin(u * 12.6)) * 4;
    } else if (u >= 10.0 && u < 10.6) {  // "这只是浅水区?" — the water starts pulling
      p.mood = 'worried';
      p.look = { x: 0.1, y: 0.8 };
      p.armL = { a: 0.6 + Math.sin(u * 5) * 0.15, ext: 0.4 };
      p.armR = { a: 0.6 + Math.sin(u * 5 + 2) * 0.15, ext: 0.4 };
    } else if (u >= 10.6) {              // spiral descent into deeper sleep
      const k = E.io2(V.prog(u, 10.6, 3.2));
      const [sx, sy] = spiralPt(k);
      p.x = sx;
      p.y = sy + (u > 13.5 ? 95 * V.prog(u, 13.5, 1.3) : 0);
      p.s = V.lerp(95, 58, k);
      p.rot = 0.25 + k * 1.1 + Math.sin(u * 3) * 0.08;
      p.mood = 'wow';
      p.look = { x: 0, y: 0.4 };
      p.armL = { a: 2.0 + Math.sin(u * 8) * 0.22, ext: 0.95 };
      p.armR = { a: 2.0 + Math.sin(u * 8 + 2.5) * 0.22, ext: 0.95 };
    }
    return p;
  }

  // ---------------------------------------------------------------- scene
  const SC = (V.scenes.dream1 = {});
  SC.cam = function (t, u) {
    // fall follow -> settle -> punch-in on the memory book -> sink toward the vortex
    const land = E.io2(V.prog(u, 0.1, 2.2));
    const punch = 0.16 * E.io2(V.prog(u, 5.9, 2.1)) * (1 - V.prog(u, 8.2, 0.8));
    const wz = 0.14 * E.io2(V.prog(u, 10.2, 4.2));
    const z = 1.14 - 0.14 * land + punch + wz;
    const y = 540 + (1 - land) * 130 + punch * 240 + wz * 230;
    return { x: 960, y, z };
  };

  SC.draw = function (t, uRaw, meta) {
    const u = uRaw * (16 / Math.max(1, meta.t1 - meta.t0)); // design 16 s — 1:1 with film
    // baked deep-water background (gradient + light shafts + far silhouettes)
    V.bake('d1_bg', () => {
      V.bg(C.bgTop);
      V.gradient([[0, C.bgTop], [0.55, C.bgMid], [1, C.bgBot]], 90);
      // light shafts from above
      V.with2d((ctx) => {
        for (const [x0, w, tilt] of [[300, 190, 190], [900, 260, 130], [1500, 170, 240]]) {
          const g = ctx.createLinearGradient(x0, 0, x0 + tilt, 1080);
          g.addColorStop(0, 'rgba(150,215,255,0.14)');
          g.addColorStop(1, 'rgba(150,215,255,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(x0, 0); ctx.lineTo(x0 + w, 0);
          ctx.lineTo(x0 + w + tilt, 1080); ctx.lineTo(x0 + tilt - 60, 1080);
          ctx.closePath(); ctx.fill();
        }
        // far jelly silhouettes
        ctx.fillStyle = 'rgba(10,34,66,0.55)';
        for (const [cx, cy, rx, ry] of [[160, 850, 320, 260], [1780, 900, 360, 300], [1050, 1010, 480, 260]]) {
          ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        }
      });
    });

    // drifting dust
    V.with2d((ctx) => {
      ctx.fillStyle = 'rgba(190,224,255,0.5)';
      for (let i = 0; i < 42; i++) {
        const h1 = V.hash(i * 13.7), h2 = V.hash(i * 7.9 + 40), h3 = V.hash(i * 3.3 + 80);
        const x = h1 * 1920 + Math.sin(u * 0.3 + h2 * 9) * 40;
        const y = ((h2 * 1200 - u * (14 + h3 * 22)) % 1180 + 1180) % 1180 - 50;
        const r = 1.2 + h3 * 2.2;
        ctx.globalAlpha = 0.18 + h1 * 0.3;
        ctx.fillRect(x, y, r, r);
      }
      ctx.globalAlpha = 1;
    });

    // caustic light ripples (upper half)
    V.with2d((ctx) => {
      ctx.strokeStyle = 'rgba(160,215,255,0.5)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let r = 0; r < 4; r++) {
        ctx.beginPath();
        const y0 = 110 + r * 118;
        for (let x = 0; x <= 1920; x += 64) {
          const y = y0 + Math.sin(u * 0.6 + x * 0.008 + r * 1.8) * 16 + Math.sin(u * 0.23 + x * 0.016) * 9;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(u * 0.4 + r);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }, { blend: 'screen' });

    // whirlpool pull strength (beat C) — opens as the descent line lands
    const pull = V.prog(u, 10.1, 3.2);

    // ---- "Heart rate drops. Muscles relax." vignette (1.9–4.8): a proper heart slows
    // toward its rest rate while a tensed muscle spindle unclenches beside it
    {
      const hv = E.io2(V.prog(u, 1.9, 0.7)) * (1 - V.prog(u, 4.4, 0.6));
      if (hv > 0.015) {
        const relax = E.io2(V.prog(u, 1.9, 2.2));
        const bpm = V.lerp(72, 44, relax);
        const phase = V.fract(u * bpm / 60);
        const beat = Math.pow(Math.max(0, Math.sin(phase * Math.PI)), 3);
        const hx = 1140, hy = 505, hs = 1 + 0.13 * beat;
        const hg = glow('heart', 'rgba(255,120,130,A)');
        V.blit(hg, hx - 90, hy - 90, 180, 180, { alpha: (0.3 + 0.35 * beat) * hv, blend: 'screen' });
        V.push();
        V.translate(hx, hy);
        V.scale(hs * 1.3, hs * 1.3);
        // one coherent heart path — fill and ink share it, so the shape reads
        V.fill(HEART_PTS, { color: '#e06080', alpha: hv, flat: true, seed: 500, smooth: true });
        V.ink(HEART_PTS, { w: 1.7, color: '#a03a55', alpha: hv, closed: true, seed: 503, smooth: true });
        // great vessels on top + inner seam + highlight
        V.ink([[8, -30], [14, -52], [24, -60]], { w: 4.2, color: '#c84a6a', alpha: hv, seed: 506, smooth: true, taper: [6, 4] });
        V.ink([[-9, -29], [-14, -50]], { w: 3, color: '#c84a6a', alpha: hv, seed: 507, smooth: true, taper: [5, 4] });
        V.ink(V.arcPts(2, 8, 17, 19, -0.5, 1.25, 9), { w: 1.1, color: '#a03a55', alpha: 0.6 * hv, seed: 508, smooth: true });
        V.dot(-16, -26, 5, '#f2a0b0', { alpha: 0.55 * hv, seed: 509 });
        V.pop();
        // pulse ring hugging the heart
        const rr = 40 + phase * 34;
        V.ink(V.ellipsePts(hx, hy, rr * 1.3, rr * 1.22, 26), { w: 1.2, color: '#ff8a9a', alpha: (1 - phase) * 0.4 * hv, closed: true, seed: 504, smooth: true, taper: [12, 12] });
        // muscle spindle: tensed (short/thick, rippling fibers) → relaxed (long/slack, straight fibers)
        const mx = 1140, my = 672;
        const L = V.lerp(150, 200, relax), th = V.lerp(40, 24, relax);
        const wob = 1 - relax;
        const top = [], bot = [];
        for (let q = 0; q <= 10; q++) {
          const x = mx - L / 2 + (q / 10) * L;
          const bulge = (th / 2) * Math.sin((q / 10) * Math.PI);
          const w = Math.sin(q * 2.4 + u * 5) * 3.4 * wob * Math.sin((q / 10) * Math.PI);
          top.push([x, my - bulge - w]);
          bot.push([x, my + bulge + w]);
        }
        const sp = top.concat(bot.slice().reverse());
        V.fill(sp, { color: '#e0a0a0', alpha: hv, flat: true, seed: 510, smooth: true });
        V.ink(sp, { w: 1.3, color: '#a06a6a', alpha: hv, closed: true, seed: 511, smooth: true });
        V.ink(V.ellipsePts(mx - L / 2, my, 7, 11, 10), { w: 1.6, color: '#c89090', alpha: hv, closed: true, seed: 512, smooth: true });
        V.ink(V.ellipsePts(mx + L / 2, my, 7, 11, 10), { w: 1.6, color: '#c89090', alpha: hv, closed: true, seed: 513, smooth: true });
        for (let fi = 0; fi < 4; fi++) {
          const fp = [];
          const off = (fi - 1.5) * (th / 4.4);
          for (let q = 0; q <= 8; q++) {
            const x = mx - L / 2 + 14 + (q / 8) * (L - 28);
            fp.push([x, my + off * Math.sin((q / 8) * Math.PI) + Math.sin(q * 3 + fi * 2) * 2.2 * wob]);
          }
          V.ink(fp, { w: 0.9, color: '#a06a6a', alpha: 0.55 * hv, seed: 514 + fi, smooth: true });
        }
      }
    }

    // memory fragments (mid). During beat C they drift toward the whirlpool.
    // keep-shelf + trash bin appear with the sorting line (8.0) and fade as the vortex takes over
    const kt = V.prog(u, 8.0, 2.0);
    const sbA = kt > 0 ? 1 - V.prog(u, 13.2, 0.9) : 0;
    if (sbA > 0.02) {
      const kpop = Math.min(1, kt * 2.2);
      // keep-shelf (right)
      V.push();
      V.translate(1750, 470);
      const ks = (0.6 + 0.4 * kpop) * 1.3;
      V.scale(ks, ks);
      V.fill([[-70, 34], [70, 34], [70, 50], [-70, 50]], { color: '#5a4488', alpha: 0.9 * sbA, flat: true, seed: 90 });
      V.ink([[-70, 34], [70, 34], [70, 50], [-70, 50]], { w: 1.6, color: '#8a76c8', alpha: 0.9 * sbA, closed: true, seed: 91 });
      V.ink([[-46, 50], [-46, 74]], { w: 3, color: '#5a4488', alpha: 0.9 * sbA, seed: 92, taper: [3, 3] });
      V.ink([[46, 50], [46, 74]], { w: 3, color: '#5a4488', alpha: 0.9 * sbA, seed: 93, taper: [3, 3] });
      V.pop();
      // the trash bin (left) — lid pops open at each toss landing, body gives a little shake
      let lidOpen = 0, shake = 0;
      for (const L of [0.68, 0.88]) {
        const q = (kt - L) / 0.12;
        if (q > 0 && q < 1) lidOpen += 1 - q;
        const q2 = (kt - L - 0.03) / 0.16;
        if (q2 > 0 && q2 < 1) shake = Math.max(shake, Math.sin(q2 * Math.PI));
      }
      V.blit(glow('bin', 'rgba(140,200,250,A)'), 230 - 130, 762 - 105, 260, 210, { alpha: 0.5 * kpop * sbA, blend: 'screen' });
      V.push();
      V.translate(230, 762);
      const bs = 1.5 * Math.max(0.01, E.outBack(kpop, 1.7));
      V.scale(bs, bs);
      V.rotate(shake * Math.sin(u * 36) * 0.06);
      V.fill([[-44, -30], [44, -30], [36, 34], [-36, 34]], { color: '#4a7aa8', alpha: 0.97 * sbA, flat: true, seed: 210 });
      V.ink([[-44, -30], [44, -30], [36, 34], [-36, 34]], { w: 1.8, color: '#16304e', alpha: 0.98 * sbA, closed: true, seed: 211 });
      for (const rx of [-16, 0, 16]) V.ink([[rx, -20], [rx - 1, 26]], { w: 1.4, color: '#24486e', alpha: 0.8 * sbA, seed: 212 + rx });
      V.push();
      V.translate(0, -34);
      V.rotate(-1.15 * lidOpen);
      V.fill([[-50, -7], [50, -7], [50, 7], [-50, 7]], { color: '#8fc0e0', alpha: 0.97 * sbA, flat: true, seed: 220 });
      V.ink([[-50, -7], [50, -7], [50, 7], [-50, 7]], { w: 1.5, color: '#16304e', alpha: 0.98 * sbA, closed: true, seed: 221 });
      V.pop();
      V.pop();
    }
    for (let i = 0; i < FRAGS.length; i++) {
      const f = FRAGS[i];
      let d = fragDrift(f, u);
      let x = d.x, y = d.y, alpha = 1;
      let rS = f.r, rotX = 0;
      if (kt > 0) {
        if (i === 1 || i === 3) { // kept: fly to the shelf with a gold ✓-ring pop + trail
          const e = E.io3(i === 1 ? V.prog(kt, 0.1, 0.4) : V.prog(kt, 0.3, 0.4));
          x = V.lerp(x, 1750, e); y = V.lerp(y, 470, e); d.rot += e * 1.6;
          const ta = 0.28 * (1 - kt);
          if (ta > 0.02 && e < 1) { // guarded — alpha 0 renders at full opacity
            V.ink([[d.x, d.y], [x, y]], { w: 1.2, color: C.gold, alpha: ta, seed: 97 + i, smooth: true, taper: [14, 14], wob: 0.6 });
          }
          if (e >= 1) alpha = 0;
          const cp = V.clamp((e - 0.82) / 0.18); // gold ✓ ring on arrival
          if (cp > 0 && cp < 1) {
            const cr = f.r * (0.9 + E.out3(cp) * 0.5);
            const ca = (1 - cp) * 0.95;
            if (ca > 0.02) {
              V.ink(V.ellipsePts(x, y, cr, cr * 0.92, 20), { w: 2.2, color: C.gold, alpha: ca, closed: true, seed: 95 + i, taper: [10, 10] });
              V.ink([[x - cr * 0.35, y + cr * 0.02], [x - cr * 0.08, y + cr * 0.28], [x + cr * 0.42, y - cr * 0.3]],
                { w: 3, color: C.gold, alpha: ca, seed: 96 + i, smooth: true, taper: [6, 6] });
            }
          }
        }
        if (i === 4 || i === 5) { // tossed: a quick reject-crack, then arc straight into the bin
          const fl = i === 4 ? (kt - 0.15) / 0.55 : (kt - 0.35) / 0.55;
          const e = E.io3(V.clamp(fl));
          x = V.lerp(d.x, 230, e);
          y = V.lerp(d.y, 700, e) - Math.sin(V.clamp(fl) * Math.PI) * 150;
          rS = f.r * (1 - 0.3 * e);
          rotX = e * 2.4;
          alpha = 1 - V.prog(kt, i === 4 ? 0.68 : 0.88, 0.1);
          if (kt > 0.18 && kt < 0.5) {
            const ca = (0.5 - kt) * 2.2;
            if (ca > 0.02) {
              V.ink([[x - rS * 0.45, y - rS * 0.28], [x, y], [x + rS * 0.35, y + rS * 0.3]],
                { w: 1.3, color: '#cfd8ff', alpha: ca, seed: 94 + i, smooth: true, taper: [4, 4] });
            }
          }
        }
        // toss-landing specks at the bin mouth
        for (const L of [0.7, 0.9]) {
          const q = (kt - L) / 0.18;
          if (q > 0 && q < 1) {
            const sa = 0.85 * (1 - q);
            if (sa > 0.02) {
              for (let s2 = 0; s2 < 3; s2++) {
                V.dot(230 + (s2 - 1) * 30 + (V.hash(s2 + L) - 0.5) * 12, 700 - q * 30, 4.5 * (1 - q), '#eaf4ff', { alpha: sa, seed: 230 + s2 + i });
              }
            }
          }
        }
      }
      if (pull > 0) {
        x = V.lerp(x, V.lerp(x, 960, 0.55), pull * 0.55);
        y = V.lerp(y, V.lerp(y, 880, 0.55), pull * 0.55);
        alpha = 1 - pull * 0.45;
      }
      fragDraw(f, u, x, y, rS, d.rot + rotX + pull * 2.4, alpha);
    }

    // jelly bands (two mid-ground layers; Zzz floats in front of them)
    for (let b = 0; b < 2; b++) {
      const baseY = 500 + b * 220;
      const amp = 24 + b * 10, spd = 0.5 + b * 0.22;
      const pts = [];
      for (let x = -40; x <= 1960; x += 96) {
        pts.push([x, baseY + Math.sin(u * spd + x * 0.006 + b * 2.1) * amp + Math.sin(u * spd * 0.63 + x * 0.013 + b) * amp * 0.4]);
      }
      pts.push([1960, 1160], [-40, 1160]);
      V.fill(pts, { color: C.band[b], alpha: 0.5 + b * 0.12, flat: true, seed: 40 + b, smooth: true });
    }

    // Zzz
    const zp = zzzPose(u);
    const br = V.Z.breath(t, 4.2);
    V.Z.draw(t, {
      x: zp.x, y: zp.y + br.y * 5, s: zp.s, sq: [1 + br.y * 0.02, 1 - br.y * 0.025],
      rot: zp.rot, mood: zp.mood, lid: zp.lid, look: zp.look,
      armL: zp.armL, armR: zp.armR, wings: zp.wings, zzz: zp.zzz, seed: 5,
    });

    // hero fragment / memory book
    const hp = heroPose(u, { x: zp.x, y: zp.y, s: zp.s });
    if (hp) {
      if (hp.mode === 'frag') fragDraw(HERO, u, hp.x, hp.y, hp.r, hp.rot, hp.alpha);
      else drawBook(hp.x, hp.y, hp.r / 104, hp.alpha, hp.mode === 'closed' ? 1 : hp.flip);
    }
    if (u >= 6.5 && u < 7.4) {
      const tp = heroPose(6.5, { x: zp.x, y: zp.y, s: zp.s });
      flash(u, tp.x, tp.y);
    }

    // whirlpool (beat C)
    if (pull > 0) {
      const cx = 960, cy = 1020;
      V.blit(glow('sink', 'rgba(60,110,200,A)'), cx - 280, cy - 180, 560, 360, { alpha: 0.9 * pull, blend: 'screen' });
      for (let i = 0; i < 5; i++) {
        const pts = [];
        const th0 = i * (Math.PI * 2 / 5) + u * (1.1 + pull * 1.6);
        for (let k = 0; k <= 26; k++) {
          const q = k / 26;
          const rr = (1 - q) * (140 + pull * 540) + 26;
          const th = th0 + q * (4.2 + pull * 2.2);
          pts.push([cx + Math.cos(th) * rr, cy + Math.sin(th) * rr * 0.42]);
        }
        V.ink(pts, { w: 1.8, color: '#8fd0f0', alpha: 0.85 * pull, seed: 200 + i, taper: [30, 10], wob: 1 });
      }
    }

    // front jelly band (covers the sinking Zzz)
    {
      const baseY = 940, amp = 34, spd = 0.72;
      const pts = [];
      for (let x = -40; x <= 1960; x += 96) {
        pts.push([x, baseY + Math.sin(u * spd + x * 0.006 + 4.2) * amp + Math.sin(u * spd * 0.63 + x * 0.013 + 2) * amp * 0.4]);
      }
      pts.push([1960, 1160], [-40, 1160]);
      V.fill(pts, { color: C.band[2], alpha: 0.62, flat: true, seed: 42, smooth: true });
    }

    // deepening dark + vignette + grain
    const dk = pull * 0.28 + 0.22 * V.prog(u, 13.8, 1.8);
    if (dk > 0.01) {
      V.with2d((ctx) => {
        ctx.fillStyle = `rgba(2,8,20,${dk})`;
        ctx.fillRect(0, 0, V.W, V.H);
      });
    }
    V.vignette({ amt: 0.38 + pull * 0.22, color: '2,8,24' });
    V.grain({ amt: 0.13, mode: 'multiply' });
  };
})();
