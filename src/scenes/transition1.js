/* transition1.js — 入睡过渡  (film t 16–32 s, design u 0–16 s, 1:1 with film time)
 * Same bedroom, seconds after lights-out: the room stays VERY dark, and the moonbeam,
 * the 11 PM wall clock, the nightstand and the lamp (off) all carry over from the title.
 * "The brain switches modes": a dream-radio materializes over the nightstand (VO
 * 换台/收音机, u 2.2–6.6 — the camera leans in and the needle sweeps), the EEG line
 * slows from wake-alpha 11 Hz to N1-theta 7 Hz (matching the HUD badge); three station
 * flashes preview the coming dreams (jelly lake / dream factory / nightmare, u 7.0–9.4);
 * the room sinks (u 9.5+, VO 沉入更深处), ONE hypnic jerk at 10.7; the radio dissolves
 * and jelly-blue floods in (u 12.2+, VO 第一个梦，开始了) — the first dream begins.
 * VO cards (film-local): 0–1.9 不是关机 · 2.2–4.4 换台 · 4.7–6.6 收音机换频道 ·
 * 7.0–9.4 每个台都是一个梦 · 9.5–10.9 沉入更深处 · 12.2–14.1 第一个梦开始
 */
(function () {
  const E = V.E;
  const C = {
    bgTop: '#1a1436', bgMid: '#241a48', bgBot: '#12102a',
    ink: '#171128',
    wall: '#2a2248',
    blanket: '#5a6aa8', blanketHi: '#7a8ac8',
    pillow: '#f2ecdc',
    wood: '#4a3a5c',
    radio: '#3a2a5c',
    eeg: '#8fd8c8',
    moon: '#e8e4f4',
  };
  const glow = (key, col) => V.gfx('tr_glow_' + key, 240, 240, (ctx) => {
    const g = ctx.createRadialGradient(120, 120, 6, 120, 120, 120);
    g.addColorStop(0, col.replace('A', '0.85'));
    g.addColorStop(0.45, col.replace('A', '0.3'));
    g.addColorStop(1, col.replace('A', '0'));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 240, 240);
  });

  SC = (V.scenes.transition1 = {});
  // camera: leans in to the dream-radio while it tunes (2.1–6.8), then drifts down with
  // the sinking room (9.5+) — same u the draw pass uses, so they stay in sync
  SC.cam = function (t, u) {
    const push = E.io2(V.prog(u, 2.1, 0.55)) * (1 - E.io2(V.prog(u, 6.2, 0.6)));
    const drift = E.io2(V.prog(u, 9.5, 3.0));
    return { x: V.lerp(960, 1128, push), y: V.lerp(540, 505, push) + drift * 55, z: 1 + 0.2 * push + 0.05 * drift };
  };

  SC.draw = function (t, uRaw, meta) {
    const u = uRaw * (16 / Math.max(1, meta.t1 - meta.t0)); // design 16 s — 1:1 with film
    const drift = E.io2(V.prog(u, 9.5, 3.0));               // the room dissolves downward
    const sink = drift * 46;
    const roomA = 1 - drift * 0.55;

    // ---- deepening bg
    V.bg('#1a1436');
    V.gradient([[0, '#1a1436'], [0.5, '#241a48'], [1, '#12102a']], 90);
    // stars fading out as the room sinks
    V.with2d((ctx) => {
      for (let i = 0; i < 40; i++) {
        const h1 = V.hash(i * 7.1), h2 = V.hash(i * 3.7 + 13);
        ctx.globalAlpha = (0.18 + 0.4 * Math.abs(Math.sin(u * 1.2 + i))) * (1 - drift * 0.9);
        ctx.fillStyle = '#cfd8ff';
        ctx.fillRect(h1 * 1920, h2 * 500, 2, 2);
      }
      ctx.globalAlpha = 1;
    });

    V.push();
    V.translate(0, sink);

    // ---- wall clock, upper-left: still 11 PM, fading into the dark (carried from title)
    const ckA = 0.38 * (1 - drift);
    if (ckA > 0.01) {
      V.push();
      V.translate(520, 250);
      V.dot(0, 0, 72, '#4a3a5c', { alpha: ckA, seed: 150 });
      V.dot(0, 0, 61, '#f2ecdc', { alpha: ckA, seed: 151 });
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6;
        V.dot(Math.cos(a) * 50, Math.sin(a) * 50, k % 3 === 0 ? 3.2 : 1.8, '#8a7aa8', { alpha: 0.9 * ckA, seed: 152 + k });
      }
      const ha = Math.PI + Math.PI / 3;  // hands frozen where the title left them: 11:00
      const ma = -Math.PI / 2;
      V.ink([[0, 0], [Math.cos(ha) * 32, Math.sin(ha) * 32]], { w: 3.4, color: C.ink, alpha: 0.95 * ckA, seed: 165, taper: [7, 3] });
      V.ink([[0, 0], [Math.cos(ma) * 46, Math.sin(ma) * 46]], { w: 2.4, color: C.ink, alpha: 0.95 * ckA, seed: 166, taper: [6, 3] });
      V.dot(0, 0, 4, C.ink, { alpha: ckA, seed: 167 });
      V.pop();
    }

    // ---- window (right) with crescent moon — same coords/colors as the title
    V.push();
    V.translate(1520, 260);
    V.fill([[-120, -150], [120, -150], [120, 150], [-120, 150]], { color: '#221a44', alpha: 0.9 * roomA, flat: true, seed: 180 });
    V.ink([[-120, -150], [120, -150], [120, 150], [-120, 150]], { w: 4, color: C.wall, alpha: 0.9 * roomA, seed: 181 });
    V.ink([[0, -150], [0, 150]], { w: 4, color: C.wall, alpha: 0.9 * roomA, seed: 182 });
    V.blit(glow('moon', 'rgba(232,228,244,A)'), -120, -140, 240, 240, { alpha: 0.5 * roomA, blend: 'screen' });
    V.dot(-34, -34, 42, C.moon, { alpha: 0.95 * roomA, seed: 183 });
    V.dot(-18, -46, 36, '#221a44', { alpha: 0.95 * roomA, seed: 184 });
    V.pop();

    // ---- bed + pillow + nightstand + bedside lamp (off) — same coords/colors as title
    V.fill([[640, 700], [1300, 700], [1300, 812], [640, 812]], { color: C.wood, alpha: 0.95 * roomA, flat: true, seed: 190 });
    V.ink([[640, 700], [1300, 700], [1300, 812], [640, 812]], { w: 2.4, color: C.ink, alpha: 0.9 * roomA, seed: 191 });
    V.fill([[660, 640], [820, 640], [820, 706], [660, 706]], { color: C.pillow, alpha: 0.95 * roomA, flat: true, seed: 192 });
    V.ink([[660, 640], [820, 640], [820, 706], [660, 706]], { w: 1.8, color: C.ink, alpha: 0.85 * roomA, seed: 193 });
    V.fill([[1360, 706], [1470, 706], [1470, 812], [1360, 812]], { color: C.wood, alpha: 0.95 * roomA, flat: true, seed: 194 });
    V.ink([[1360, 706], [1470, 706], [1470, 812], [1360, 812]], { w: 2, color: C.ink, alpha: 0.9 * roomA, seed: 195 });
    V.push();
    V.translate(1432, 704);
    V.fill([[-8, -2], [8, -2], [8, -14], [-8, -14]], { color: '#5a4a72', alpha: roomA, flat: true, seed: 196 });
    V.fill([[-3, -14], [3, -14], [3, -46], [-3, -46]], { color: '#5a4a72', alpha: roomA, flat: true, seed: 197 });
    V.fill([[-24, -14], [24, -14], [13, -50], [-13, -50]], { color: '#332b4e', alpha: roomA, flat: true, seed: 198 });
    V.ink([[-24, -14], [24, -14], [13, -50], [-13, -50]], { w: 1.6, color: C.ink, alpha: 0.9 * roomA, closed: true, seed: 199 });
    V.pop();
    // the alarm clock — set to 7:00, waiting for the morning
    V.push();
    V.translate(1364, 676);
    for (const bx of [-23, 23]) {
      V.fill(V.ellipsePts(bx, -34, 12, 9.5, 10), { color: '#e06050', alpha: roomA, flat: true, seed: 320 + bx });
      V.ink(V.ellipsePts(bx, -34, 12, 9.5, 10), { w: 1, color: C.ink, alpha: 0.9 * roomA, seed: 322 + bx, closed: true, taper: [3, 3] });
    }
    V.fill(V.ellipsePts(0, 0, 34, 34, 16), { color: '#fdf3dc', alpha: roomA, flat: true, seed: 324 });
    V.ink(V.ellipsePts(0, 0, 34, 34, 16), { w: 1.8, color: C.ink, alpha: 0.95 * roomA, seed: 325, closed: true, taper: [5, 5] });
    V.ink([[0, 0], [0, -20]], { w: 2.2, color: C.ink, alpha: 0.95 * roomA, seed: 326, taper: [3, 3] });
    V.ink([[0, 0], [-11, 10]], { w: 2.2, color: C.ink, alpha: 0.95 * roomA, seed: 327, taper: [3, 3] });
    V.dot(0, 0, 3.6, '#e06050', { alpha: 0.95 * roomA, seed: 328 });
    V.pop();

    // ---- Zzz asleep: a deep nuzzle early on (0.35–1.25), one hypnic jerk at 10.7
    const jp = V.prog(u, 10.7, 0.5);
    const jerk = jp > 0 && jp < 1 ? Math.sin(jp * Math.PI) : 0;
    const sqA = Math.sin(Math.PI * V.prog(u, 0.35, 0.9));
    const br = V.Z.breath(t, u < 10.7 ? 4.4 : 6.0); // breathing deepens after the jerk
    const bSink = drift * 30;
    const zp = {
      x: 980, y: 700 + br.y * 4 + bSink - jerk * 16, s: 92,
      sq: [1.06 + sqA * 0.03 + jerk * 0.05, 0.92 - sqA * 0.03 - jerk * 0.05],
      rot: -0.04 + sqA * Math.sin(u * 8) * 0.03 + jerk * Math.sin(u * 26) * 0.04,
      mood: jerk > 0.45 ? 'wow' : 'sleep', lid: 1 - jerk, look: { x: 0, y: 0 }, seed: 9,
      alpha: 1 - drift * 0.25,
    };
    if (jerk > 0.05) { // arms fly up mid-jerk
      zp.armL = { a: 0.3 + jerk * 1.9, ext: 0.05 + jerk * 0.7 };
      zp.armR = { a: 0.3 + jerk * 1.9, ext: 0.05 + jerk * 0.7 };
    }
    V.Z.draw(t, zp);
    if (jerk > 0.3) { // startle specks at the peak
      for (let k = 0; k < 3; k++) V.dot(1022 + k * 26, 566 - k * 22 - jerk * 20, 2.6, '#cfd8ff', { alpha: jerk * 0.55, seed: 88 + k });
    }
    // blanket — same polygon + highlight strip as the title so it reads as the same bed
    const bp = [[900, 716], [1290, 706], [1300, 812], [890, 812]];
    V.fill(bp, { color: C.blanket, alpha: roomA, flat: true, seed: 230, smooth: true });
    V.ink(bp, { w: 1.8, color: '#3a4a7a', alpha: 0.9 * roomA, seed: 231, smooth: true, closed: true, taper: [6, 6] });
    V.fill([[900, 716], [1290, 706], [1290, 738], [900, 744]], { color: C.blanketHi, alpha: 0.75 * roomA, flat: true, seed: 232, smooth: true });
    V.Z.zMotes(t, 1078, 600 + bSink, 56, 0.8 * (1 - drift * 0.3), '#cfd8ff');

    V.pop(); // sink

    // ---- lights-out darkness carried over from the title (deepens as we sink)
    V.with2d((ctx) => {
      ctx.globalAlpha = 0.42 + 0.1 * drift;
      ctx.fillStyle = '#05030f';
      ctx.fillRect(0, 0, V.W, V.H);
      ctx.globalAlpha = 1;
    });

    // ---- the moonbeam keeps cutting through the dark, fading as the room dissolves
    const mFade = 1 - drift * 0.75;
    if (mFade > 0.01) {
      V.with2d((ctx) => {
        const g = ctx.createLinearGradient(1450, 100, 900, 900);
        g.addColorStop(0, 'rgba(232,228,244,0.2)');
        g.addColorStop(1, 'rgba(232,228,244,0)');
        ctx.globalAlpha = mFade;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(1450, 130); ctx.lineTo(1620, 130);
        ctx.lineTo(1060, 1000); ctx.lineTo(820, 1000);
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
      }, { blend: 'screen' });
      V.push();
      V.translate(1520, 260);
      V.blit(glow('moon', 'rgba(232,228,244,A)'), -120, -140, 240, 240, { alpha: 0.42 * mFade, blend: 'screen' });
      V.dot(-34, -34, 42, C.moon, { alpha: 0.9 * mFade, seed: 183 });
      V.dot(-18, -46, 36, '#221a44', { alpha: 0.9 * mFade, seed: 184 });
      V.pop();
    }

    // ---- the dream-radio: materializes at 2.21 (VO 换台), dissolves 11.6–12.2.
    // It floats above the nightstand on purpose — it is the brain-as-radio vision,
    // not another physical prop, so it never competes with the title's lamp.
    const born = V.prog(u, 2.21, 0.45);
    const gone = E.io2(V.prog(u, 11.6, 0.6));
    if (born > 0 && gone < 1) {
      const ra = E.outBack(born, 1.6) * (1 - gone * 0.4);
      const rx = 1140, ry = 500 + Math.sin(u * 1.8) * 8 - gone * 30;
      // needle: sweeps while searching, snaps to each station as it locks in
      const sw0 = Math.sin(6.6 * 2.4) * 34;
      let needle;
      if (u < 6.6) needle = Math.sin(u * 2.4) * 34;
      else if (u < 7.85) needle = V.lerp(sw0, 28, E.io2(V.prog(u, 7.05, 0.15)));
      else if (u < 8.65) needle = V.lerp(28, -28, E.io2(V.prog(u, 7.85, 0.15)));
      else needle = V.lerp(-28, 2, E.io2(V.prog(u, 8.65, 0.15)));
      let raG = 0.3;
      for (const at of [7.05, 7.85, 8.65]) { const p = V.prog(u, at, 0.8); if (p > 0 && p < 1) raG = 0.3 + 0.3 * Math.sin(p * Math.PI); }
      V.blit(glow('radio', 'rgba(143,216,200,A)'), rx - 110, ry - 110, 220, 220, { alpha: raG * (1 - gone), blend: 'screen' });
      V.push();
      V.translate(rx, ry);
      V.rotate(Math.sin(u * 1.3) * 0.04);
      V.scale(Math.max(0.01, ra), Math.max(0.01, ra));
      V.ink([[30, -34], [52, -64]], { w: 2, color: C.ink, alpha: 0.9 * (1 - gone), seed: 239, taper: [4, 6] });
      V.dot(52, -66, 3.2, C.ink, { alpha: 0.9 * (1 - gone), seed: 238 });
      V.fill([[-58, -37], [58, -37], [58, 37], [-58, 37]], { color: C.radio, alpha: 0.96 * (1 - gone), flat: true, seed: 240 });
      V.ink([[-58, -37], [58, -37], [58, 37], [-58, 37]], { w: 2, color: C.ink, alpha: 0.95 * (1 - gone), seed: 241, closed: true });
      V.fill([[-44, -26], [20, -26], [20, 2], [-44, 2]], { color: '#f2ecdc', alpha: 0.92 * (1 - gone), flat: true, seed: 242 });
      for (let q = 0; q < 5; q++) V.ink([[-36 + q * 11, -24], [-36 + q * 11, -14]], { w: 1.2, color: C.ink, alpha: 0.7 * (1 - gone), seed: 243 + q, taper: [2, 2] });
      V.ink([[needle * 0.55, -25], [needle * 0.55, -3]], { w: 2.4, color: '#e06050', alpha: 0.95 * (1 - gone), seed: 248, taper: [2, 2] });
      V.dot(38, -14, 7, C.ink, { alpha: 0.85 * (1 - gone), seed: 249 });
      V.dot(38, 6, 5.5, C.ink, { alpha: 0.85 * (1 - gone), seed: 250 });
      for (let q = 0; q < 3; q++) V.ink([[-40, 14 + q * 8], [16, 14 + q * 8]], { w: 2, color: C.ink, alpha: 0.6 * (1 - gone), seed: 251 + q, taper: [3, 3] });
      V.dot(48, 26, 3, '#e06050', { alpha: (0.5 + 0.5 * Math.abs(Math.sin(u * 3))) * (1 - gone), seed: 254 });
      V.pop();
      // materialize sparkle
      const sp = Math.sin(V.prog(u, 2.21, 0.5) * Math.PI);
      if (sp > 0.02) {
        V.push();
        V.translate(rx, ry);
        for (let k = 0; k < 4; k++) {
          V.push();
          V.rotate(k * Math.PI / 2 + 0.4);
          V.ink([[64 + 10 * (1 - sp), 0], [80 + 16 * (1 - sp), 0]], { w: 2.2, color: '#ffd98a', alpha: 0.85 * sp, seed: 255 + k, taper: [3, 5] });
          V.pop();
        }
        V.pop();
      }
      // tuning static: brief noise dashes while searching / at each lock-in
      const st = (u >= 2.5 && u < 2.8) || (u >= 5.0 && u < 5.3) || (u >= 7.05 && u < 7.32) || (u >= 7.85 && u < 8.12) || (u >= 8.65 && u < 8.92);
      if (st) {
        V.with2d((ctx) => {
          const r = V.rng(Math.floor(u * 60));
          ctx.strokeStyle = 'rgba(230,225,255,0.5)';
          for (let q = 0; q < 26; q++) {
            const x = r() * 1920, y = r() * 1080;
            ctx.globalAlpha = 0.2 + r() * 0.3;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + r() * 60 - 30, y + r() * 8 - 4); ctx.stroke();
          }
          ctx.globalAlpha = 1;
        });
      }
    }

    // ---- station glimpses: each "channel" previews a coming dream (7.05 / 7.85 / 8.65)
    const seq = [
      { at: 7.05, c: '#1d6aa8', icon: 'jelly', ic: '#7fc0e8' },
      { at: 7.85, c: '#2a4a78', icon: 'gear', ic: '#7fa8d8' },
      { at: 8.65, c: '#5a1a50', icon: 'tent', ic: '#e060a8' },
    ];
    for (const w of seq) {
      const p = V.prog(u, w.at, 0.8);
      if (p > 0 && p < 1) {
        const bell = Math.sin(p * Math.PI);
        V.with2d((ctx) => { ctx.fillStyle = w.c; ctx.globalAlpha = bell * 0.5; ctx.fillRect(0, 0, V.W, V.H); ctx.globalAlpha = 1; });
        V.blit(glow('st_' + w.icon, 'rgba(207,216,255,A)'), 960 - 120, 480 - 120, 240, 240, { alpha: bell * 0.45, blend: 'screen' });
        V.push();
        V.translate(960, 480);
        const gs = 0.55 + 0.65 * bell;
        V.scale(gs, gs);
        const a = Math.min(1, bell * 1.5);
        if (w.icon === 'jelly') {
          V.fill(V.ellipsePts(0, -10, 46, 30, 14), { color: w.ic, alpha: a, flat: true, seed: 300, smooth: true });
          V.fill(V.ellipsePts(-8, -16, 24, 14, 10), { color: '#b8dcf4', alpha: a * 0.5, flat: true, seed: 301 });
          for (const k of [-1.5, -0.5, 0.5, 1.5]) {
            V.ink([[k * 16, 12], [k * 16 + 5, 30], [k * 16 - 4, 46], [k * 16 + 3, 60]], { w: 1.6, color: w.ic, alpha: a * 0.9, smooth: true, seed: 302 + k * 2, taper: [4, 8] });
          }
        } else if (w.icon === 'gear') {
          for (let k = 0; k < 8; k++) {
            V.push();
            V.rotate(k * Math.PI / 4);
            V.fill([[-7, -52], [7, -52], [7, -36], [-7, -36]], { color: w.ic, alpha: a, flat: true, seed: 305 + k });
            V.pop();
          }
          V.dot(0, 0, 40, w.ic, { alpha: a, seed: 313 });
          V.dot(0, 0, 14, '#0a1a30', { alpha: a, seed: 314 });
        } else {
          for (const k of [-1, 0, 1]) {
            const pts = [];
            for (let j = 0; j <= 5; j++) pts.push([k * 26 + Math.sin(j * 1.7 + k * 2.1) * 9, 55 - j * 22]);
            V.ink(pts, { w: 5.5 - Math.abs(k) * 1.2, color: w.ic, alpha: a, smooth: true, seed: 318 + k, taper: [8, 12], wob: 0.5 });
          }
        }
        V.pop();
      }
    }

    // ---- EEG line: slows from wake-alpha 11 Hz to N1-theta 7 Hz (matches the HUD badge,
    // and hands 7 Hz over to dream1); the envelope dies before the window so it never
    // crosses the moon
    const eegA = E.io2(V.prog(u, 2.4, 1.0)) * (1 - E.io2(V.prog(u, 11.8, 1.0)));
    if (eegA > 0.01) {
      const q = E.io2(V.prog(u, 2.4, 6.6));
      const f = 11 - 4 * q, amp = 26 + 38 * q;
      const pts = [];
      for (let x = 140; x <= 1780; x += 40) {
        const env = Math.max(0, Math.sin(((x - 140) / 1460) * Math.PI));
        pts.push([x, 350 + Math.sin(x * 0.02 * f + t * f) * amp * env]);
      }
      V.blit(glow('eeg', 'rgba(143,216,200,A)'), 870 - 120, 350 - 120, 240, 240, { alpha: 0.3 * eegA, blend: 'screen' });
      V.ink(pts, { w: 3, color: C.eeg, alpha: 0.85 * eegA, seed: 270, smooth: true, taper: [30, 30], wob: 0.6 });
    }

    // ---- jelly-blue flood: the first dream begins (VO 第一个梦，开始了 12.2–14.1)
    const flood = E.io2(V.prog(u, 12.2, 2.6));
    if (flood > 0.01) {
      V.with2d((ctx) => {
        const g = ctx.createRadialGradient(960, 620, 60, 960, 620, 1100);
        g.addColorStop(0, `rgba(29,90,143,${0.85 * flood})`);
        g.addColorStop(1, `rgba(10,28,58,${0.9 * flood})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, V.W, V.H);
      });
      V.blit(glow('jelly', 'rgba(120,200,240,A)'), 960 - 300, 620 - 240, 600, 480, { alpha: 0.4 * flood, blend: 'screen' });
      // a few rising bubbles (the jelly lake awaits)
      for (let q = 0; q < 7; q++) {
        const bx = 300 + V.hash(q * 9.1) * 1320;
        const by = 1000 - V.fract(u * 0.22 + q * 0.19) * 1000;
        V.dot(bx, by, 4 + V.hash(q) * 7, '#7fc0e8', { alpha: 0.35 * flood * Math.sin(Math.min(1, by / 1000) * Math.PI), seed: 280 + q });
      }
    }

    V.vignette({ amt: 0.42 + 0.1 * drift, color: '8,6,22' });
    V.grain({ amt: 0.13, mode: 'multiply' });
  };
})();
