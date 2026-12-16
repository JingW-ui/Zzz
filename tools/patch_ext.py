# one-shot patch: rewrite wakeup exterior block (vanishing-point campus) — run once, then delete
p = 'src/scenes/wakeup.js'
s = open(p, encoding='utf-8').read()
start = s.index("    } else {\n      // ================================================== EXTERIOR")
end = s.index("\n\n    // white-flash cut")
new_block = '''    } else {
      // ================================================== EXTERIOR (12.8-24)
      // depth composition: a campus road running to a vanishing point, ginkgo trees lining
      // it big-to-small, dorm + teaching buildings near-to-far, the sun rising from the far
      // end. Zzz is a tiny dot on his balcony, where colorful laundry hangs.
      const rise = E.io2(V.prog(u, 12.9, 2.8)); // the sun climbs out from behind the far blocks
      const camA = E.io2(V.prog(u, 12.8, 0.5));
      // morning sky
      V.gradient([[0, '#5a4a78'], [0.4, '#a8787a'], [0.72, '#ffcf9a'], [1, '#ffe2b8']], 90, [0, -120, V.W + 900, 1320]);
      // the sun rising AT the vanishing point, from behind the far teaching block
      const sy = 390 - rise * 74;
      V.blit(glow('sun', 'rgba(255,207,154,A)'), 960 - 200, sy - 200, 400, 400, { alpha: 0.8, blend: 'screen' });
      V.dot(960, sy, 46, C.sun, { alpha: 0.95, seed: 310 });
      const farA = 0.5 * camA;
      V.fill([[636, 556], [780, 556], [780, 648], [636, 648]], { color: '#6a5a80', alpha: farA, flat: true, seed: 312 });
      V.fill([[1128, 528], [1236, 528], [1236, 648], [1128, 648]], { color: '#6a5a80', alpha: farA, flat: true, seed: 313 });
      V.fill([[905, 590], [1015, 590], [1015, 648], [905, 648]], { color: '#6a5a80', alpha: farA, flat: true, seed: 314 });
      // warm haze band at the horizon
      V.with2d((ctx) => {
        const g = ctx.createLinearGradient(0, 560, 0, 700);
        g.addColorStop(0, 'rgba(255,207,154,0)');
        g.addColorStop(0.6, `rgba(255,207,154,${0.4 * camA})`);
        g.addColorStop(1, 'rgba(255,207,154,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 560, V.W + 900, 140);
      });
      // mid teaching building
      V.fill([[850, 400], [1090, 400], [1090, 648], [850, 648]], { color: '#5a4c6e', alpha: 0.85 * camA, flat: true, seed: 315 });
      V.fill([[842, 386], [1098, 386], [1098, 404], [842, 404]], { color: '#6a5c80', alpha: 0.9 * camA, flat: true, seed: 316 });
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
        V.dot(878 + c * 40, 428 + r * 48, 5, '#e8d8b8', { alpha: (V.hash(c * 7.3 + r * 3.1) < 0.4 ? 0.75 : 0.3) * camA, seed: 317 + r * 5 + c });
      }
      // dorm 2 (right, slightly nearer)
      V.fill([[1180, 300], [1580, 300], [1580, 648], [1180, 648]], { color: '#524464', alpha: 0.92 * camA, flat: true, seed: 318 });
      V.fill([[1172, 286], [1588, 286], [1588, 306], [1172, 306]], { color: '#62547a', alpha: 0.9 * camA, flat: true, seed: 319 });
      // campus ground + the road to the vanishing point
      V.fill([[0, 648], [2340, 648], [2340, 1080], [0, 1080]], { color: '#7a8a62', alpha: 0.9 * camA, flat: true, seed: 320 });
      V.fill([[640, 1080], [930, 652], [990, 652], [1280, 1080]], { color: '#d8b890', alpha: 0.85 * camA, flat: true, seed: 321 });
      V.ink([[930, 652], [640, 1080]], { w: 2, color: '#b89868', alpha: 0.7 * camA, seed: 322, taper: [30, 30] });
      V.ink([[990, 652], [1280, 1080]], { w: 2, color: '#b89868', alpha: 0.7 * camA, seed: 323, taper: [30, 30] });
      // his dorm (near-left): balcony grid + colorful laundry + HIS dot
      V.fill([[60, 230], [700, 230], [700, 648], [60, 648]], { color: '#4a3c5c', alpha: 0.98 * camA, flat: true, seed: 324 });
      V.fill([[50, 216], [710, 216], [710, 246], [50, 246]], { color: '#5a4a72', alpha: 1 * camA, flat: true, seed: 325 });
      const LAU = ['#e060a8', '#3ad8c8', '#ffd98a', '#7aa8e8', '#e8684a'];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
        const cx3 = 92 + c * 118, cy3 = 262 + r * 122;
        const heroCell = (c === 2 && r === 1);
        V.fill([[cx3, cy3], [cx3 + 100, cy3], [cx3 + 100, cy3 + 100], [cx3, cy3 + 100]], { color: '#241e3a', alpha: 0.95 * camA, flat: true, seed: 330 + r * 5 + c });
        if (heroCell) V.blit(glow('dot', 'rgba(255,207,154,A)'), cx3 - 20, cy3 - 20, 140, 140, { alpha: 0.34 * camA, blend: 'screen' });
        for (let q = 0; q < 4; q++) {
          V.ink([[cx3 + 14 + q * 24, cy3 + 78], [cx3 + 14 + q * 24, cy3 + 96]], { w: 2, color: '#1c1628', alpha: 0.9 * camA, seed: 331 + r * 5 + c * 4 + q });
        }
        V.ink([[cx3 + 6, cy3 + 76], [cx3 + 94, cy3 + 76]], { w: 2.4, color: '#1c1628', alpha: 0.9 * camA, seed: 332 + r * 5 + c });
        // colorful laundry on a few rails (swaying)
        if ((r * 5 + c) % 3 === 1) {
          for (let q = 0; q < 3; q++) {
            const lx = cx3 + 22 + q * 24, sway = Math.sin(t * 2 + r + c + q) * 0.1;
            V.push();
            V.translate(lx, cy3 + 66);
            V.rotate(sway);
            V.fill([[-5, 0], [5, 0], [5, 12], [-5, 12]], { color: LAU[(r * 5 + c + q) % 5], alpha: 0.9 * camA, flat: true, seed: 333 + r * 5 + c * 3 + q });
            V.pop();
          }
        }
        // HIS dot — a tiny morning person on balcony (2,1)
        if (heroCell) {
          const px = cx3 + 50, py = cy3 + 62;
          const brush = u >= 13.5 && u < 15.5;
          const stretch = u >= 16.0 && u < 17.3;
          V.fill([[px - 4, py - 2], [px + 4, py - 2], [px + 4, py + 10], [px - 4, py + 10]], { color: '#5a6aa8', alpha: camA, flat: true, seed: 340 });
          V.dot(px, py - 8, 4.2, '#f2d8b8', { alpha: camA, seed: 341 });
          if (stretch) {
            V.ink([[px - 4, py], [px - 10, py - 10]], { w: 1.6, color: '#5a6aa8', alpha: camA, seed: 342 });
            V.ink([[px + 4, py], [px + 10, py - 10]], { w: 1.6, color: '#5a6aa8', alpha: camA, seed: 343 });
          }
          if (brush) {
            for (let q = 0; q < 3; q++) {
              const fq = V.fract(u * 1.5 + q * 0.3);
              V.dot(px + 5 + q * 4, py - 14 - fq * 10, 2.4 + fq * 2, '#ffffff', { alpha: 0.85 * (1 - fq) * camA, seed: 344 + q });
            }
          }
        }
      }
      // dorm 2 laundry
      for (const [lx, ly, k] of [[1258, 420, 0], [1382, 522, 2]]) {
        V.push();
        V.translate(lx, ly);
        V.rotate(Math.sin(t * 2 + k) * 0.1);
        V.fill([[-5, 0], [5, 0], [5, 11], [-5, 11]], { color: LAU[k], alpha: 0.85 * camA, flat: true, seed: 345 + k });
        V.pop();
      }
      // ginkgo trees lining the road, far to near (small to big)
      const TREES = [
        [845, 718, 0.38], [1075, 718, 0.38], [770, 728, 0.47], [1150, 728, 0.47],
        [680, 742, 0.58], [1240, 742, 0.58], [575, 762, 0.72], [1345, 762, 0.72],
        [450, 790, 0.9], [1470, 790, 0.9], [300, 825, 1.15], [1620, 825, 1.15],
        [130, 880, 1.5], [1790, 880, 1.5],
      ];
      for (const [tx2, ty2, s2] of TREES) {
        V.ink([[tx2, ty2], [tx2 - 4 * s2, ty2 - 62 * s2]], { w: 6 * s2 + 2, color: '#5a4030', alpha: 0.95 * camA, seed: tx2, taper: [10, 4] });
        const cy2 = ty2 - 84 * s2;
        V.fill(V.ellipsePts(tx2 - 10 * s2, cy2, 40 * s2, 26 * s2, 12), { color: C.gink[0], alpha: 0.95 * camA, flat: true, seed: 350 + tx2, smooth: true });
        V.fill(V.ellipsePts(tx2 + 16 * s2, cy2 - 14 * s2, 34 * s2, 22 * s2, 12), { color: C.gink[1], alpha: 0.95 * camA, flat: true, seed: 351 + tx2, smooth: true });
        V.fill(V.ellipsePts(tx2 + 2 * s2, cy2 - 34 * s2, 26 * s2, 16 * s2, 10), { color: C.gink[2], alpha: 0.9 * camA, flat: true, seed: 352 + tx2, smooth: true });
        if (s2 > 0.6) {
          for (let q = 0; q < 3; q++) {
            V.dot(tx2 + (V.hash(tx2 + q) - 0.5) * 60 * s2, cy2 - V.hash(tx2 + q * 2) * 30 * s2, 2.6 * s2, '#f4d474', { alpha: 0.8 * camA, seed: 353 + tx2 + q });
          }
        }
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
    }'''
helper = "  const h3v = (a, b) => V.hash(a * 7.3 + b * 3.1);\n  SC = (V.scenes.wakeup = {});"
s = s.replace("  SC = (V.scenes.wakeup = {});", helper, 1)
s = s[:start] + new_block + s[end:]
open(p, 'w', encoding='utf-8').write(s)
print('exterior block replaced OK')
