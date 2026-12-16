/* dream5.js — 梦5《循环过山车》 · 睡眠周期  (film t 114–126 s, scene-local u 0–12 s)
 * 0–1.5:   Zzz boards the coaster at the night station.
 * 1.5–9:   the ride — the track IS the sleep cycle: NREM valleys, REM peaks; the second REM
 *          peak is taller and wider than the first ("REM grows longer all night").
 *          Postcards of dreams 1–4 flash by on posts.
 * 9–12:    the final climb toward the dawn glow; at the crest an alarm clock waits. "Almost."
 * Deterministic.
 */
(function () {
  const E = V.E;
  const C = {
    bgTop: '#0e1430', bgMid: '#131c3c', bgBot: '#1c1434',
    ink: '#101830',
    track: '#8fd8c8', trackDim: '#4a8a7c',
    car: '#e06050',
    signNREM: '#5aa7d8', signREM: '#e08fd8',
    dawn: '#ffcf9a',
    gold: '#ffd98a',
  };

  // track profile: station flats, NREM valleys (deep), REM peaks (rising)
  const TRACK = [[-140, 760], [180, 760], [300, 890], [420, 770], [560, 545], [700, 750], [900, 830], [1080, 455], [1250, 790], [1400, 850], [1620, 560], [1830, 215], [2150, 185]];

  function trackY(x) {
    for (let i = 0; i < TRACK.length - 1; i++) {
      const [x0, y0] = TRACK[i], [x1, y1] = TRACK[i + 1];
      if (x >= x0 && x <= x1) {
        const q = (x - x0) / (x1 - x0);
        return y0 + (y1 - y0) * (1 - Math.cos(q * Math.PI)) / 2;
      }
    }
    return TRACK[TRACK.length - 1][1];
  }
  function trackSlope(x) {
    const y1 = trackY(x - 12), y2 = trackY(x + 12);
    return Math.atan2(y2 - y1, 24);
  }

  // postcards of dreams 1–4
  const CARDS = [
    { x: 850, icon: 'jelly' },   // 梦1 果冻湖
    { x: 1300, icon: 'factory' },// 梦2 修复厂
    { x: 1600, icon: 'circus' }, // 梦3 马戏团
    ];

  function postcard(c, u, alpha) {
    V.push();
    V.translate(c.x, trackY(c.x) - 190);
    V.rotate(Math.sin(u * 1.5 + c.x) * 0.04);
    V.fill([[-64, -48], [64, -48], [64, 48], [-64, 48]], { color: '#f6f1e2', alpha: 0.95 * alpha, flat: true, seed: c.x });
    V.ink([[-64, -48], [64, -48], [64, 48], [-64, 48]], { w: 1.6, color: C.ink, alpha: 0.9 * alpha, closed: true, seed: c.x + 1 });
    if (c.icon === 'jelly') {
      V.fill([[-52, -36], [52, -36], [52, 36], [-52, 36]], { color: '#1d5a8f', alpha: 0.95 * alpha, flat: true, seed: c.x + 2 });
      V.fill(V.ellipsePts(0, 4, 26, 20, 12), { color: '#f6d7ae', alpha: 0.95 * alpha, flat: true, seed: c.x + 3, smooth: true });
      V.ink([[0, 34], [30, 26], [60, 34]], { w: 2, color: '#9fd8f0', alpha: 0.8 * alpha, seed: c.x + 4, smooth: true, taper: [4, 4] });
    } else if (c.icon === 'factory') {
      V.fill([[-52, -36], [52, -36], [52, 36], [-52, 36]], { color: '#071a30', alpha: 0.95 * alpha, flat: true, seed: c.x + 5 });
      V.fill(V.ellipsePts(-14, 0, 16, 16, 10), { color: '#1d4a7c', alpha, flat: true, seed: c.x + 6 });
      V.fill(V.ellipsePts(16, -2, 12, 12, 10), { color: '#ffd98a', alpha: 0.9 * alpha, flat: true, seed: c.x + 7 });
      V.ink([[26, -30], [40, 30]], { w: 3, color: '#1d4a7c', alpha, seed: c.x + 8, taper: [3, 3] });
    } else if (c.icon === 'circus') {
      V.fill([[-52, -36], [52, -36], [52, 36], [-52, 36]], { color: '#2a1140', alpha: 0.95 * alpha, flat: true, seed: c.x + 9 });
      for (let q = -1; q <= 1; q++) {
        V.fill([[q * 34 - 15, -36], [q * 34 + 15, -36], [q * 34 + 9, 36], [q * 34 - 9, 36]], { color: q ? tent(c.x + q) : '#e060a8', alpha: 0.9 * alpha, flat: true, seed: c.x + 10 + q });
      }
      V.dot(0, -20, 7, '#f6d7ae', { alpha, seed: c.x + 11 });
    } else {
      V.fill([[-52, -36], [52, -36], [52, 36], [-52, 36]], { color: '#1a1038', alpha: 0.95 * alpha, flat: true, seed: c.x + 12 });
      V.fill([[0, -18], [22, -18], [22, 22], [0, 22]], { color: '#ffd98a', alpha: 0.95 * alpha, flat: true, seed: c.x + 13 });
      V.ink([[0, -18], [22, -18], [22, 22], [0, 22]], { w: 1, color: C.goldEdge, alpha: 0.8 * alpha, closed: true, seed: c.x + 14 });
    }
    V.pop();
  }
  function tent(x) { return x % 2 ? '#ffd98a' : '#3ad8c8'; }

  function sign(u, x, y, txt, col, big) {
    V.ink([[x, y], [x, y - 64]], { w: 3, color: C.ink, alpha: 0.9, seed: x, taper: [3, 3] });
    const w = (big ? 150 : 110);
    V.push();
    V.translate(x, y - 84);
    const s = big ? E.outBack(V.prog(u, 3.0, 0.8), 1.8) : 1;
    V.scale(Math.max(0.01, s), Math.max(0.01, s));
    V.fill([[-w / 2, -26], [w / 2, -26], [w / 2, 26], [-w / 2, 26]], { color: col, alpha: 0.92, flat: true, seed: x });
    V.ink([[-w / 2, -26], [w / 2, -26], [w / 2, 26], [-w / 2, 26]], { w: 1.4, color: C.ink, alpha: 0.9, closed: true, seed: x + 1 });
    V.text(txt, 0, 12, 34, { font: 'Caveat', weight: 'bold', color: '#f6f1e2', align: 'center', alpha: 0.95 });
    V.pop();
  }

  // ------------------------------------------------------------ scene
  const SC = (V.scenes.dream5 = {});
  SC.cam = function (t, u) {
    // follow the coaster with a little lookahead
    let cx;
    if (u < 2.2) cx = V.lerp(-60, 300, E.io2(V.prog(u, 1.3, 0.9)));
    else if (u < 9.4) cx = V.lerp(300, 1250, (u - 2.2) / 7.2);
    else if (u < 12.8) cx = 1250;
    else if (u < 16) cx = V.lerp(1250, 1875, E.io2(V.prog(u, 12.8, 3.2)));
    else cx = 1875;
    const cy = trackY(cx);
    const x = Math.max(960, Math.min(1190, cx + 140));
    const y = Math.max(400, Math.min(560, cy - 60));
    return { x, y, z: 1.0 };
  };

  SC.draw = function (t, uRaw, meta) {
    const u = uRaw * (21 / Math.max(1, meta.t1 - meta.t0)); // design time (21 s)
    const dawn = E.io2(V.prog(u, 12.8, 5.5));

    // ---- night sky
    V.bg(C.bgTop);
    V.gradient([[0, C.bgTop], [0.5, C.bgMid], [1, C.bgBot]], 90);
    V.with2d((ctx) => {
      for (let i = 0; i < 60; i++) {
        const h1 = V.hash(i * 7.1), h2 = V.hash(i * 3.7 + 13);
        const x = h1 * 1920, y = h2 * 700;
        ctx.globalAlpha = (0.25 + 0.55 * Math.abs(Math.sin(u * 1.6 + i))) * (1 - dawn * 0.85);
        ctx.fillStyle = '#cfd8ff';
        ctx.fillRect(x, y, 2.2, 2.2);
      }
      ctx.globalAlpha = 1;
    });
    // moon
    V.dot(260, 190, 46, '#e8e4f4', { alpha: 0.9 * (1 - dawn * 0.7), seed: 5 });
    V.dot(276, 178, 40, C.bgTop, { alpha: 0.9 * (1 - dawn * 0.7), seed: 6 });
    // dawn glow at the crest
    if (dawn > 0.01) {
      V.with2d((ctx) => {
        const g = ctx.createRadialGradient(1830, 190, 30, 1830, 190, 980);
        g.addColorStop(0, `rgba(255,207,154,${0.75 * dawn})`);
        g.addColorStop(0.4, `rgba(255,150,110,${0.25 * dawn})`);
        g.addColorStop(1, 'rgba(255,150,110,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, V.W, V.H);
      }, { blend: 'screen' });
    }

    // ---- the cycle track (two rails + ties)
    const pts = [];
    for (let x = -140; x <= 2150; x += 40) pts.push([x, trackY(x)]);
    for (const off of [-9, 9]) {
      V.ink(pts.map(([x, y]) => [x, y + off]), { w: 3.4, color: off < 0 ? C.track : C.trackDim, alpha: 0.9, seed: off, smooth: true, taper: [20, 20], wob: 0.8 });
    }
    for (let x = 60; x < 2100; x += 90) {
      const y = trackY(x);
      const a = trackSlope(x) + Math.PI / 2;
      V.ink([[x + Math.cos(a) * 10, y + Math.sin(a) * 10], [x - Math.cos(a) * 10, y - Math.sin(a) * 10]],
        { w: 2.4, color: C.trackDim, alpha: 0.7, seed: x, taper: [3, 3] });
    }

    // ---- station signs (valleys = NREM, peaks = REM — the second REM is bigger)
    sign(u, 300, trackY(300) + 40, 'N3', C.signNREM, false);
    sign(u, 560, trackY(560) - 40, 'REM', C.signREM, false);
    sign(u, 900, trackY(900) + 40, 'N2', C.signNREM, false);
    sign(u, 1080, trackY(1080) - 40, 'REM', C.signREM, true); // grows longer!
    sign(u, 1400, trackY(1400) + 40, 'N1', C.signNREM, false);

    // ---- postcards of dreams 1–4
    for (const c of CARDS) {
      if (c.x > 1950) continue;
      postcard(c, u, 0.95);
    }

    // ---- the coaster car + Zzz
    let cx;
    if (u < 2.2) cx = V.lerp(-60, 300, E.io2(V.prog(u, 1.3, 0.9)));
    else if (u < 9.4) cx = V.lerp(300, 1250, (u - 2.2) / 7.2);
    else if (u < 12.8) cx = 1250; // the station stop: almost surfaces
    else if (u < 16) cx = V.lerp(1250, 1875, E.io2(V.prog(u, 12.8, 3.2)));
    else cx = 1875;
    const cy = trackY(cx) - 30;
    const slope = trackSlope(cx);
    const climbing = Math.sin(cx / 260) > 0.4; // rough: on an upward stretch
    V.push();
    V.translate(cx, cy);
    V.rotate(slope * 0.85);
    V.fill([[-62, -30], [62, -30], [62, 6], [-62, 6]], { color: C.car, alpha: 1, flat: true, seed: 300 });
    V.ink([[-62, -30], [62, -30], [62, 6], [-62, 6]], { w: 1.8, color: C.ink, alpha: 0.95, closed: true, seed: 301 });
    V.ink([[-62, -30], [-62, 6]], { w: 2.2, color: C.ink, alpha: 0.9, seed: 302, taper: [2, 2] });
    V.ink([[62, -30], [62, 6]], { w: 2.2, color: C.ink, alpha: 0.9, seed: 303, taper: [2, 2] });
    for (const wx of [-38, 38]) {
      V.fill(V.ellipsePts(wx, 14, 13, 13, 12), { color: C.ink, alpha: 1, flat: true, seed: 304 + wx });
      V.dot(wx, 14, 4.5, C.trackDim, { alpha: 0.95, seed: 305 + wx });
    }
    V.pop();
    // Zzz in the car
    const bop = climbing ? 0 : Math.sin(u * 3) * 0.04;
    V.Z.draw(t, {
      x: cx + Math.sin(slope) * -6, y: cy - 44 + Math.cos(slope) * -4,
      s: 58, rot: slope * 0.7 + bop,
      mood: (u >= 9.4 && u < 12.8) ? 'wow' : u >= 16.4 ? 'calm' : climbing ? 'happy' : 'calm',
      lid: u < 1.5 ? 0.6 : (u >= 9.4 && u < 12.8) ? 0.4 : 0.2,
      look: u >= 16.4 ? { x: -0.7, y: -0.2 } : (u >= 9.4 && u < 12.8) ? { x: 0, y: -0.7 } : { x: 0.7, y: -0.3 },
      armL: climbing ? { a: 2.3, ext: 0.85 } : { a: 0.5, ext: 0.5 },
      armR: climbing ? { a: 2.3, ext: 0.85 } : { a: 0.5, ext: 0.5 },
      seed: 12,
    });

    // "almost surface": a soft light from above during the station stop
    if (u >= 9.4 && u < 12.8) {
      const sa = Math.sin(V.prog(u, 9.4, 3.4) * Math.PI);
      V.with2d((ctx) => {
        const g = ctx.createLinearGradient(0, 0, 0, 700);
        g.addColorStop(0, 'rgba(230,240,255,' + (0.4 * sa).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(230,240,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(900, 0, 700, 700);
      }, { blend: 'screen' });
    }

    // boarding dust
    {
      const p = V.prog(u, 1.5, 0.7);
      if (p > 0 && p < 1) {
        for (let q = 0; q < 3; q++) {
          V.dot(40 + q * 26, 790 + (q % 2) * 14, 7 * (1 - p), C.trackDim, { alpha: 0.5 * (1 - p), seed: 310 + q });
        }
      }
    }

    // alarm clock silhouette waiting at the crest (the "Almost." gag)
    if (u >= 17.2) {
      const rattle = u >= 17.6 ? Math.sin(u * 24) * 0.1 : 0;
      V.push();
      V.translate(1790, 128);
      V.rotate(rattle);
      V.fill(V.ellipsePts(0, 0, 42, 42, 16), { color: '#2a1c10', alpha: 0.92 * dawn, flat: true, seed: 320 });
      for (const bx of [-28, 28]) V.fill(V.ellipsePts(bx, -42, 14, 11, 10), { color: '#2a1c10', alpha: 0.92 * dawn, flat: true, seed: 321 + bx });
      V.ink(V.ellipsePts(0, 0, 42, 42, 16), { w: 2, color: '#4a3418', alpha: 0.9 * dawn, seed: 322, closed: true, taper: [5, 5] });
      V.ink([[0, -20], [0, 12]], { w: 2.4, color: '#4a3418', alpha: 0.9 * dawn, seed: 323, taper: [3, 3] });
      V.ink([[0, 0], [22, -8]], { w: 2.2, color: '#4a3418', alpha: 0.9 * dawn, seed: 324, taper: [3, 3] });
      V.pop();
    }

    V.vignette({ amt: 0.4 - 0.15 * dawn, color: '6,8,24' });
    V.grain({ amt: 0.12, mode: 'multiply' });
  };
})();
