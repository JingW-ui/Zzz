/* rigZzz.js — the Zzz character rig (simplified v1): soft blob body + stub noodle arms + expressive face.
 * Wings are wired in (o.wings 0..1) for Dream 3 later. Everything is a pure function of t (deterministic).
 * Usage: V.Z.draw(t, { x, y, s, sq:[sx,sy], rot, mood, lid, look:{x,y}, armL, armR, wings, zzz, alpha })
 *   mood: 'sleep' | 'calm' | 'open' | 'happy' | 'wow' | 'worried' | 'dizzy'
 *   armL/armR: null (hang) | 'up' | { a: radians outward from down, ext: 0..1 }
 * Also: V.Z.blink(t, seed), V.Z.breath(t, period), V.Z.zMotes(t, x, y, span, amp, color?)
 */
(function () {
  const Z = (V.Z = {});
  const E = V.E;

  Z.C = {
    body: '#f6d7ae', bodyHi: '#fbeccd',
    yarn: '#c98d5c', ink: '#2b2140',
    cheek: 'rgba(238,146,124,0.6)',
    eye: '#2b2140',
    wing: '#cfe9ff', wingInk: '#39597f',
  };

  /* deterministic blink: 0 = open, 1 = closed */
  Z.blink = function (t, seed = 0) {
    const cyc = 3.2 + V.hash(seed * 7.31 + 1.7) * 2.6;
    const k = ((t + V.hash(seed + 9.1) * cyc) % cyc) / cyc;
    const bt = 0.055;
    if (k > 1 - bt) {
      const p = (k - (1 - bt)) / bt;
      return p < 0.42 ? E.in2(p / 0.42) : E.out2((p - 0.42) / 0.58);
    }
    return 0;
  };

  Z.breath = (t, period = 3.8) => {
    const y = Math.sin((2 * Math.PI * t) / period);
    return { y, depth: (y + 1) / 2 };
  };

  const bodyPts = (s) => V.ellipsePts(0, 0, s * 1.06, s, 26);

  Z.draw = function (t, o = {}) {
    const s = o.s || 95;
    const x = o.x, y = o.y;
    const sq = o.sq || [1, 1];
    const a0 = o.alpha == null ? 1 : o.alpha;
    const mood = o.mood || 'calm';
    const closed = mood === 'sleep' || mood === 'happy' ? 1 : Math.max(Z.blink(t, o.seed || 1), o.lid || 0);
    const look = o.look || { x: 0, y: 0 };
    const C = o.pal || Z.C;

    V.push();
    V.translate(x, y);
    V.rotate(o.rot || 0);
    V.scale(sq[0], sq[1]);

    // wings (behind body — Dream 3 hook)
    if (o.wings > 0.01) {
      const fl = Math.sin(t * 17) * 0.5 * o.wings;
      for (const side of [-1, 1]) {
        V.push();
        V.translate(side * s * 0.74, -s * 0.44);
        V.rotate(side * 0.55 + fl * 0.45 * side);
        const wp = [[0, 0], [-side * s * 0.98, -s * 0.44], [-side * s * 1.05, s * 0.16], [-side * s * 0.28, s * 0.34]];
        V.fill(wp, { color: C.wing, alpha: 0.95 * a0, flat: true, seed: 4 - side, smooth: true });
        V.ink(wp, { w: 1.2, color: C.wingInk, alpha: 0.9 * a0, seed: 5 - side, smooth: true, taper: [5, 6] });
        V.ink(V.arcPts(-side * s * 0.5, -s * 0.02, s * 0.3, s * 0.2, -0.5, 0.6, 8), { w: 0.7, color: C.wingInk, alpha: 0.6 * a0, seed: 6 - side, taper: [4, 4] });
        V.pop();
      }
    }

    // body
    const bp = bodyPts(s);
    V.fill(bp, { color: C.body, alpha: a0, flat: true, seed: 2, smooth: true });
    V.fill(V.ellipsePts(-s * 0.22, -s * 0.44, s * 0.52, s * 0.3, 18), { color: C.bodyHi, alpha: 0.35 * a0, flat: true, seed: 3 });
    // yarn swirls
    const sw = [[-s * 0.5, -s * 0.05, s * 0.6, 2.6, 5.3], [-s * 0.25, s * 0.38, s * 0.52, 2.9, 4.2], [s * 0.38, -s * 0.5, s * 0.44, 3.3, 5.8]];
    for (let i = 0; i < sw.length; i++) {
      const [cx, cy, r, a1, a2] = sw[i];
      V.ink(V.arcPts(cx, cy, r, r * 0.8, a1, a2, 14), { w: 0.75, brush: 'inkDry', color: C.yarn, alpha: 0.75 * a0, seed: 10 + i, taper: [10, 10], wob: 0.5 });
    }
    // outline + antenna curl (antenna hidden under the hard hat)
    V.ink(bp, { w: 1.5, color: C.ink, alpha: 0.95 * a0, seed: 1, smooth: true, closed: true, taper: [10, 12] });
    if (!o.hat) {
      V.ink(V.arcPts(0, -s * 1.04, s * 0.17, s * 0.17, Math.PI * 0.7, Math.PI * 2.4, 12), { w: 1, color: C.ink, alpha: 0.9 * a0, seed: 21, taper: [6, 8] });
    }

    // hard hat (dome + brim) — workers and visiting Zzz
    if (o.hat) {
      V.push();
      V.translate(0, -s * 1.0);
      V.rotate(-0.05);
      const hw = s * 0.66;
      const dome = V.arcPts(0, 0, hw, hw * 0.66, Math.PI, Math.PI * 2, 16);
      V.fill(dome, { color: o.hat, alpha: a0, flat: true, seed: 24, smooth: true });
      V.ink(dome, { w: 1.1, color: C.ink, alpha: 0.9 * a0, seed: 25, smooth: true, closed: true, taper: [6, 6] });
      V.fill([[-hw * 1.22, -2], [hw * 1.22, -2], [hw * 1.18, s * 0.09], [-hw * 1.18, s * 0.09]], { color: o.hat, alpha: a0, flat: true, seed: 26 });
      V.ink([[-hw * 1.22, -2], [hw * 1.22, -2], [hw * 1.18, s * 0.09], [-hw * 1.18, s * 0.09]], { w: 1.1, color: C.ink, alpha: 0.9 * a0, seed: 27, closed: true, taper: [5, 5] });
      V.pop();
    }

    // face
    const ey = -s * 0.32, ex = s * 0.34;
    V.dot(-ex - s * 0.17, ey + s * 0.24, s * 0.13, C.cheek, { alpha: 0.8 * a0, seed: 31 });
    V.dot(ex + s * 0.17, ey + s * 0.24, s * 0.13, C.cheek, { alpha: 0.8 * a0, seed: 32 });

    const eyeR = s * (mood === 'wow' ? 0.17 : 0.13);
    if (mood === 'worried') {
      for (const side of [-1, 1]) {
        V.ink([[side * ex * 0.55, ey - s * 0.26], [side * (ex + s * 0.2), ey - s * 0.18]], { w: 1.2, color: C.eye, alpha: a0, seed: 44 + side, taper: [5, 6] });
      }
    }
    for (const side of [-1, 1]) {
      const px = side * ex, py = ey + (look.y || 0) * s * 0.04;
      if (mood === 'happy') {
        V.ink(V.arcPts(px, py + s * 0.06, eyeR, eyeR * 0.8, Math.PI * 1.15, Math.PI * 1.85, 10), { w: 1.3, color: C.eye, alpha: a0, seed: 40 - side, taper: [6, 8] });
      } else if (closed > 0.92) {
        V.ink(V.arcPts(px, py + s * 0.05, eyeR, eyeR * 0.7, Math.PI * 0.18, Math.PI * 0.82, 10), { w: 1.3, color: C.eye, alpha: a0, seed: 40 - side, taper: [6, 8] });
      } else if (mood === 'dizzy') {
        const sp = [];
        for (let k = 0; k < 26; k++) { const q = k / 26, an = q * Math.PI * 5; sp.push([px + Math.cos(an) * eyeR * q, py + Math.sin(an) * eyeR * q]); }
        V.ink(sp, { w: 0.9, color: C.eye, alpha: a0, seed: 45 - side, taper: [4, 4] });
      } else {
        const ry = eyeR * (1 - closed * 0.92);
        if (ry > 1.2) {
          const lx = px + (look.x || 0) * s * 0.05;
          V.fill(V.ellipsePts(lx, py, eyeR * 0.82, ry, 14), { color: C.eye, alpha: a0, flat: true, seed: 50 - side });
          V.dot(lx - eyeR * 0.25, py - ry * 0.35, Math.max(1.4, ry * 0.2), '#ffffff', { alpha: 0.85 * a0, seed: 52 - side });
        }
      }
    }

    // mouth
    const my = ey + s * 0.36;
    if (mood === 'sleep') V.fill(V.ellipsePts(0, my, s * 0.09, s * 0.07, 10), { color: C.eye, alpha: 0.85 * a0, flat: true, seed: 60 });
    else if (mood === 'wow') V.fill(V.ellipsePts(0, my + s * 0.02, s * 0.12, s * 0.11, 12), { color: C.eye, alpha: 0.9 * a0, flat: true, seed: 60 });
    else if (mood === 'happy') V.ink(V.arcPts(0, my - s * 0.08, s * 0.16, s * 0.13, Math.PI * 0.15, Math.PI * 0.85, 10), { w: 1.3, color: C.eye, alpha: a0, seed: 61, taper: [6, 8] });
    else if (mood === 'worried') V.ink([[-s * 0.12, my], [-s * 0.04, my + s * 0.02], [s * 0.04, my - s * 0.02], [s * 0.12, my + s * 0.01]], { w: 1.2, color: C.eye, alpha: a0, seed: 62, smooth: true, taper: [6, 6] });
    else V.ink([[-s * 0.1, my], [s * 0.1, my + s * 0.02]], { w: 1.2, color: C.eye, alpha: a0, seed: 63, smooth: true, taper: [8, 8] });

    // arms: a measured from straight-down, positive rotating outward; ext 0..1 length
    for (const [side, key] of [[-1, 'armL'], [1, 'armR']]) {
      let a = 0.22, ext = 0;
      const spec = o[key];
      if (spec === 'up') { a = 2.25; ext = 0.9; }
      else if (spec && typeof spec === 'object') { a = spec.a; ext = spec.ext; }
      const sx = side * s * 0.82, sy = s * 0.02;
      const len = s * (0.34 + 0.5 * ext);
      const hx = sx + Math.sin(a) * len * side, hy = sy + Math.cos(a) * len;
      const cx2 = sx + side * (Math.sin(a * 0.6) * len * 0.9 + len * 0.22), cy2 = sy + Math.cos(a * 0.6) * len * 0.9;
      V.ink([[sx, sy], [cx2, cy2], [hx, hy]], { w: 2.1 * (s / 95), color: C.ink, alpha: a0, seed: 70 + side, smooth: true, taper: [10, 5], step: 6 });
      V.fill(V.ellipsePts(hx, hy, s * 0.115, s * 0.115, 10), { color: C.body, alpha: a0, flat: true, seed: 72 - side });
      V.ink(V.ellipsePts(hx, hy, s * 0.115, s * 0.115, 10), { w: 1, color: C.ink, alpha: 0.9 * a0, seed: 74 - side, closed: true, taper: [4, 4] });
    }

    V.pop();

    if (o.zzz > 0.01) Z.zMotes(t, x + s * 0.9, y - s * 1.1, s * 0.6, o.zzz * a0, o.zColor);
  };

  /** a few rising 'z' glyphs (screen space). */
  Z.zMotes = function (t, x, y, span, amp, color) {
    for (let k = 0; k < 3; k++) {
      const q = V.fract(t * 0.28 + k * 0.37 + V.hash(k * 3.7) * 0.2);
      const size = (22 + k * 9) * (0.7 + 0.5 * q);
      V.text('z', x + (V.noise1(t * 0.5 + k * 9) - 0.5) * span * 0.6 + q * span * 0.3, y - q * span, size, {
        font: 'Caveat', weight: 'bold', color: color || '#cfe0ff', align: 'center',
        alpha: amp * Math.sin(Math.PI * Math.min(1, q * 1.12)) * 0.9,
        rot: (V.noise1(k * 5 + t * 0.3) - 0.5) * 0.5,
      });
    }
  };
})();
