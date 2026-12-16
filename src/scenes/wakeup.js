/* wakeup.js — 醒来+片尾  (film t 131–182 s, design u 0–51 s, 1:1)
 * BEDROOM (0–12.8, same room as the title: purple wood, lamp + alarm clock set to 7:00 on
 * the nightstand, window on the RIGHT wall, wall clock at 7:00):
 *   0–2.4    the alarm RINGS (shake + arcs); Zzz jolts up ("!").
 *   2.8–4.3  VO 再睡五分钟 — the snooze slap silences it IN PLACE (it never falls);
 *            Zzz burrows under the blanket.
 *   5.4–6.5  the alarm rings AGAIN (wobble + arcs); second jolt.
 *   6.6–8.4  sits up, coming round.
 *   8.6–11.6 VO 梦会很快消逝，记得抓住它 — pillow easter eggs fade one by one (jelly →
 *            ticket → tooth: dreams fade fast); the GOLD BOOK from dream4 glows at 9.0 and
 *            STAYS — memory consolidation. Caught at 11.0. Taken along.
 *   11.5–12.0 phone check (screen lights his face; "!" at 11.9 — sees the time);
 *   12.0–12.4 arms-up stretch; 12.4–12.8 scoots off the bed edge → white-flash cut.
 * EXTERIOR (12.8–24, 全景 — depth composition): white-flash cut into a wide campus shot —
 *   a road running to a vanishing point lined with ginkgo trees ON BOTH VERGES (big→small),
 *   his dorm LEFT (6 floors of small balconies, laundry hanging with real drop, HIS dot:
 *   brushing 13.5–15.5, then leaning on the rail gazing), a refined teaching block +
 *   clock tower (7:00, matching the bedside clocks) centre, dorm 2 right, riders on shared
 *   bikes/e-bikes rolling toward the far end, fallen leaves on the road. The sun rises LOW
 *   on the LEFT horizon, freshly lifted off the line (not yet high). Birds + falling leaves.
 * 24.0–27:  fade to black; white credits roll bottom-to-top (AI shares the work).
 * 27.0–51:  幕后画廊 — production stills (8 real frames from frames7, preloaded in init)
 *           + two process cards (storyboard doodles, sound design), polaroids rising
 *           bottom-to-top like the credits; closing fade at 49.6.
 * NOTE: every V.ink/V.fill alpha must be > 0 (p5.brush treats alpha 0 as FULL opacity).
 */
