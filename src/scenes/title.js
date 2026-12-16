/* title.js — 片头  (film t 0–16 s, design u 0–16 s, 1:1 with film time)
 * Night bedroom, lamp lit, NO moonlight yet: Zzz waddles in, hops onto the mattress,
 * scrolls his 📱 under the covers from 9 PM to 11 PM (the wall clock sweeps two hours:
 * five snickers, a gasp, doomscroll dread, spiral-eyed overload, drooping eyelids),
 * puts it away and closes his eyes… then realizes the lamp is still on — up again, clicks
 * it off (the room goes VERY dark, moonlight blooms a beat later), hops back in and only
 * then drifts off (u 0–10.04). Dream fragments rise and dissolve; the camera pushes in;
 * the TITLE CARD lands at 12.5 and breathes until 16. Deterministic.
 */
(function () {
  const E = V.E;
  const C = {
    bgTop: '#171233', bgMid: '#221a44', bgBot: '#191231',
    ink: '#171128',
    wall: '#2a2248',
    blanket: '#5a6aa8', blanketHi: '#7a8ac8',
    pillow: '#f2ecdc',
    wood: '#4a3a5c',
    moon: '#e8e4f4',
    frag: ['#4a9ad8', '#e060a8', '#ffd98a'],
    title: '#f6f1e2', titleSub: '#ffd98a',
  };
  const CN = 'LXGW WenKai,KaiTi';

  const glow = (key, col) => V.gfx('t_glow_' + key, 240, 240, (ctx) => {
    const g = ctx.createRadialGradient(120, 120, 6, 120, 120, 120);
    g.addColorStop(0, col.replace('A', '0.85'));
    g.addColorStop(0.45, col.replace('A', '0.3'));
    g.addColorStop(1, col.replace('A', '0'));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 240, 240);
  });

  // 📱 baked once as an image so the phone reads as the real thing
  const phIcon = V.gfx('phone_icon', 140, 140, (ctx) => {
    ctx.font = '108px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📱', 70, 74);
  });

  // camera: slow push-in toward Zzz, settling as the title lands
  SC = (V.scenes.title = {});
  SC.cam = function (t, u) {
    const pz = E.io2(V.prog(u, 0, 10.8));
    const z = 1.0 + 0.18 * pz;
    const x = V.lerp(960, 990, pz);
    const y = V.lerp(540, 630, pz);
    return { x, y, z };
  };

  SC.draw = function (t, uRaw, meta) {
    const u = uRaw * (16 / Math.max(1, meta.t1 - meta.t0)); // design time (16 s, 1:1 with film)

    // ---- night bg
    V.bg(C.bgTop);
    V.gradient([[0, C.bgTop], [0.5, C.bgMid], [1, C.bgBot]], 90);
    V.with2d((ctx) => {
      for (let i = 0; i < 46; i++) {
        const h1 = V.hash(i * 7.1), h2 = V.hash(i * 3.7 + 13);
        ctx.globalAlpha = (0.2 + 0.5 * Math.abs(Math.sin(u * 1.4 + i))) * 0.8;
        ctx.fillStyle = '#cfd8ff';
        ctx.fillRect(h1 * 1920, h2 * 640, 2.2, 2.2);
      }
      ctx.globalAlpha = 1;
    });

    // ---- lights on while he's up; the click at u 8.87 plunges the room into darkness,
    // and only then does the moonlight bloom (drawn after the dim pass, further below)
    const dim = E.io2(V.prog(u, 8.87, 0.2));
    const ml = E.io2(V.prog(u, 8.91, 0.7)); // moonlight only once the room is dark

    // ---- wall clock, upper-left: sweeps 9 PM → 11 PM across the 5 s phone binge;
    // fades into the dark once the lights are out
    const ckP = E.io2(V.prog(u, 2.48, 4.95));
    const ckA = 1 - dim * 0.62;
    V.push();
    V.translate(520, 250);
    V.dot(0, 0, 72, '#4a3a5c', { alpha: ckA, seed: 150 });
    V.dot(0, 0, 61, '#f2ecdc', { alpha: ckA, seed: 151 });
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      V.dot(Math.cos(a) * 50, Math.sin(a) * 50, k % 3 === 0 ? 3.2 : 1.8, '#8a7aa8', { alpha: 0.9 * ckA, seed: 152 + k });
    }
    const ha = Math.PI + (Math.PI / 3) * ckP;        // hour hand: 9 → 11
    const ma = -Math.PI / 2 + Math.PI * 4 * ckP;     // minute hand: two full spins
    V.ink([[0, 0], [Math.cos(ha) * 32, Math.sin(ha) * 32]], { w: 3.4, color: C.ink, alpha: 0.95 * ckA, seed: 165, taper: [7, 3] });
    V.ink([[0, 0], [Math.cos(ma) * 46, Math.sin(ma) * 46]], { w: 2.4, color: C.ink, alpha: 0.95 * ckA, seed: 166, taper: [6, 3] });
    V.dot(0, 0, 4, C.ink, { alpha: ckA, seed: 167 });
    V.pop();

    // ---- window (right) with moon — dim while the lamp is on, glowing after
    V.push();
    V.translate(1520, 260);
    V.fill([[-120, -150], [120, -150], [120, 150], [-120, 150]], { color: '#221a44', alpha: 1, flat: true, seed: 180 });
    V.ink([[-120, -150], [120, -150], [120, 150], [-120, 150]], { w: 4, color: C.wall, alpha: 0.95, seed: 181 });
    V.ink([[0, -150], [0, 150]], { w: 4, color: C.wall, alpha: 0.95, seed: 182 });
    const mg = glow('moon', 'rgba(232,228,244,A)');
    V.blit(mg, -120, -140, 240, 240, { alpha: 0.12 + 0.38 * ml, blend: 'screen' });
    V.dot(-34, -34, 42, C.moon, { alpha: 0.95 * (0.45 + 0.55 * ml), seed: 183 });
    V.dot(-18, -46, 36, '#221a44', { alpha: 0.45 + 0.55 * ml, seed: 184 });
    V.pop();

    // ---- bed (front panel, pillow, nightstand)
    V.fill([[640, 700], [1300, 700], [1300, 812], [640, 812]], { color: C.wood, alpha: 1, flat: true, seed: 190 });
    V.ink([[640, 700], [1300, 700], [1300, 812], [640, 812]], { w: 2.4, color: C.ink, alpha: 0.95, seed: 191 });
    V.fill([[660, 640], [820, 640], [820, 706], [660, 706]], { color: C.pillow, alpha: 1, flat: true, seed: 192 });
    V.ink([[660, 640], [820, 640], [820, 706], [660, 706]], { w: 1.8, color: C.ink, alpha: 0.9, seed: 193 });
    V.fill([[1360, 706], [1470, 706], [1470, 812], [1360, 812]], { color: C.wood, alpha: 1, flat: true, seed: 194 });
    V.ink([[1360, 706], [1470, 706], [1470, 812], [1360, 812]], { w: 2, color: C.ink, alpha: 0.95, seed: 195 });

    // ---- bedside lamp on the nightstand; a click at u 8.87 kills it (spark + snap dark)
    const lampOn = 1 - E.io2(V.prog(u, 8.87, 0.12));
    V.blit(glow('lampAmb', 'rgba(255,180,90,A)'), 855, 90, 1120, 1120, { alpha: 0.2 * lampOn, blend: 'screen' });
    V.push();
    V.translate(1432, 704);
    V.blit(glow('lamp', 'rgba(255,190,90,A)'), -70, -101, 140, 140, { alpha: 0.5 * lampOn, blend: 'screen' });
    V.fill([[-8, -2], [8, -2], [8, -14], [-8, -14]], { color: '#5a4a72', alpha: 1, flat: true, seed: 196 });
    V.fill([[-3, -14], [3, -14], [3, -46], [-3, -46]], { color: '#5a4a72', alpha: 1, flat: true, seed: 197 });
    V.fill([[-24, -14], [24, -14], [13, -50], [-13, -50]], { color: lampOn > 0.5 ? '#e2a95c' : '#332b4e', alpha: 1, flat: true, seed: 198 });
    V.ink([[-24, -14], [24, -14], [13, -50], [-13, -50]], { w: 1.6, color: C.ink, alpha: 0.9, closed: true, seed: 199 });
    V.pop();
    // the alarm clock — set to 7:00 from the very start (pays off when it BRRINGs)
    V.push();
    V.translate(1364, 676);
    for (const bx of [-23, 23]) {
      V.fill(V.ellipsePts(bx, -34, 12, 9.5, 10), { color: '#e06050', alpha: 1, flat: true, seed: 320 + bx });
      V.ink(V.ellipsePts(bx, -34, 12, 9.5, 10), { w: 1, color: C.ink, alpha: 0.9, seed: 322 + bx, closed: true, taper: [3, 3] });
    }
    V.fill(V.ellipsePts(0, 0, 34, 34, 16), { color: '#fdf3dc', alpha: 1, flat: true, seed: 324 });
    V.ink(V.ellipsePts(0, 0, 34, 34, 16), { w: 1.8, color: C.ink, alpha: 0.95, seed: 325, closed: true, taper: [5, 5] });
    V.ink([[0, 0], [0, -20]], { w: 2.2, color: C.ink, alpha: 0.95, seed: 326, taper: [3, 3] });
    V.ink([[0, 0], [-11, 10]], { w: 2.2, color: C.ink, alpha: 0.95, seed: 327, taper: [3, 3] });
    V.dot(0, 0, 3.6, '#e06050', { alpha: 0.95, seed: 328 });
    V.pop();
    if (u > 8.87 && u < 9.18) {
      const sp = Math.sin(V.prog(u, 8.87, 0.33) * Math.PI);
      V.push();
      V.translate(1415, 650);
      for (let k = 0; k < 4; k++) {
        V.push();
        V.rotate(k * Math.PI / 2 + 0.4);
        V.ink([[16 + 10 * (1 - sp), 0], [28 + 16 * (1 - sp), 0]], { w: 2.2, color: '#ffd98a', alpha: 0.85 * sp, seed: 210 + k, taper: [3, 5] });
        V.pop();
      }
      V.pop();
    }

    // ---- opening action: waddle in (0–1.22), hop on (1.22–1.76), settle (1.76–2.21),
    // scroll the phone 9 PM → 11 PM (2.21–7.47, a 5 s binge: 5× grin, gasp, dread, spiral
    // eyes, droop), put it away and close his eyes (7.47–7.74)… "the lamp is still on!" —
    // snap awake (7.74), hop out (8.01–8.55), click it off (8.55–8.96), hop back in under
    // the new moonlight (9.0–9.54) and finally fall asleep (9.54–10.04)
    const br = V.Z.breath(t, 4.4);
    const zp = { x: 980, y: 700 + br.y * 5, s: 92, sq: [1.06, 0.92], rot: -0.04, mood: 'sleep', lid: 1, look: { x: 0, y: 0 } };
    let PH = null; // phone, drawn above the blanket while he scrolls
    const front = u >= 8.28 && u < 9.27; // swap draw order mid-air so he never crosses the blanket
    if (u < 1.22) {
      const walk = E.io2(u / 1.22);
      zp.x = V.lerp(1560, 1330, walk);
      zp.y = 720 - Math.abs(Math.sin(u * 5.85)) * 12;
      zp.rot = Math.sin(u * 5.85) * 0.05;
      zp.mood = 'calm'; zp.lid = 0; zp.sq = [1, 1]; zp.look = { x: -0.5, y: -0.1 };
      const sw = Math.sin(u * 5.85);
      zp.armL = { a: 0.7 + sw * 0.35, ext: 0.5 };
      zp.armR = { a: 0.7 - sw * 0.35, ext: 0.5 };
    } else if (u < 1.76) {
      const hop = V.prog(u, 1.22, 0.54);
      zp.x = V.lerp(1330, 1060, E.io2(hop));
      zp.y = V.lerp(720, 660, hop) - Math.sin(hop * Math.PI) * 140;
      zp.rot = 0.08;
      zp.mood = 'wow'; zp.lid = 0.05; zp.sq = [1.04, 0.96]; zp.look = { x: -0.3, y: 0.2 };
      zp.armL = { a: 2.1, ext: 0.85 }; zp.armR = { a: 2.1, ext: 0.85 };
    } else if (u < 2.21) {
      const settle = E.io3(V.prog(u, 1.76, 0.45));
      const q = Math.sin(V.prog(u, 1.76, 0.23) * Math.PI); // land squash
      zp.x = V.lerp(1060, 980, settle);
      zp.y = V.lerp(660, 700, settle) + br.y * 5 * settle;
      zp.sq = [V.lerp(1.04 + q * 0.13, 1.06, settle), V.lerp(0.96 - q * 0.13, 0.92, settle)];
      zp.rot = V.lerp(0.08, -0.04, settle);
      zp.lid = 0;
      zp.mood = 'calm';
      zp.look = { x: 0, y: 0 };
      zp.armL = { a: V.lerp(2.1, 0.3, settle), ext: V.lerp(0.85, 0.05, settle) };
      zp.armR = { a: V.lerp(2.1, 0.3, settle), ext: V.lerp(0.85, 0.05, settle) };
    } else if (u < 7.47) {
      // two full hours of scrolling (5 s on screen): five snickers, a gasp, doomscroll
      // dread, spiral-eyed overload… then the eyelids finally win (clock sweeps 9 → 11)
      const out = E.io3(V.prog(u, 2.21, 0.27));
      const away = E.io2(V.prog(u, 7.2, 0.27));
      zp.x = 980;
      zp.y = V.lerp(700, 686, out) + br.y * 5;
      zp.lid = 0;
      zp.mood = 'calm';
      if (u > 3.15 && u < 3.51) zp.mood = 'happy';
      else if (u >= 3.51 && u < 3.87) zp.mood = 'open';
      else if (u >= 3.87 && u < 4.23) zp.mood = 'wow';
      else if (u >= 4.23 && u < 4.59) zp.mood = 'happy';
      else if (u >= 4.59 && u < 4.95) zp.mood = 'worried';
      else if (u >= 4.95 && u < 5.31) zp.mood = 'happy';
      else if (u >= 5.31 && u < 5.76) zp.mood = 'dizzy';
      else if (u >= 5.76 && u < 6.12) zp.mood = 'happy';
      else if (u >= 6.12 && u < 6.39) zp.mood = 'wow';
      else if (u >= 6.39 && u < 6.75) zp.mood = 'happy';
      if (u >= 6.75) zp.lid = V.lerp(0, 0.5, E.io2(V.prog(u, 6.75, 0.36))); // sleepy scroll
      zp.look = { x: 0.5, y: -0.35 };
      const jig = zp.mood === 'happy' ? Math.sin(u * 12.6) : 0; // giggling wiggle
      zp.y -= Math.abs(jig) * 4;
      zp.sq = [1.06 + jig * 0.018, 0.92 - jig * 0.02];
      zp.rot = zp.mood === 'dizzy' ? Math.sin(u * 9) * 0.05 : V.lerp(-0.04, -0.07, out);
      zp.armL = null;
      zp.armR = { a: V.lerp(0.5, 2.62, out), ext: V.lerp(0.4, 0.75, out) + 0.04 * Math.sin(u * 6.6) };
      PH = {
        a: out * (1 - away),
        x: zp.x + 108 * out,
        y: zp.y - 58 * out - Math.sin(u * 4.5) * 4 * out + away * 46,
        r: 0.06 + Math.sin(u * 2.7) * 0.06,
      };
    } else if (u < 7.74) {
      // lies back, eyes closing — about to drift off…
      const lie = E.io3(V.prog(u, 7.47, 0.27));
      zp.x = 980;
      zp.y = V.lerp(686, 700, lie) + br.y * 5;
      zp.sq = [1.06, 0.92];
      zp.rot = V.lerp(-0.07, -0.04, lie);
      zp.lid = V.lerp(0.5, 1, lie);
      zp.mood = zp.lid > 0.85 ? 'sleep' : 'calm';
      zp.look = { x: 0, y: 0 };
      zp.armL = null;
      zp.armR = { a: V.lerp(2.62, 0.5, lie), ext: V.lerp(0.75, 0.3, lie) };
    } else if (u < 8.01) {
      // "…the lamp is still on!" — snaps awake and sits up
      const sit = E.io3(V.prog(u, 7.74, 0.27));
      zp.x = 980;
      zp.y = V.lerp(700, 672, sit) + br.y * 5;
      zp.sq = [1.06, 0.92];
      zp.rot = V.lerp(-0.04, 0.02, sit);
      zp.lid = 1 - E.io2(V.prog(u, 7.74, 0.18));
      zp.mood = u > 7.81 ? 'wow' : 'sleep';
      zp.look = { x: -0.2, y: -0.4 };
    } else if (u < 8.55) {
      // hops out of bed and crosses to the nightstand
      const p = V.prog(u, 8.01, 0.54);
      zp.x = V.lerp(980, 1330, E.io2(p));
      zp.y = V.lerp(672, 720, p) - Math.sin(p * Math.PI) * 100;
      zp.rot = Math.sin(u * 7.2) * 0.04;
      zp.mood = 'calm'; zp.lid = 0; zp.sq = [1, 1];
      zp.look = { x: 0.5, y: -0.1 };
      const sw = Math.sin(u * 7.2);
      zp.armL = { a: 0.7 + sw * 0.3, ext: 0.45 };
      zp.armR = { a: 0.7 - sw * 0.3, ext: 0.45 };
    } else if (u < 8.96) {
      // reaches up and clicks the lamp off — standing clear so the lamp stays visible
      const reach = E.io2(V.prog(u, 8.55, 0.27));
      zp.x = V.lerp(1330, 1290, reach);
      zp.y = 720;
      zp.rot = 0.06 * reach;
      zp.mood = 'calm'; zp.lid = 0; zp.sq = [1, 1];
      zp.look = { x: V.lerp(0.5, 0.4, reach), y: V.lerp(-0.1, -0.5, reach) };
      zp.armL = { a: 0.7 - Math.sin(u * 7.2) * 0.3, ext: 0.45 };
      zp.armR = { a: V.lerp(0.7, 2.3, reach), ext: V.lerp(0.45, 0.9, reach) };
    } else if (u < 9.54) {
      // hop back onto the bed — into the fresh moonlight
      const p = V.prog(u, 9.0, 0.54);
      zp.x = V.lerp(1290, 1060, E.io2(p));
      zp.y = V.lerp(720, 660, p) - Math.sin(p * Math.PI) * 130;
      zp.rot = V.lerp(0.06, -0.06, p);
      zp.mood = 'wow'; zp.lid = 0.05; zp.sq = [1.04, 0.96];
      zp.look = { x: -0.3, y: 0.2 };
      zp.armL = { a: 2.1, ext: 0.85 }; zp.armR = { a: 2.1, ext: 0.85 };
    } else {
      const settle = E.io3(V.prog(u, 9.54, 0.5));
      const q = Math.sin(V.prog(u, 9.54, 0.23) * Math.PI); // land squash
      zp.x = V.lerp(1060, 980, settle);
      zp.y = V.lerp(660, 700, settle) + br.y * 5 * settle;
      zp.sq = [V.lerp(1.04 + q * 0.13, 1.06, settle), V.lerp(0.96 - q * 0.13, 0.92, settle)];
      zp.rot = V.lerp(-0.06, -0.04, settle);
      zp.lid = E.io2(V.prog(u, 9.68, 0.32));
      zp.mood = u > 9.86 ? 'sleep' : 'calm';
      zp.look = { x: 0, y: 0 };
      zp.armL = { a: V.lerp(2.1, 0.3, settle), ext: V.lerp(0.85, 0.05, settle) };
      zp.armR = { a: V.lerp(2.1, 0.3, settle), ext: V.lerp(0.85, 0.05, settle) };
    }
    const drawZ = () => V.Z.draw(t, { x: zp.x, y: zp.y, s: zp.s, sq: zp.sq, rot: zp.rot, mood: zp.mood, lid: zp.lid, look: zp.look, seed: 9 });
    const drawBlanket = () => {
      V.fill([[900, 716], [1290, 706], [1300, 812], [890, 812]], { color: C.blanket, alpha: 1, flat: true, seed: 230, smooth: true });
      V.ink([[900, 716], [1290, 706], [1300, 812], [890, 812]], { w: 1.8, color: '#3a4a7a', alpha: 0.9, seed: 231, smooth: true, closed: true, taper: [6, 6] });
      V.fill([[900, 716], [1290, 706], [1290, 738], [900, 744]], { color: C.blanketHi, alpha: 0.75, flat: true, seed: 232, smooth: true });
    };
    if (front) { drawBlanket(); drawZ(); } else { drawZ(); drawBlanket(); }

    // ---- the 📱 held in his raised hand: cool screen light, gentle scroll flicker
    if (PH && PH.a > 0.01) {
      const flick = 0.55 + 0.45 * Math.abs(Math.sin(u * 6.6));
      V.blit(glow('phFace', 'rgba(150,190,255,A)'), zp.x + 30, zp.y - 75, 170, 170, { alpha: 0.32 * PH.a * flick, blend: 'screen' });
      V.blit(glow('phScr', 'rgba(150,190,255,A)'), PH.x, PH.y, 190, 190, { alpha: 0.5 * PH.a * flick, blend: 'screen', rot: PH.r, ox: 95, oy: 95 });
      V.blit(phIcon, PH.x, PH.y, 140, 140, { alpha: PH.a, rot: PH.r, ox: 70, oy: 70 });
    }

    // ---- lights OUT: the room plunges into near-black…
    if (dim > 0.01) {
      V.with2d((ctx) => {
        ctx.globalAlpha = 0.42 * dim;
        ctx.fillStyle = '#05030f';
        ctx.fillRect(0, 0, 1920, 1080);
        ctx.globalAlpha = 1;
      });
    }
    // ---- …and only then the moonlight blooms, cutting through the dark
    if (ml > 0.01) {
      V.with2d((ctx) => {
        const g = ctx.createLinearGradient(1450, 100, 900, 900);
        g.addColorStop(0, 'rgba(232,228,244,0.2)');
        g.addColorStop(1, 'rgba(232,228,244,0)');
        ctx.globalAlpha = ml;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(1450, 130); ctx.lineTo(1620, 130);
        ctx.lineTo(1060, 1000); ctx.lineTo(820, 1000);
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
      }, { blend: 'screen' });
      V.push();
      V.translate(1520, 260);
      V.blit(mg, -120, -140, 240, 240, { alpha: 0.42 * ml, blend: 'screen' });
      V.dot(-34, -34, 42, C.moon, { alpha: 0.9 * ml, seed: 183 });
      V.dot(-18, -46, 36, '#221a44', { alpha: 0.9 * ml, seed: 184 });
      V.pop();
    }
    if (u > 10.22) V.Z.zMotes(t, 1078, 600, 56, 0.9 * Math.min(1, (u - 10.22) / 0.72), '#cfd8ff');

    // ---- the private show: ghost fragments rise once finally asleep (10.44-11.0), then dissolve (11.0-12.3)
    if (u > 10.44 && u < 12.3) {
      const dissolve = 1 - E.io2(V.prog(u, 11.0, 1.2)); // "Most fade by morning."
      const ramp = Math.min(1, (u - 10.44) / 0.54);
      const icons = ['jelly', 'tent', 'book'];
      for (let k = 0; k < 3; k++) {
        const q = V.fract(u * 0.5 + k * 0.33);
        const fx = 960 + (k - 1) * 92 + Math.sin(u * 1.3 + k * 2) * 22;
        const fy = 560 - q * 300;
        const fa = Math.sin(Math.min(1, q * 1.15) * Math.PI) * 0.5 * dissolve * ramp;
        if (fa <= 0.02) continue;
        const g = glow('frag' + k, 'rgba(255,217,138,A)');
        V.blit(g, fx - 44, fy - 44, 88, 88, { alpha: fa * 0.5, blend: 'screen' });
        V.push();
        V.translate(fx, fy);
        V.rotate(Math.sin(u + k * 2) * 0.15);
        if (icons[k] === 'jelly') {
          V.fill(V.ellipsePts(0, 0, 22, 16, 12), { color: C.frag[0], alpha: fa, flat: true, seed: 260 + k, smooth: true });
        } else if (icons[k] === 'tent') {
          V.fill([[-20, 14], [0, -16], [20, 14]], { color: C.frag[1], alpha: fa, flat: true, seed: 261 + k });
        } else {
          V.fill([[-12, -16], [12, -16], [12, 16], [-12, 16]], { color: C.frag[2], alpha: fa, flat: true, seed: 262 + k });
        }
        V.pop();
      }
      // dissolve specks while fading
      if (dissolve < 0.9) {
        V.with2d((ctx) => {
          ctx.fillStyle = 'rgba(207,216,255,0.7)';
          for (let q = 0; q < 8; q++) {
            const x = 860 + V.hash(q * 3.3 + Math.floor(u * 5)) * 220;
            const y = 320 + V.fract(u * 0.8 + q * 0.25) * 180;
            ctx.globalAlpha = 0.5 * (1 - dissolve);
            ctx.fillRect(x, y, 2.4, 2.4);
          }
          ctx.globalAlpha = 1;
        });
      }
    }

    // ---- TITLE CARD (12.5+), breathes until 16
    const tp = V.prog(u, 12.5, 0.81);
    if (tp > 0) {
      const pop = E.outBack(tp, 1.7), a = Math.min(1, tp * 2.5);
      const float = Math.sin(u * 1.44) * 6;
      V.push();
      V.translate(960, 400 + float);
      V.scale(Math.max(0.01, 0.7 + 0.3 * pop));
      const g = glow('title', 'rgba(232,228,244,A)');
      V.blit(g, -260, -160, 520, 320, { alpha: 0.5 * a, blend: 'screen' });
      V.text('Zzz', 0, 0, 210, { font: 'Caveat', weight: 'bold', color: C.title, align: 'center', baseline: 'middle', alpha: a, shadow: { c: 'rgba(20,14,50,0.6)', x: 4, y: 8, b: 18 } });
      V.text('A Sleepy Adventure', 0, 118, 74, { font: 'Caveat', weight: 'bold', color: C.titleSub, align: 'center', baseline: 'middle', alpha: a });
      V.text('梦境漫游指南', 0, 186, 40, { font: CN, weight: 'bold', color: '#cfd8ff', align: 'center', baseline: 'middle', alpha: 0.9 * a, track: 0.14 });
      // vermilion seal stamped beside the Chinese title (pops in just after the card)
      const sq = E.outBack(V.clamp((tp - 0.4) / 0.5), 1.9);
      if (sq > 0.01) {
        V.push();
        V.translate(172, 186 + float * 0.3);
        V.scale(Math.max(0.01, sq), Math.max(0.01, sq));
        V.rotate(-0.04);
        V.fill([[-25, -25], [25, -25], [25, 25], [-25, 25]], { color: '#b33427', alpha: 0.92 * a, flat: true, seed: 300 });
        V.text('梦', 0, 9, 36, { font: CN, weight: 'bold', color: '#f6e8dc', align: 'center', alpha: 0.95 * a });
        V.pop();
      }
      V.pop();
      // genre caption under the bed — what this work is
      V.text('原创科普动画短片', 960, 884, 24, { font: CN, weight: 'bold', color: '#9aa8d8', align: 'center', alpha: 0.85 * a, track: 0.24 });
    }

    V.vignette({ amt: 0.42, color: '10,6,26' });
    V.grain({ amt: 0.13, mode: 'multiply' });
  };
})();