(function () {
  const E = V.E;
  const C = {
    dawnTop: '#3a3464', dawnMid: '#8a6a78', dawnBot: '#e8b98a',
    ink: '#2a2038',
    wall: '#4a3c68',
    wood: '#4a3a5c', woodHi: '#5a4488',
    blanket: '#5a6aa8', blanketHi: '#7a8ac8',
    pillow: '#f2ecdc',
    clock: '#fdf3dc', clockBell: '#e06050',
    jelly: '#4a9ad8',
    ticket: '#e060a8',
    tooth: '#fff8e8', gold: '#f0c04a', goldEdge: '#a5813a',
    sun: '#ffcf9a',
    gink: ['#e8b84a', '#f0c860', '#d8a838', '#f4d474'],
    dorm: '#4a3c5c',
  };
  const CN = 'LXGW WenKai,KaiTi';

  const glow = (key, col) => V.gfx('w_glow_' + key, 240, 240, (ctx) => {
    const g = ctx.createRadialGradient(120, 120, 6, 120, 120, 120);
    g.addColorStop(0, col.replace('A', '0.85'));
    g.addColorStop(0.45, col.replace('A', '0.3'));
    g.addColorStop(1, col.replace('A', '0'));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 240, 240);
  });

  SC = (V.scenes.wakeup = {});
  SC.noHud = true; // no sleep-stage pill in the finale — clean frame

  // 幕后画廊: real production stills (copied from frames7), preloaded before __ready
  const GAL = [
    { src: 'gallery/g1_bednight.png', cap: '片头 · 深夜卧室', sub: 'title · film 0–16s' },
    { src: 'gallery/g2_radio.png', cap: '入睡过渡 · 收音机', sub: 'N1 · film 16–32s' },
    { src: 'gallery/g3_jelly.png', cap: '梦一 · 果冻湖', sub: 'NREM 浅睡 · film 32–48s' },
    { src: 'gallery/g4_factory.png', cap: '梦二 · 深海修复厂', sub: 'NREM 深睡 · film 48–72s' },
    { src: 'gallery/g5_circus.png', cap: '梦三 · 倒立马戏团', sub: 'REM 噩梦 · film 72–98s' },
    { src: 'gallery/g6_library.png', cap: '梦四 · 记忆图书馆', sub: 'REM 巩固 · film 98–112s' },
    { src: 'gallery/g7_coaster.png', cap: '梦五 · 循环过山车', sub: '睡眠周期 · film 112–131s' },
    { src: 'gallery/g8_campus.png', cap: '清晨 · 校园全景', sub: 'wakeup · film 131–158s' },
  ];
  const GIMG = {};
  SC.init = async () => {
    await Promise.all(GAL.map((g) => new Promise((res) => {
      const im = new Image();
      im.onload = im.onerror = () => { GIMG[g.src] = im; res(); };
      im.src = g.src;
    })));
  };
  SC.cam = function (t, u) {
    const pull = u >= 12.8 ? 1 : E.io2(V.prog(u, 3.4, 6.0)); // exterior: settled wide shot
    return { x: V.lerp(1150, 960, pull), y: V.lerp(650, 540, pull), z: 1.25 - 0.25 * pull };
  };

  SC.draw = function (t, uRaw, meta) {
    const u = uRaw * (51 / Math.max(1, meta.t1 - meta.t0)); // design 51 s — 1:1 with film
    const inExterior = u >= 12.8;
    const morning = E.io2(V.prog(u, 3.5, 7.5));             // dawn → morning light ramp

    // ---- warming dawn background (bedroom); the exterior paints its own sky over it
    V.bg('#3a3464');
    V.gradient([[0, C.dawnTop], [0.5, C.dawnMid], [1, C.dawnBot]], 90, [0, -120, V.W + 900, 1320]);
    if (morning > 0.01 && !inExterior) {
      V.with2d((ctx) => {
        const g = ctx.createLinearGradient(0, 0, 0, 1080);
        g.addColorStop(0, `rgba(255,207,154,${0.5 * morning})`);
        g.addColorStop(1, `rgba(255,150,110,${0.22 * morning})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, -120, V.W + 900, V.H + 240);
      });
    }

    if (!inExterior) {
      // ================================================== BEDROOM (0–12.8)
      V.push();
      const shake = u < 2.6 ? Math.sin(u * 42) * 4 : 0; // the room rattles with the alarm
      V.translate(shake, 0);

      // wall clock, back for the morning bookend: 7:00 — one night has passed
      const ckA = 0.35 + 0.65 * morning;
      if (ckA > 0.02) {
        V.push();
        V.translate(520, 250);
        V.dot(0, 0, 72, '#4a3a5c', { alpha: ckA, seed: 150 });
        V.dot(0, 0, 61, '#f2ecdc', { alpha: ckA, seed: 151 });
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6;
          V.dot(Math.cos(a) * 50, Math.sin(a) * 50, k % 3 === 0 ? 3.2 : 1.8, '#8a7aa8', { alpha: 0.9 * ckA, seed: 152 + k });
        }
        const ha = -Math.PI / 2 + 7 * Math.PI / 6;
        const ma = -Math.PI / 2;
        V.ink([[0, 0], [Math.cos(ha) * 32, Math.sin(ha) * 32]], { w: 3.4, color: C.ink, alpha: 0.95 * ckA, seed: 165, taper: [7, 3] });
        V.ink([[0, 0], [Math.cos(ma) * 46, Math.sin(ma) * 46]], { w: 2.4, color: C.ink, alpha: 0.95 * ckA, seed: 166, taper: [6, 3] });
        V.dot(0, 0, 4, C.ink, { alpha: ckA, seed: 167 });
        V.pop();
      }

      // window (RIGHT wall — where the moon hung) with the rising sun
      V.push();
      V.translate(1520, 260);
      V.fill([[-120, -150], [120, -150], [120, 150], [-120, 150]], { color: '#f2ecdc', alpha: 0.16 + 0.5 * morning, flat: true, seed: 180 });
      V.ink([[-120, -150], [120, -150], [120, 150], [-120, 150]], { w: 4, color: C.wall, alpha: 0.95, seed: 181 });
      V.ink([[0, -150], [0, 150]], { w: 4, color: C.wall, alpha: 0.95, seed: 182 });
      V.dot(-30, 110 - morning * 160, 34, C.sun, { alpha: 0.85, seed: 183 });
      V.pop();
      if (morning > 0.15) {
        V.with2d((ctx) => {
          for (const [x0, w] of [[1440, 150], [1290, 100]]) {
            const g = ctx.createLinearGradient(x0, 0, x0 - w - 340, 1080);
            g.addColorStop(0, `rgba(255,214,150,${0.34 * morning})`);
            g.addColorStop(1, 'rgba(255,214,150,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(x0, 0); ctx.lineTo(x0 + w, 0);
            ctx.lineTo(x0 + w - 420, 1080); ctx.lineTo(x0 - 240, 1080);
            ctx.closePath(); ctx.fill();
          }
        }, { blend: 'screen' });
      }

      // bed (title coords)
      V.fill([[640, 700], [1300, 700], [1300, 812], [640, 812]], { color: C.wood, alpha: 1, flat: true, seed: 190 });
      V.ink([[640, 700], [1300, 700], [1300, 812], [640, 812]], { w: 2.4, color: C.ink, alpha: 0.95, seed: 191 });
      V.fill([[660, 640], [820, 640], [820, 706], [660, 706]], { color: C.pillow, alpha: 1, flat: true, seed: 192 });
      V.ink([[660, 640], [820, 640], [820, 706], [660, 706]], { w: 1.8, color: C.ink, alpha: 0.9, seed: 193 });

      // ---- Zzz pose state machine (bedroom)
      let zp = { x: 980, y: 700, s: 92, rot: 0, sq: [1.08, 0.9], mood: 'sleep', lid: 1, look: { x: 0, y: 0 } };
      const ed = E.io2(V.prog(u, 12.4, 0.38)); // scoot-to-edge + hop off, right before the cut
      {
        const jolt1 = Math.sin(V.prog(u, 1.0, 0.65) * Math.PI);
        const jolt2 = Math.sin(V.prog(u, 5.75, 0.7) * Math.PI);
        const sit = E.io2(V.prog(u, 6.6, 1.2));
        if (u < 1.0) {
          zp.mood = 'sleep'; zp.lid = 1;
        } else if (jolt1 > 0 && jolt1 < 1 && u < 2.0) {
          zp.sq = [1.08 + jolt1 * 0.1, 0.9 - jolt1 * 0.12];
          zp.y -= jolt1 * 60;
          zp.mood = 'wow'; zp.lid = 0;
          zp.rot = Math.sin(u * 12) * 0.06;
        } else if (u >= 2.8 && u < 3.6) { // the snooze slap — the clock quivers and quiets
          zp.arms = { a: 0.9, ext: 1.0 };
          zp.mood = 'calm'; zp.lid = 0.85;
        } else if (u >= 3.6 && u < 5.4) { // burrowed under the blanket
          zp.mood = 'sleep'; zp.lid = 1;
          zp.burrow = E.io2(V.prog(u, 3.4, 1.0));
        } else if (jolt2 > 0 && jolt2 < 1 && u >= 5.4 && u < 6.5) {
          zp.sq = [1.08 + jolt2 * 0.1, 0.9 - jolt2 * 0.1];
          zp.y -= jolt2 * 55;
          zp.mood = 'wow'; zp.lid = 0;
        } else { // sits up → phone check (11.5) → stretch (12.0) → scoots off the bed (12.4)
          const hop = Math.sin(V.prog(u, 12.4, 0.38) * Math.PI);
          zp.y = V.lerp(640, 668, sit) + ed * 177 - hop * 26; // lands on the floor in front-left of the bed
          zp.x = 980 - ed * 280;
          zp.mood = u < 8.4 ? 'wow' : (u < 9.8 ? 'calm' : (u >= 11.9 && u < 12.55 ? 'wow' : 'happy'));
          zp.lid = 0.15;
          if (u >= 8.6 && u < 11.5) zp.look = { x: 0.7, y: -0.1 }; // eyes on the pillow
          if (u >= 11.5 && u < 12.0) { // phone up in one hand, eyes down on the screen
            zp.look = { x: 0.3, y: 0.25 };
            zp.armL = null;
            zp.armR = { a: 1.15, ext: 0.35 + 0.25 * E.io2(V.prog(u, 11.5, 0.3)) };
          } else if (u >= 12.0 && u < 12.4) { // arms-up stretch
            zp.look = { x: 0, y: 0 };
            zp.arms = 'up';
            zp.sq = [0.94, 1.05];
          } else if (u >= 12.4) {
            zp.look = { x: 0, y: 0 };
          }
        }
      }

      // ---- Zzz (behind blanket)
      const br = V.Z.breath(t, 3.4);
      V.Z.draw(t, {
        x: zp.x, y: zp.y + br.y * 5, s: zp.s,
        sq: [zp.sq[0] + br.y * 0.015, zp.sq[1] - br.y * 0.02],
        rot: zp.rot, mood: zp.mood, lid: zp.lid, look: zp.look, seed: 9,
        armL: zp.armL ?? zp.arms, armR: zp.armR ?? zp.arms,
        zzz: 0,
      });

      // blanket over the lower half
      const burrow = (u >= 3.4 && u < 5.4) ? E.io2(V.prog(u, 3.4, 1.0)) : 0;
      const bl = Math.max(E.io2(V.prog(u, 1.0, 0.65)), burrow * 0.9);
      const bdr = ed * 34; // blanket pushed down as he gets up
      V.fill([[900, 716 + bdr], [1290, 706 + bdr], [1300, 812], [890, 812]], { color: C.blanket, alpha: 0.6 + 0.4 * bl, flat: true, seed: 230, smooth: true });
      V.ink([[900, 716 + bdr], [1290, 706 + bdr], [1300, 812], [890, 812]], { w: 1.8, color: '#3a4a7a', alpha: 0.9, seed: 231, smooth: true, closed: true, taper: [6, 6] });
      V.fill([[900, 716 + bdr], [1290, 706 + bdr], [1290, 736 + bdr], [900, 742 + bdr]], { color: C.blanketHi, alpha: 0.7 * bl, flat: true, seed: 232, smooth: true });

      // ---- phone check (11.5–12.15): pulled up from the blanket, the screen lights his face
      const phA = E.io2(V.prog(u, 11.5, 0.35)) * (1 - E.io2(V.prog(u, 11.95, 0.2)));
      if (phA > 0.02) {
        const px6 = zp.x + 46, py6 = zp.y + 2 - phA * 24;
        V.blit(glow('phone', 'rgba(170,205,255,A)'), px6 - 50, py6 - 50, 100, 100, { alpha: 0.4 * phA, blend: 'screen' });
        V.push();
        V.translate(px6, py6);
        V.rotate(-0.5);
        V.fill([[-9, -15], [9, -15], [9, 15], [-9, 15]], { color: '#2a2440', alpha: phA, flat: true, seed: 272 });
        V.fill([[-6.5, -12], [6.5, -12], [6.5, 10], [-6.5, 10]], { color: '#cfe0ff', alpha: (0.72 + 0.12 * Math.sin(u * 9)) * phA, flat: true, seed: 273 });
        V.pop();
      }

      // ---- pillow easter eggs: jelly → ticket → tooth fade ONE BY ONE (dreams fade
      // fast); the GOLD BOOK glows at 9.0 and STAYS. Caught at 11.0.
      if (u >= 8.6) {
        const fadeJ = 1 - E.io2(V.prog(u, 8.8, 1.8));
        const fadeT = 1 - E.io2(V.prog(u, 9.1, 1.8));
        const fadeTooth = 1 - E.io2(V.prog(u, 9.4, 1.8));
        if (fadeJ > 0.02) {
          V.push();
          V.translate(1120, 745);
          V.scale(0.7 + 0.3 * fadeJ, 0.7 + 0.3 * fadeJ);
          V.fill(V.ellipsePts(0, 0, 34, 24, 14), { color: C.jelly, alpha: 0.9 * fadeJ, flat: true, seed: 240, smooth: true });
          V.ink(V.arcPts(0, -6, 22, 16, Math.PI * 1.1, Math.PI * 1.9, 8), { w: 1.6, color: '#bfe4ff', alpha: 0.7 * fadeJ, seed: 241, smooth: true, taper: [4, 4] });
          V.pop();
          if (fadeJ < 0.6) {
            for (let q = 0; q < 4; q++) {
              V.dot(1120 + (V.hash(q * 3 + Math.floor(u * 6)) - 0.5) * 70, 720 - V.fract(u * 1.2 + q * 0.3) * 40, 3, C.jelly, { alpha: 0.6 * fadeJ, seed: 242 + q });
            }
          }
        }
        if (fadeT > 0.02) {
          V.push();
          V.translate(1210, 752);
          V.rotate(-0.1);
          V.scale(0.7 + 0.3 * fadeT, 0.7 + 0.3 * fadeT);
          V.fill([[-44, -18], [44, -18], [44, 18], [-44, 18]], { color: C.ticket, alpha: 0.9 * fadeT, flat: true, seed: 245 });
          V.ink([[-44, -18], [44, -18], [44, 18], [-44, 18]], { w: 1.2, color: C.ink, alpha: 0.85 * fadeT, closed: true, seed: 246 });
          V.text('CIRCUS', 0, 10, 24, { font: 'Caveat', weight: 'bold', color: '#ffd98a', align: 'center', alpha: 0.95 * fadeT });
          V.pop();
        }
        if (fadeTooth > 0.02) {
          V.push();
          V.translate(1058, 756);
          V.rotate(-0.15 + Math.sin(u * 2.2) * 0.08);
          V.scale(0.8 + 0.2 * fadeTooth, 0.8 + 0.2 * fadeTooth);
          V.fill([[-9, -12], [9, -12], [9, 2], [5, 14], [-5, 14], [-9, 2]], { color: C.tooth, alpha: fadeTooth, flat: true, seed: 250 });
          V.ink([[-9, -12], [9, -12], [9, 2], [5, 14], [-5, 14], [-9, 2]], { w: 1.2, color: C.goldEdge, alpha: 0.85 * fadeTooth, closed: true, seed: 251 });
          V.pop();
        }
        // THE GOLD BOOK (dream4) — glows at 9.0 and STAYS: what's consolidated remains
        const bookA = E.io2(V.prog(u, 9.0, 0.6));
        if (bookA > 0.02) {
          const caught = E.io3(V.clamp(V.prog(u, 11.0, 0.6)));
          const tx = V.lerp(880, zp.x + 58, caught), ty = V.lerp(748, zp.y + 26, caught);
          const g = glow('book', 'rgba(255,217,138,A)');
          V.blit(g, tx - 60, ty - 60, 120, 120, { alpha: (0.45 + 0.2 * Math.sin(u * 3)) * bookA, blend: 'screen' });
          V.push();
          V.translate(tx, ty);
          V.rotate(-0.1 + Math.sin(u * 2.2) * 0.07);
          V.fill([[-15, -22], [15, -22], [15, 22], [-15, 22]], { color: C.gold, alpha: bookA, flat: true, seed: 255 });
          V.ink([[-15, -22], [15, -22], [15, 22], [-15, 22]], { w: 1.2, color: C.goldEdge, alpha: 0.9 * bookA, closed: true, seed: 256 });
          V.ink([[-8, -12], [8, -12]], { w: 1, color: C.goldEdge, alpha: 0.7 * bookA, seed: 257, taper: [3, 3] });
          V.pop();
        }
      }

      // ---- the alarm clock (r34, beside the lamp) — rings hard IN PLACE, silenced by the
      // slap, rings again; it never leaves the nightstand
      {
        const ring = u < 2.6 ? 1 : (u < 5.6 ? (u >= 2.8 && u < 3.4 ? 0.5 : 0) : Math.max(0, 1 - (u - 8.2) / 2.2));
        const nx = 1364, ny = 676;
        if (ring > 0.01) for (let q = 1; q <= 2; q++) {
          const r = 40 + q * 22 + (u * 60) % 22;
          V.ink(V.arcPts(nx, ny - 14, r, r * 0.9, -Math.PI * 0.85, -Math.PI * 0.15, 12),
            { w: 1.5, color: C.clockBell, alpha: 0.55 * ring * (1 - (r - 40) / 100), seed: 260 + q, taper: [6, 6] });
        }
        V.push();
        V.translate(nx, ny);
        V.rotate(Math.sin(u * 40) * 0.14 * ring);
        for (const bx of [-23, 23]) {
          V.fill(V.ellipsePts(bx, -34, 12, 9.5, 10), { color: C.clockBell, alpha: 1, flat: true, seed: 262 + bx });
          V.ink(V.ellipsePts(bx, -34, 12, 9.5, 10), { w: 1, color: C.ink, alpha: 0.9, seed: 263 + bx, closed: true, taper: [3, 3] });
        }
        V.fill(V.ellipsePts(0, 0, 34, 34, 16), { color: C.clock, alpha: 1, flat: true, seed: 264 });
        V.ink(V.ellipsePts(0, 0, 34, 34, 16), { w: 1.8, color: C.ink, alpha: 0.95, seed: 265, closed: true, taper: [5, 5] });
        V.ink([[0, 0], [0, -20]], { w: 2.2, color: C.ink, alpha: 0.95, seed: 266, taper: [3, 3] });
        V.ink([[0, 0], [-11, 10]], { w: 2.2, color: C.ink, alpha: 0.95, seed: 267, taper: [3, 3] });
        V.dot(0, 0, 3.6, C.clockBell, { alpha: 0.95, seed: 268 });
        V.pop();
      }
      // ---- nightstand (title coords — wall gap to the bed) + the lamp, still off
      V.fill([[1360, 706], [1470, 706], [1470, 812], [1360, 812]], { color: C.wood, alpha: 1, flat: true, seed: 270 });
      V.ink([[1360, 706], [1470, 706], [1470, 812], [1360, 812]], { w: 2, color: C.ink, alpha: 0.95, seed: 271 });
      V.push();
      V.translate(1432, 704);
      V.fill([[-8, -2], [8, -2], [8, -14], [-8, -14]], { color: '#5a4a72', alpha: 1, flat: true, seed: 196 });
      V.fill([[-3, -14], [3, -14], [3, -46], [-3, -46]], { color: '#5a4a72', alpha: 1, flat: true, seed: 197 });
      V.fill([[-24, -14], [24, -14], [13, -50], [-13, -50]], { color: '#332b4e', alpha: 1, flat: true, seed: 198 });
      V.ink([[-24, -14], [24, -14], [13, -50], [-13, -50]], { w: 1.6, color: C.ink, alpha: 0.9, closed: true, seed: 199 });
      V.pop();

      V.pop(); // shake

      // jolt "!" spark
      {
        const p = V.prog(u, 1.05, 0.75);
        if (p > 0 && p < 1) {
          V.text('!', zp.x + 66, zp.y - 96 - E.out3(p) * 30, 54, { font: 'Caveat', weight: 'bold', color: '#ff8a5a', alpha: 1 - p, rot: 0.2 });
        }
      }
      // "!" at the phone — he sees the time (11.9)
      {
        const p = V.prog(u, 11.9, 0.5);
        if (p > 0 && p < 1) {
          V.text('!', zp.x + 44, zp.y - 108 - E.out3(p) * 22, 46, { font: 'Caveat', weight: 'bold', color: '#ff8a5a', alpha: 1 - p, rot: -0.18 });
        }
      }
    } else {
      // ================================================== EXTERIOR (12.8–24)
      // depth composition: a campus road running to a vanishing point, ginkgo trees lining
      // it big→small, dorm + teaching buildings near→far, the sun rising from the far end.
      // Zzz is a tiny dot on his balcony, where colorful laundry hangs.
      const rise = E.io2(V.prog(u, 12.9, 3.4)); // a LOW sun lifting off the LEFT horizon
      const camA = E.io2(V.prog(u, 12.8, 0.5));
      // morning sky
      V.gradient([[0, '#5a4a78'], [0.4, '#a8787a'], [0.72, '#ffcf9a'], [1, '#ffe2b8']], 90, [0, -120, V.W + 900, 1320]);
      // the sun: fresh morning sun on the LEFT (x 736), just lifting off the horizon — the
      // ground fill (y 648) occludes it until it clears the line, so it starts invisible
      const sy = 706 - rise * 104;
      V.blit(glow('sun', 'rgba(255,207,154,A)'), 736 - 210, sy - 210, 420, 420, { alpha: 0.8, blend: 'screen' });
      V.dot(736, sy, 44, C.sun, { alpha: 0.95, seed: 310 });
      // far blocks, hazed into the sky (kept clear of the sun column)
      const farA = 0.5 * camA;
      V.fill([[802, 570], [848, 570], [848, 648], [802, 648]], { color: '#6a5a80', alpha: farA, flat: true, seed: 312 });
      V.fill([[1196, 552], [1228, 552], [1228, 648], [1196, 648]], { color: '#6a5a80', alpha: farA, flat: true, seed: 313 });
      V.fill([[1648, 580], [1730, 580], [1730, 648], [1648, 648]], { color: '#6a5a80', alpha: farA, flat: true, seed: 314 });
      // warm haze band at the horizon
      V.with2d((ctx) => {
        const g = ctx.createLinearGradient(0, 560, 0, 700);
        g.addColorStop(0, 'rgba(255,207,154,0)');
        g.addColorStop(0.6, `rgba(255,207,154,${0.4 * camA})`);
        g.addColorStop(1, 'rgba(255,207,154,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 560, V.W + 900, 140);
      });
      // mid teaching building (教学楼): cornice + attic strip, framed window grid, pillared
      // entrance with steps, a flag waving on the roof
      V.fill([[850, 430], [1090, 430], [1090, 648], [850, 648]], { color: '#5a4c6e', alpha: 0.9 * camA, flat: true, seed: 315 });
      V.fill([[842, 412], [1098, 412], [1098, 434], [842, 434]], { color: '#6a5c80', alpha: 0.95 * camA, flat: true, seed: 316 });
      V.fill([[878, 396], [1062, 396], [1062, 412], [878, 412]], { color: '#6a5c80', alpha: 0.85 * camA, flat: true, seed: 316 });
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
        const wx = 874 + c * 54, wy = 452 + r * 46;
        V.fill([[wx, wy], [wx + 34, wy], [wx + 34, wy + 30], [wx, wy + 30]], { color: '#e8dcb8', alpha: (V.hash(c * 7.3 + r * 3.1) < 0.4 ? 0.85 : 0.4) * camA, flat: true, seed: 317 + r * 4 + c });
        V.ink([[wx, wy], [wx + 34, wy], [wx + 34, wy + 30], [wx, wy + 30]], { w: 1.2, color: '#3a3050', alpha: 0.65 * camA, closed: true, seed: 318 + r * 4 + c });
      }
      V.fill([[944, 592], [996, 592], [996, 640], [944, 640]], { color: '#241e3a', alpha: 0.95 * camA, flat: true, seed: 319 });
      V.fill([[928, 632], [1012, 632], [1012, 640], [928, 640]], { color: '#5a4c6e', alpha: 0.9 * camA, flat: true, seed: 321 });
      V.fill([[936, 640], [1004, 640], [1004, 648], [936, 648]], { color: '#6a5c80', alpha: 0.9 * camA, flat: true, seed: 320 });
      V.fill([[938, 580], [946, 580], [946, 632], [938, 632]], { color: '#7a6c92', alpha: 0.9 * camA, flat: true, seed: 322 });
      V.fill([[994, 580], [1002, 580], [1002, 632], [994, 632]], { color: '#7a6c92', alpha: 0.9 * camA, flat: true, seed: 323 });
      V.ink([[970, 396], [970, 356]], { w: 2, color: '#3a3050', alpha: 0.9 * camA, seed: 324 });
      const fw = Math.sin(t * 2.6) * 4;
      V.fill([[972, 356], [1004, 360 + fw], [972, 370]], { color: '#d85848', alpha: 0.9 * camA, flat: true, seed: 325 });
      // the clock tower — shaft, clock face at 7:00 (matches the bedside clocks), spire
      V.fill([[1112, 372], [1188, 372], [1188, 648], [1112, 648]], { color: '#5c4e72', alpha: 0.95 * camA, flat: true, seed: 326 });
      V.fill([[1104, 630], [1196, 630], [1196, 648], [1104, 648]], { color: '#4a3c5c', alpha: 0.98 * camA, flat: true, seed: 327 });
      V.fill([[1104, 366], [1196, 366], [1150, 306]], { color: '#6a5c80', alpha: 0.95 * camA, flat: true, seed: 328 });
      V.ink([[1104, 366], [1150, 306], [1196, 366]], { w: 2, color: '#3a3050', alpha: 0.75 * camA, seed: 329, smooth: true });
      V.ink([[1150, 306], [1150, 288]], { w: 2, color: '#3a3050', alpha: 0.85 * camA, seed: 330 });
      V.dot(1150, 285, 3, '#e8d8b8', { alpha: 0.9 * camA, seed: 331 });
      V.fill([[1126, 470], [1138, 470], [1138, 506], [1126, 506]], { color: '#241e3a', alpha: 0.85 * camA, flat: true, seed: 332 });
      V.fill([[1162, 470], [1174, 470], [1174, 506], [1162, 506]], { color: '#241e3a', alpha: 0.85 * camA, flat: true, seed: 333 });
      V.blit(glow('tower', 'rgba(255,236,190,A)'), 1150 - 44, 415 - 44, 88, 88, { alpha: 0.25 * camA, blend: 'screen' });
      V.dot(1150, 415, 27, '#f2ecdc', { alpha: 0.96 * camA, seed: 334 });
      V.ink(V.ellipsePts(1150, 415, 27, 27, 16), { w: 1.6, color: '#3a3050', alpha: 0.9 * camA, closed: true, seed: 335, taper: [4, 4] });
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6;
        V.dot(1150 + Math.cos(a) * 21, 415 + Math.sin(a) * 21, k % 3 === 0 ? 2 : 1.1, '#8a7aa8', { alpha: 0.9 * camA, seed: 336 + k });
      }
      const ha2 = -Math.PI / 2 + 7 * Math.PI / 6, ma2 = -Math.PI / 2;
      V.ink([[1150, 415], [1150 + Math.cos(ha2) * 13, 415 + Math.sin(ha2) * 13]], { w: 2.2, color: C.ink, alpha: 0.95 * camA, seed: 349, taper: [4, 2] });
      V.ink([[1150, 415], [1150 + Math.cos(ma2) * 19, 415 + Math.sin(ma2) * 19]], { w: 1.6, color: C.ink, alpha: 0.95 * camA, seed: 348, taper: [4, 2] });
      // dorm 2 (right, slightly nearer) — window grid, laundry added below
      V.fill([[1230, 300], [1620, 300], [1620, 648], [1230, 648]], { color: '#524464', alpha: 0.94 * camA, flat: true, seed: 318 });
      V.fill([[1222, 286], [1628, 286], [1628, 306], [1222, 306]], { color: '#62547a', alpha: 0.9 * camA, flat: true, seed: 319 });
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
        V.dot(1272 + c * 68, 340 + r * 74, 6, '#e8d8b8', { alpha: (V.hash(c * 5.7 + r * 2.3) < 0.45 ? 0.7 : 0.28) * camA, seed: 336 + 20 + r * 5 + c });
      }
      // campus ground + the road to the vanishing point (worn centre dashes)
      V.fill([[0, 648], [2340, 648], [2340, 1080], [0, 1080]], { color: '#7a8a62', alpha: 0.9 * camA, flat: true, seed: 320 });
      V.fill([[640, 1080], [930, 652], [990, 652], [1280, 1080]], { color: '#d8b890', alpha: 0.85 * camA, flat: true, seed: 321 });
      V.ink([[930, 652], [640, 1080]], { w: 2, color: '#b89868', alpha: 0.7 * camA, seed: 322, taper: [30, 30] });
      V.ink([[990, 652], [1280, 1080]], { w: 2, color: '#b89868', alpha: 0.7 * camA, seed: 323, taper: [30, 30] });
      for (const p of [0.16, 0.36, 0.56, 0.76]) {
        const hw = 5 + 30 * p, ln = 22 + 62 * p, yy = 660 + 408 * p;
        V.fill([[960 - hw, yy], [960 + hw, yy], [960 + hw, yy + ln], [960 - hw, yy + ln]], { color: '#c8a878', alpha: 0.55 * camA, flat: true, seed: 324 });
      }
      // fallen ginkgo leaves scattered on the road and verges — big enough to read
      for (let q = 0; q < 20; q++) {
        const p = 0.1 + V.fract(q * 0.173 + 0.41) * 0.84;
        const side = q % 2 ? 1 : -1;
        const lx = 960 + side * (V.hash(q * 3.7) * (60 + 260 * p) - 30 + (q % 5 === 0 ? 90 : 0));
        const ly = 656 + 420 * p;
        const ls = 5 + 11 * p;
        V.push();
        V.translate(lx, ly);
        V.rotate((V.hash(q * 1.3) - 0.5) * 2.6);
        V.fill(V.arcPts(0, 0, ls, ls * 0.55, -0.5, 2.3, 10), { color: C.gink[q % 4], alpha: 0.95 * camA, flat: true, seed: 340 + q });
        V.dot(ls * 0.5, 2, 1.2, '#b89868', { alpha: 0.6 * camA, seed: 341 + q }); // little stem
        V.pop();
      }
      // his dorm (near-left): SIX floors of small balcony cells + hanging laundry + HIS dot
      V.fill([[40, 132], [620, 132], [620, 648], [40, 648]], { color: '#4a3c5c', alpha: 0.98 * camA, flat: true, seed: 324 });
      V.fill([[30, 116], [630, 116], [630, 140], [30, 140]], { color: '#5a4a72', alpha: 1 * camA, flat: true, seed: 325 });
      // rooftop water tank + antenna (reads as a real dorm block)
      V.fill([[452, 84], [516, 84], [516, 116], [452, 116]], { color: '#3f3352', alpha: 0.95 * camA, flat: true, seed: 344 });
      V.ink([[346, 116], [346, 72]], { w: 1.6, color: '#2a2038', alpha: 0.85 * camA, seed: 345 });
      V.ink([[330, 82], [362, 82]], { w: 1.4, color: '#2a2038', alpha: 0.85 * camA, seed: 346 });
      const LAU = ['#e060a8', '#3ad8c8', '#ffd98a', '#7aa8e8', '#e8684a'];
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
        const cx3 = 63 + c * 94, cy3 = 574 - r * 86;
        const heroCell = (c === 2 && r === 2);
        V.fill([[cx3, cy3], [cx3 + 84, cy3], [cx3 + 84, cy3 + 62], [cx3, cy3 + 62]], { color: '#241e3a', alpha: 0.95 * camA, flat: true, seed: 330 + r * 6 + c });
        // balcony rail along the bottom of each opening
        V.ink([[cx3 + 5, cy3 + 44], [cx3 + 79, cy3 + 44]], { w: 2, color: '#1c1628', alpha: 0.9 * camA, seed: 331 + r * 6 + c });
        for (let q = 0; q < 5; q++) {
          V.ink([[cx3 + 10 + q * 16, cy3 + 44], [cx3 + 10 + q * 16, cy3 + 58]], { w: 1.6, color: '#1c1628', alpha: 0.85 * camA, seed: 332 + r * 6 + c * 5 + q });
        }
        // laundry: just tiny colorful dots hanging from thin lines, irregular spacing
        if (V.hash(r * 13.7 + c * 3.1) < 0.34) {
          V.ink([[cx3 + 10, cy3 + 14], [cx3 + 74, cy3 + 14]], { w: 1, color: '#c8b8a0', alpha: 0.55 * camA, seed: 333 + r * 6 + c });
          const n = 2 + Math.floor(V.hash(r * 7.9 + c * 5.3) * 3);
          for (let q = 0; q < n; q++) {
            const hx = cx3 + 14 + V.hash(r * 6 + c * 6 + q) * 54;
            V.dot(hx + Math.sin(t * 2 + r + c + q) * 1.2, cy3 + 17, 2.4, LAU[(r * 6 + c * 3 + q) % 5], { alpha: 0.9 * camA, seed: 334 + r * 6 + c * 3 + q });
          }
        }
        // HIS dot — a tiny morning person on balcony (2,2): brush, then lean on the rail
        if (heroCell) {
          const px = cx3 + 42, py = cy3 + 36;
          const brush = u >= 13.5 && u < 15.5;
          V.blit(glow('dot', 'rgba(255,207,154,A)'), cx3 + 12, cy3 - 4, 60, 60, { alpha: 0.34 * camA, blend: 'screen' });
          V.fill([[px - 4, py - 2], [px + 4, py - 2], [px + 4, py + 10], [px - 4, py + 10]], { color: '#5a6aa8', alpha: camA, flat: true, seed: 340 });
          V.dot(px, py - 8, 4.2, '#f2d8b8', { alpha: camA, seed: 341 });
          if (u >= 16.0) { // leaning on the rail, watching the campus wake up
            V.ink([[px - 4, py + 2], [px - 9, py + 9]], { w: 1.6, color: '#5a6aa8', alpha: camA, seed: 342 });
            V.ink([[px + 4, py + 2], [px + 9, py + 9]], { w: 1.6, color: '#5a6aa8', alpha: camA, seed: 343 });
          }
          if (brush) {
            for (let q = 0; q < 3; q++) {
              const fq = V.fract(u * 1.5 + q * 0.3);
              V.dot(px + 5 + q * 4, py - 14 - fq * 10, 2.4 + fq * 2, '#ffffff', { alpha: 0.85 * (1 - fq) * camA, seed: 344 + q });
            }
          }
        }
      }
      // ginkgo avenue: trees planted ON the road verges, following the perspective —
      // big near the camera, small at the vanishing point; trunk + fork + layered fan crown
      const EDGE = (p, side) => [960 + side * (30 + 290 * p), 652 + 428 * p];
      for (let q = 0; q < 12; q++) {
        const p = [0.10, 0.26, 0.44, 0.62, 0.80, 0.96][q % 6];
        const side = q < 6 ? -1 : 1;
        const pp = Math.max(0.06, p + (V.hash(q * 7.1) - 0.5) * 0.05);
        const s2 = 0.34 + 1.22 * pp;
        const [ex, ey] = EDGE(pp, side);
        const tx2 = ex + side * (14 + 64 * pp), ty2 = ey + 4;
        // trunk with a fork
        V.ink([[tx2, ty2], [tx2 - side * 2 * s2, ty2 - 48 * s2]], { w: 7 * s2 + 1.5, color: '#5a4030', alpha: 0.95 * camA, seed: 400 + q, taper: [12, 4] });
        V.ink([[tx2 - side * 2 * s2, ty2 - 46 * s2], [tx2 - side * 15 * s2, ty2 - 62 * s2]], { w: 3.2 * s2 + 0.8, color: '#5a4030', alpha: 0.9 * camA, seed: 401 + q, taper: [8, 2] });
        V.ink([[tx2 - side * 2 * s2, ty2 - 46 * s2], [tx2 + side * 11 * s2, ty2 - 58 * s2]], { w: 2.8 * s2 + 0.8, color: '#5a4030', alpha: 0.9 * camA, seed: 402 + q, taper: [7, 2] });
        // layered fan-shaped crown
        const cy2 = ty2 - 76 * s2;
        V.fill(V.ellipsePts(tx2 - side * 15 * s2, cy2 + 8 * s2, 32 * s2, 18 * s2, 14), { color: C.gink[0], alpha: 0.95 * camA, flat: true, seed: 403 + q, smooth: true });
        V.fill(V.ellipsePts(tx2 + side * 16 * s2, cy2 - 2 * s2, 28 * s2, 16 * s2, 14), { color: C.gink[1], alpha: 0.95 * camA, flat: true, seed: 404 + q, smooth: true });
        V.fill(V.ellipsePts(tx2 + side * 2 * s2, cy2 - 20 * s2, 24 * s2, 14 * s2, 12), { color: C.gink[2], alpha: 0.92 * camA, flat: true, seed: 405 + q, smooth: true });
        V.fill(V.ellipsePts(tx2 + side * 4 * s2, cy2 - 34 * s2, 15 * s2, 9 * s2, 10), { color: C.gink[3], alpha: 0.9 * camA, flat: true, seed: 406 + q, smooth: true });
        // rim fan-leaves so the crown reads as ginkgo, not blobs
        for (let w = 0; w < 4; w++) {
          const aa = -2.6 + w * 1.5 + V.hash(q + w) * 0.6;
          const rl = 30 + V.hash(q * 3 + w) * 14;
          V.push();
          V.translate(tx2 + side * 2 * s2 + Math.cos(aa) * rl * s2, cy2 - 14 * s2 + Math.sin(aa) * rl * s2 * 0.7);
          V.rotate(aa + 1.2);
          V.fill(V.arcPts(0, 0, 4.5 * s2, 2.8 * s2, -0.3, 2.1, 8), { color: C.gink[(q + w) % 4], alpha: 0.85 * camA, flat: true, seed: 407 + q * 4 + w });
          V.pop();
        }
        // a couple of dropped leaves under each near tree
        if (s2 > 0.8) {
          for (let w = 0; w < 2; w++) {
            V.push();
            V.translate(tx2 + (V.hash(q + w * 9) - 0.5) * 70 * s2, ty2 + 4 + w * 7);
            V.rotate((V.hash(q * 2 + w) - 0.5) * 2);
            V.fill(V.arcPts(0, 0, 4.5, 2.8, -0.4, 2.2, 8), { color: C.gink[(q + w) % 4], alpha: 0.8 * camA, flat: true, seed: 424 + q * 2 + w });
            V.pop();
          }
        }
      }
      // UESEC lawn sign on the right verge — small 3D block letters on the grass
      if (camA > 0.02) {
        const lx = 1616, ly = 910;
        V.with2d((ctx) => {
          ctx.globalAlpha = 0.25 * camA;
          ctx.fillStyle = '#1c2618';
          ctx.beginPath();
          ctx.ellipse(lx + 8, ly + 30, 132, 15, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        });
        V.text('UESTC', lx + 9, ly + 11, 44, { font: 'Caveat', weight: 'bold', color: '#232f1c', align: 'center', alpha: 0.9 * camA, rot: -0.02 });
        V.text('UESTC', lx + 4, ly + 5, 44, { font: 'Caveat', weight: 'bold', color: '#3a4a28', align: 'center', alpha: 0.9 * camA, rot: -0.02 });
        V.text('UESTC', lx, ly, 44, { font: 'Caveat', weight: 'bold', color: '#ece6cc', align: 'center', alpha: 0.98 * camA, rot: -0.02 });
      }
      // a few falling ginkgo leaves on the breeze (17-24)
      if (u >= 17.0) {
        for (let q = 0; q < 5; q++) {
          const fq = V.fract(u * 0.11 + q * 0.21);
          const lx = 300 + q * 240 + Math.sin(fq * 6 + q) * 60;
          const ly = 500 + fq * 420;
          V.push();
          V.translate(lx, ly);
          V.rotate(Math.sin(fq * 9 + q) * 0.9);
          V.fill(V.arcPts(0, 0, 6, 4, -0.6, 2.6, 8), { color: C.gink[q % 4], alpha: 0.85 * camA, flat: true, seed: 360 + q });
          V.pop();
        }
      }
      // birds
      for (let k = 0; k < 3; k++) {
        const bx = V.fract(t * 0.04 + k * 0.34) * 2200 - 140, by = 300 + k * 60 + Math.sin(t + k * 2.4) * 12;
        const fl = Math.sin(t * 9 + k * 3) * 5;
        V.ink([[bx - 10, by - fl], [bx, by], [bx + 10, by - fl]], { w: 1.7, color: '#3a3050', alpha: 0.7, smooth: true, seed: 390 + k });
      }
      // warm dust
      V.with2d((ctx) => {
        ctx.fillStyle = 'rgba(255,230,190,0.5)';
        for (let i = 0; i < 24; i++) {
          const h1 = V.hash(i * 9.3), h2 = V.hash(i * 4.1 + 30);
          const x = 100 + h1 * 1800, y = (h2 * 1100 - u * 16) % 1100;
          ctx.globalAlpha = 0.3 * (0.4 + 0.6 * Math.sin(u * 1.4 + i));
          ctx.fillRect(x + Math.sin(u + i) * 18, Math.abs(y), 2.4, 2.4);
        }
        ctx.globalAlpha = 1;
      }, { blend: 'screen' });
    }

    // white-flash cut bedroom → exterior
    if (u >= 12.8 && u < 13.12) {
      const fp = V.prog(u, 12.8, 0.32);
      V.with2d((ctx) => {
        ctx.fillStyle = '#fff6dc';
        ctx.globalAlpha = Math.sin(fp * Math.PI);
        ctx.fillRect(0, -120, V.W + 900, V.H + 240);
        ctx.globalAlpha = 1;
      }, { blend: 'screen' });
    }

    // ---- closing (24–51): slow fade to black, then ONE continuous bottom-to-top stream —
    // credits text → backstage header → polaroid stills & process cards, all riding the
    // same slow crawl; nothing pops in place, so the handoff into 幕后 has no jump
    if (u >= 24.0) {
      const blackA = E.io2(V.prog(u, 24.0, 0.8));
      V.with2d((ctx) => {
        ctx.fillStyle = '#000';
        ctx.globalAlpha = blackA;
        ctx.fillRect(0, -120, V.W + 900, V.H + 240);
        ctx.globalAlpha = 1;
      });
    }
    if (u >= 24.8) {
      const yTop = 1150 - (u - 24.8) * 185; // one slow crawl, 185 px/s
      // credits block rides the stream (offset 0)
      const lines = [
        ['Zzz · A Sleepy Adventure', 54, 'Caveat', '#f6f1e2', 30],
        ['梦境漫游指南', 36, CN, '#f6f1e2', 52],
        ['导演 / 编剧 / 分镜设计 · 王京', 28, CN, '#f0f0f0', 46],
        ['美术 / 动画 / 剪辑 · AI', 28, CN, '#f0f0f0', 46],
        ['配音 · AI', 28, CN, '#f0f0f0', 46],
        ['配乐 / 音效 · AI', 28, CN, '#f0f0f0', 46],
        ['字幕 / 转场特效 · AI', 28, CN, '#f0f0f0', 46],
        ['制作工具 · ZCode', 28, CN, '#f0f0f0', 46],
        ['模型 · GLM-5.3-Flash', 28, CN, '#f0f0f0', 62],
        ['画面全程序化生成 · 配音 Kokoro TTS · 字幕 AI 辅助翻译', 22, CN, '#b8b8b8', 56],
      ];
      let y = yTop;
      for (const [txt, size, font, col, gap] of lines) {
        if (y > -40 && y < 1130) {
          V.text(txt, 960, y, size, { font, weight: 'bold', color: col, align: 'center', alpha: 1 });
        }
        y += size + gap;
      }
      // backstage header ALSO rides the stream (offset 894) — enters from the bottom edge
      const hy = yTop + 894;
      if (hy > -60 && hy < 1140) {
        V.text('幕后 · 制作素材', 960, hy, 42, { font: CN, weight: 'bold', color: '#f6f1e2', align: 'center', alpha: 1 });
        V.text('全部画面由程序实时绘制 · 1920×1080 @ 24fps 逐帧渲染', 960, hy + 58, 20, { font: CN, color: '#9a94a8', align: 'center', alpha: 0.85 });
      }
      // polaroids ride the same stream — TWO staggered columns (zigzag), generous air
      // after the header (first card top clears the sub-line by ~105 px)
      const CARDS2 = [];
      GAL.forEach((g, i) => CARDS2.push({ off: 1160 + i * 250, col: i % 2, src: g.src, cap: g.cap, sub: g.sub }));
      CARDS2.push({ off: 1160 + 8 * 250, col: 0, proc: 'board', cap: '分镜 · 六幕草稿', sub: 'storyboard' });
      CARDS2.push({ off: 1160 + 9 * 250, col: 1, proc: 'sound', cap: '声音设计 · 48kHz', sub: 'VO + score + sfx' });
      for (const cd of CARDS2) {
        const cy = yTop + cd.off;
        if (cy < 40 || cy > 1250) continue;
        const ca = V.clamp((1180 - cy) / 90) * V.clamp((cy - 40) / 90); // dissolve through the frame edges
        if (ca <= 0.01) continue;
        const cx = cd.col === 0 ? 640 : 1280;
        const iw = 400, ih = 225, fw = 15, capH = 46;
        const sway = Math.sin(u * 0.8 + cd.off) * 5;
        const rot = (V.hash(cd.off * 0.37) - 0.5) * 0.1;
        V.push();
        V.translate(cx + sway, cy);
        V.rotate(rot);
        // polaroid frame
        V.fill([[-iw / 2 - fw, -ih / 2 - fw], [iw / 2 + fw, -ih / 2 - fw], [iw / 2 + fw, ih / 2 + capH], [-iw / 2 - fw, ih / 2 + capH]], { color: '#f2ecdc', alpha: 0.97 * ca, flat: true, seed: 600 + Math.round(cd.off) });
        V.ink([[-iw / 2 - fw, -ih / 2 - fw], [iw / 2 + fw, -ih / 2 - fw], [iw / 2 + fw, ih / 2 + capH], [-iw / 2 - fw, ih / 2 + capH]], { w: 1.2, color: '#8a8098', alpha: 0.4 * ca, closed: true, seed: 601 + Math.round(cd.off) });
        if (cd.src && GIMG[cd.src] && GIMG[cd.src].complete) {
          V.with2d((ctx) => {
            ctx.save();
            ctx.translate(cx + sway, cy);
            ctx.rotate(rot);
            ctx.globalAlpha = ca;
            ctx.drawImage(GIMG[cd.src], -iw / 2, -ih / 2, iw, ih);
            ctx.restore();
          });
        } else if (cd.proc === 'board') {
          // six-scene storyboard doodles on paper
          V.fill([[-iw / 2, -ih / 2], [iw / 2, -ih / 2], [iw / 2, ih / 2], [-iw / 2, ih / 2]], { color: '#e8e2d0', alpha: 0.95 * ca, flat: true, seed: 602 });
          for (let q = 0; q < 6; q++) {
            const px = -iw / 2 + 9 + (q % 3) * (iw / 3), py = -ih / 2 + 7 + Math.floor(q / 3) * (ih / 2);
            const pw = iw / 3 - 12, ph2 = ih / 2 - 12;
            V.fill([[px, py], [px + pw, py], [px + pw, py + ph2], [px, py + ph2]], { color: '#f6f1e2', alpha: 0.9 * ca, flat: true, seed: 603 + q });
            V.ink([[px, py], [px + pw, py], [px + pw, py + ph2], [px, py + ph2]], { w: 1, color: '#5a5068', alpha: 0.7 * ca, closed: true, seed: 604 + q });
            const mx = px + pw / 2, my = py + ph2 / 2, s6 = pw * 0.16;
            if (q === 0) V.fill(V.ellipsePts(mx, my, s6, s6 * 0.7, 10), { color: '#4a9ad8', alpha: 0.8 * ca, flat: true, seed: 610 }); // jelly
            if (q === 1) {
              V.ink(V.arcPts(mx, my, s6 * 1.2, s6 * 1.2, 0, Math.PI * 2, 14), { w: 1.2, color: '#5a5068', alpha: 0.8 * ca, closed: true, seed: 611 });
              for (let g8 = 0; g8 < 6; g8++) {
                const aa = g8 * Math.PI / 3;
                V.ink([[mx + Math.cos(aa) * s6 * 1.2, my + Math.sin(aa) * s6 * 1.2], [mx + Math.cos(aa) * s6 * 1.7, my + Math.sin(aa) * s6 * 1.7]], { w: 1, color: '#5a5068', alpha: 0.8 * ca, seed: 612 + g8 });
              }
            } // gear
            if (q === 2) V.fill([[mx - s6, my + s6 * 0.8], [mx + s6, my + s6 * 0.8], [mx, my - s6]], { color: '#e060a8', alpha: 0.8 * ca, flat: true, seed: 613 }); // tent
            if (q === 3) V.fill([[mx - s6, my - s6 * 0.8], [mx + s6, my - s6 * 0.8], [mx + s6, my + s6 * 0.8], [mx - s6, my + s6 * 0.8]], { color: '#f0c04a', alpha: 0.85 * ca, flat: true, seed: 614 }); // book
            if (q === 4) V.ink(V.arcPts(mx, my + s6 * 0.4, s6 * 1.4, s6 * 0.7, Math.PI, Math.PI * 2, 12), { w: 1.4, color: '#3aa88a', alpha: 0.85 * ca, seed: 615, smooth: true }); // loop
            if (q === 5) {
              V.dot(mx, my, s6 * 0.7, '#ffcf9a', { alpha: 0.9 * ca, seed: 616 });
              for (let g8 = 0; g8 < 5; g8++) {
                const aa = g8 * Math.PI * 2 / 5 + 0.4;
                V.ink([[mx + Math.cos(aa) * s6, my + Math.sin(aa) * s6], [mx + Math.cos(aa) * s6 * 1.5, my + Math.sin(aa) * s6 * 1.5]], { w: 1, color: '#e8a060', alpha: 0.8 * ca, seed: 617 + g8 });
              }
            } // sun
          }
        } else if (cd.proc === 'sound') {
          // audio timeline card: score/sfx bars over a VO bed
          V.fill([[-iw / 2, -ih / 2], [iw / 2, -ih / 2], [iw / 2, ih / 2], [-iw / 2, ih / 2]], { color: '#1c1830', alpha: 0.95 * ca, flat: true, seed: 620 });
          for (let q = 0; q < 36; q++) {
            const hx = -iw / 2 + 12 + q * ((iw - 24) / 36), bw = (iw - 24) / 36 - 3;
            const hh = (0.15 + V.hash(q * 3.3) * 0.85) * (ih * 0.36) * (0.5 + 0.5 * Math.sin(q * 0.55));
            V.fill([[hx, ih * 0.06 - hh], [hx + bw, ih * 0.06 - hh], [hx + bw, ih * 0.06], [hx, ih * 0.06]], { color: '#3ad8c8', alpha: 0.85 * ca, flat: true, seed: 621 + q });
            const hl = (0.15 + V.hash(q * 5.1 + 9) * 0.8) * (ih * 0.3) * (0.5 + 0.5 * Math.sin(q * 0.7 + 2));
            V.fill([[hx, ih * 0.06], [hx + bw, ih * 0.06], [hx + bw, ih * 0.06 + hl], [hx, ih * 0.06 + hl]], { color: '#7aa8e8', alpha: 0.7 * ca, flat: true, seed: 622 + q });
          }
          V.text('VO · Kokoro bm_george', 0, ih * 0.3, 13, { font: CN, color: '#9a94a8', align: 'center', alpha: 0.8 * ca });
        }
        V.text(cd.cap, 0, ih / 2 + 20, 22, { font: CN, weight: 'bold', color: '#3a3448', align: 'center', alpha: ca });
        V.text(cd.sub, 0, ih / 2 + 40, 14, { font: 'Caveat', color: '#8a8098', align: 'center', alpha: 0.85 * ca });
        V.pop();
      }
      // safety fade so the film always ends on clean black
      if (u >= 50.2) {
        const fa = E.io2(V.prog(u, 50.2, 0.8));
        if (fa > 0.01) V.with2d((ctx) => {
          ctx.fillStyle = '#000';
          ctx.globalAlpha = fa;
          ctx.fillRect(0, -120, V.W + 900, V.H + 240);
          ctx.globalAlpha = 1;
        });
      }
    }

    V.vignette({ amt: inExterior ? 0.3 : 0.38 - 0.12 * morning, color: inExterior ? '20,14,34' : '26,18,40' });
    V.grain({ amt: 0.12, mode: 'multiply' });
  };
})();
