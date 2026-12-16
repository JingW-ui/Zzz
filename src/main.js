/* main.js — page lifecycle, scene dispatcher, eyelid-blink transitions. Rendering is a pure function of film time t: window.renderAt(t)
 * A scene is  V.scenes.<id> = { init?(), draw(t, u, meta), noHud?, hudStyle?(u, meta) }
 *   t = film seconds, u = t - meta.t0 (scene-local). draw() may be called with u in [-0.5, dur+0.5] because transitions overlap neighbours.
 */
(function () {
  const HALF = 0.5; // blink transition window (s) around each scene boundary
  const E = V.E;
  V.TL = null;
  V.noTransitions = /notrans/.test(location.search); // index.html?notrans=1 -> never composite transitions (clean stills)

  function resetState() {
    V.resetBrush();
    V.mReset();
    V.pending = false;
    blendMode(BLEND);
    noTint();
    brush.noStroke();
  }

  function drawScene(i, t) {
    const meta = V.TL.scenes[i];
    const sc = V.scenes[meta.id];
    resetState();
    const u = t - meta.t0;
    background(0);
    if (sc && sc.draw) {
      const cam = sc.cam ? sc.cam(t, u, meta) : null;
      // music/beat-reactive camera: a C2 scale bump across scene boundaries and a tiny
      // damped vertical dip on strong musical hits (features.json, mkfeatures.py)
      const pz = V.crossPulse(t);
      const dip = V.hitPulse(t) * 1.8;
      V.cam = cam ? { x: cam.x, y: cam.y + dip, z: cam.z * (1 + pz) } : { x: 960, y: 540, z: 1 };
      V.push();
      if (cam) {
        V.translate(960, 540);
        V.scale(V.cam.z, V.cam.z);
        V.translate(-cam.x, -V.cam.y);
      } else if (pz > 0.0001) {
        V.translate(960, 540);
        V.scale(1 + pz, 1 + pz);
        V.translate(-960, -540);
      }
      sc.draw(t, u, meta);
      V.pop();
      V.cam = { x: 960, y: 540, z: 1 };
    } else {
      V.bg('#0e1524');
      V.text(`${meta.id}  (not built yet)`, 960, 500, 64, { color: '#8fa3c8', align: 'center', baseline: 'middle', font: 'Caveat', weight: 'bold' });
    }
    V.flush();
    resetState();
    V.hud(u, meta);
    V.subs(t);
    V.flush();
  }

  // ---- offline audio features (mkfeatures.py -> features.json): deterministic
  // music-reactive helpers. All decay with clean exponentials so frames stay pure.
  V.envAt = function (t) {
    const F = V.FEATS;
    if (!F || !F.env) return 0.5;
    const i = V.clamp(Math.floor(t * F.fps), 0, F.env.length - 1);
    return F.env[i];
  };
  V._lastIdx = function (arr, t) {
    let lo = 0, hi = arr.length - 1, k = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (arr[m] <= t) { k = m; lo = m + 1; } else hi = m - 1; }
    return k;
  };
  V.beatPulse = function (t, decay = 0.4) {
    const F = V.FEATS;
    if (!F || !F.beats || !F.beats.length) return 0;
    const k = V._lastIdx(F.beats, t);
    if (k < 0) return 0;
    const dt = t - F.beats[k];
    if (dt > decay) return 0;
    return Math.exp((-dt / decay) * 3.2);
  };
  V.hitPulse = function (t, decay = 0.45) {
    const F = V.FEATS;
    if (!F || !F.hits || !F.hits.length) return 0;
    const k = V._lastIdx(F.hits, t);
    if (k < 0) return 0;
    const dt = t - F.hits[k];
    if (dt > decay) return 0;
    return Math.exp((-dt / decay) * 3.0);
  };
  V.crossPulse = function (t) {
    // C2-continuous scale bump around every scene boundary (borrowed from the
    // pelican museum-scroll camera: a s^4 window, <=0.6% — felt, not seen)
    const sc = V.TL ? V.TL.scenes : [];
    for (const s of sc) {
      for (const b of [s.t0, s.t1]) {
        const dt = t - b;
        if (dt > -0.24 && dt < 0.36) {
          const q = Math.sin(Math.PI * ((dt + 0.24) / 0.6));
          const q2 = q * q;
          return 0.006 * q2 * q2;
        }
      }
    }
    return 0;
  };

  // copy the WEBGL canvas into a persistent 2D canvas (get() would leak a texture per call)
  const snaps = [];
  V.snapshot = function (i) {
    if (!snaps[i]) {
      const cv = document.createElement('canvas');
      cv.width = V.W; cv.height = V.H;
      snaps[i] = { canvas: cv };
    }
    const c = snaps[i].canvas.getContext('2d');
    c.clearRect(0, 0, V.W, V.H);
    c.drawImage(drawingContext.canvas, 0, 0, V.W, V.H);
    return snaps[i];
  };

  V.frame = function (t) {
    V.T = t;
    V.tick = Math.floor(t * 12);
    const sc = V.TL.scenes;
    let i = sc.findIndex((s) => t >= s.t0 && t < s.t1);
    if (i < 0) i = t < 0 ? 0 : sc.length - 1;
    let tr = null;
    if (i < sc.length - 1 && t >= sc[i].t1 - HALF) tr = { a: i, b: i + 1, p: (t - (sc[i].t1 - HALF)) / (2 * HALF) };
    else if (i > 0 && t < sc[i].t0 + HALF) tr = { a: i - 1, b: i, p: (t - (sc[i].t0 - HALF)) / (2 * HALF) };
    if (!tr || V.noTransitions) {
      drawScene(i, t);
      return;
    }
    drawScene(tr.a, t);
    const snapA = V.snapshot(0);
    drawScene(tr.b, t);
    const snapB = V.snapshot(1);
    V.transition(snapA, snapB, tr.p, sc[tr.a], sc[tr.b]);
    V.flush();
  };

  // transition dispatch: type comes from the incoming scene (meta.trans, default blink)
  V.transFn = {};
  V.transition = function (A, B, p, mA, mB) {
    const fn = V.transFn[(mB && mB.trans) || 'blink'] || V.transBlink;
    fn(A, B, p, mA, mB);
  };

  /** eyelid-blink transition: A closes its eyes, B opens them; a few z's float while shut. */
  V.transBlink = function (A, B, p) {
    const cur = p < 0.5 ? A : B;
    V.with2d((ctx) => {
      ctx.drawImage(cur.canvas, 0, 0);
    });
    const cov = p < 0.5 ? E.io2(V.clamp(p / 0.5)) : 1 - E.io3(V.clamp((p - 0.5) / 0.5));
    if (cov > 0.003) {
      V.with2d((ctx) => {
        const mid = V.H / 2, sag = 74, lift = 96;
        const amt = cov * (mid + lift);
        ctx.fillStyle = '#04060d';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(0, amt - lift);
        ctx.quadraticCurveTo(V.W / 2, amt + sag, V.W, amt - lift);
        ctx.lineTo(V.W, 0); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, V.H); ctx.lineTo(0, V.H - amt + lift);
        ctx.quadraticCurveTo(V.W / 2, V.H - amt - sag, V.W, V.H - amt + lift);
        ctx.lineTo(V.W, V.H); ctx.closePath(); ctx.fill();
        ctx.filter = 'blur(9px)';
        ctx.strokeStyle = 'rgba(46,74,120,0.4)'; ctx.lineWidth = 14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, amt - lift + 16); ctx.quadraticCurveTo(V.W / 2, amt + sag + 14, V.W, amt - lift + 16); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, V.H - amt + lift - 16); ctx.quadraticCurveTo(V.W / 2, V.H - amt - sag - 14, V.W, V.H - amt + lift - 16); ctx.stroke();
        ctx.filter = 'none';
      });
    }
    const za = V.clamp(1 - Math.abs(p - 0.5) * 6);
    if (za > 0.01) {
      for (let k = 0; k < 3; k++) {
        const q = V.fract(p * 1.8 + k * 0.26);
        V.text('z', 960 + (k - 1) * 64 + q * 12, 520 - q * 100, 42 + k * 16, {
          font: 'Caveat', weight: 'bold', color: '#a9c4ea', align: 'center',
          alpha: za * (1 - q) * 0.9, rot: (k - 1) * 0.14,
        });
      }
    }
  };

  /** sink: a wavy waterline sweeps down - A above, B below (into dream1). */
  V.transSink = function (A, B, p) {
    const y = -120 + E.out3(p) * (V.H + 280); // fast sweep: most of the move in the first half
    V.with2d((ctx) => { ctx.drawImage(B.canvas, 0, 0); });
    V.with2d((ctx) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let x = 0; x <= V.W; x += 48) ctx.lineTo(x, y + Math.sin(x * 0.02 + p * 6) * 16);
      ctx.lineTo(V.W, -200); ctx.lineTo(0, -200); ctx.closePath();
      ctx.clip();
      ctx.drawImage(A.canvas, 0, 0);
      ctx.restore();
      ctx.strokeStyle = 'rgba(200,235,255,0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (let x = 0; x <= V.W; x += 48) {
        const yy = y + Math.sin(x * 0.02 + p * 6) * 16;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(200,235,255,0.5)';
      for (let q = 0; q < 10; q++) {
        const bx = (q / 10) * V.W + Math.sin(q * 9 + p * 8) * 40;
        ctx.beginPath(); ctx.arc(bx, y - 14 - (q % 3) * 16, 4 + (q % 3) * 3, 0, 6.283); ctx.fill();
      }
    });
  };

  /** spiral: the next dream is revealed through a rotating vortex iris. */
  V.transSpiral = function (A, B, p) {
    const r = E.io2(p) * 1350;
    V.with2d((ctx) => {
      ctx.fillStyle = '#060d1c';
      ctx.fillRect(0, 0, V.W, V.H);
      ctx.save();
      ctx.beginPath(); ctx.arc(960, 540, r, 0, 6.283); ctx.clip();
      ctx.translate(960, 540);
      ctx.rotate(E.io2(p) * 1.4 - 0.7);
      ctx.scale(0.75 + E.io2(p) * 0.25, 0.75 + E.io2(p) * 0.25);
      ctx.translate(-960, -540);
      ctx.drawImage(B.canvas, 0, 0);
      ctx.restore();
      ctx.strokeStyle = 'rgba(143,216,200,0.5)';
      ctx.lineWidth = 4;
      for (let q = 0; q < 3; q++) {
        ctx.beginPath();
        const a0 = p * 5 + q * 2.09;
        for (let k = 0; k <= 24; k++) {
          const rr = r * (1 - (k / 24) * 0.35);
          const aa = a0 + (k / 24) * 2.2;
          const px = 960 + Math.cos(aa) * rr, py = 540 + Math.sin(aa) * rr;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    });
  };

  /** glitch: RGB tear slices - the dream malfunctions (into dream3). */
  V.transGlitch = function (A, B, p) {
    const bands = 9;
    V.with2d((ctx) => {
      for (let i = 0; i < bands; i++) {
        const bh = V.H / bands;
        const h = V.hash(i * 17.3 + Math.floor(p * 14));
        const src = (h > 0.45 + p * 0.3) ? B.canvas : A.canvas;
        const xoff = (V.hash(i * 5.1 + Math.floor(p * 12)) - 0.5) * 130 * (1 - Math.abs(p - 0.5) * 1.2);
        const sy = i * bh + (h - 0.5) * 10;
        ctx.drawImage(src, 0, sy, V.W, bh, xoff, i * bh, V.W, bh);
      }
      const fl = Math.sin(p * Math.PI);
      if (fl > 0.1) {
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = 'rgba(255,60,90,' + (0.16 * fl).toFixed(3) + ')';
        ctx.fillRect(-8, 0, V.W, V.H);
        ctx.fillStyle = 'rgba(60,200,255,' + (0.16 * fl).toFixed(3) + ')';
        ctx.fillRect(8, 0, V.W, V.H);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(8,4,16,' + (0.25 * fl).toFixed(3) + ')';
        ctx.fillRect(0, 0, V.W, V.H);
      }
    });
  };

  /** flash: white-gold burst with rays (break-free into dream4). */
  V.transFlash = function (A, B, p) {
    const cur = p < 0.5 ? A : B;
    V.with2d((ctx) => { ctx.drawImage(cur.canvas, 0, 0); });
    const fl = Math.sin(p * Math.PI);
    V.with2d((ctx) => {
      const g = ctx.createRadialGradient(960, 540, 30, 960, 540, 1250);
      g.addColorStop(0, 'rgba(255,246,220,' + (0.95 * fl).toFixed(3) + ')');
      g.addColorStop(0.55, 'rgba(255,217,138,' + (0.55 * fl).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,217,138,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, V.W, V.H);
      ctx.strokeStyle = 'rgba(255,238,200,' + (0.6 * fl).toFixed(3) + ')';
      ctx.lineWidth = 3;
      ctx.save();
      ctx.translate(960, 540);
      ctx.rotate(p * 0.8);
      for (let q = 0; q < 12; q++) {
        ctx.rotate(0.524);
        ctx.beginPath(); ctx.moveTo(180, 0); ctx.lineTo(700 + (q % 3) * 120, 0); ctx.stroke();
      }
      ctx.restore();
    });
  };

  /** page: a giant page sweeps across (out of dream4's book). */
  V.transPage = function (A, B, p) {
    const cur = p < 0.5 ? A : B;
    V.with2d((ctx) => { ctx.drawImage(cur.canvas, 0, 0); });
    const e = E.io2(p);
    const edge = -260 + e * (V.W + 520);
    V.with2d((ctx) => {
      ctx.fillStyle = '#f6f1e2';
      ctx.beginPath();
      ctx.moveTo(edge - 620, -80);
      ctx.lineTo(edge, -80);
      ctx.quadraticCurveTo(edge - 90, V.H / 2, edge, V.H + 80);
      ctx.lineTo(edge - 620, V.H + 80);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,68,136,0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(edge, -80);
      ctx.quadraticCurveTo(edge - 90, V.H / 2, edge, V.H + 80);
      ctx.stroke();
      ctx.fillStyle = 'rgba(20,12,40,0.25)';
      ctx.beginPath();
      ctx.moveTo(edge, -80);
      ctx.quadraticCurveTo(edge + 70, V.H / 2, edge, V.H + 80);
      ctx.lineTo(edge + 130, V.H + 80);
      ctx.quadraticCurveTo(edge + 40, V.H / 2, edge + 60, -80);
      ctx.closePath();
      ctx.fill();
      for (let q = 0; q < 3; q++) {
        ctx.strokeStyle = 'rgba(138,122,154,0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(edge - 460, 260 + q * 150);
        ctx.lineTo(edge - 180, 252 + q * 150);
        ctx.stroke();
      }
    });
  };

  /** shock: alarm shockwave rings + hard white swap (into wakeup). */
  V.transShock = function (A, B, p) {
    const cur = p < 0.5 ? A : B;
    V.with2d((ctx) => { ctx.drawImage(cur.canvas, 0, 0); });
    const fl = Math.sin(p * Math.PI);
    V.with2d((ctx) => {
      for (let q = 0; q < 3; q++) {
        const r = 60 + ((p * 3 + q * 0.33) % 1) * 1400;
        ctx.strokeStyle = 'rgba(255,120,90,' + (0.6 * (1 - r / 1460)).toFixed(3) + ')';
        ctx.lineWidth = 5 - q;
        ctx.beginPath(); ctx.arc(1300, 700, r, 0, 6.283); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,246,220,' + (0.75 * fl * fl).toFixed(3) + ')';
      ctx.fillRect(0, 0, V.W, V.H);
    });
  };

  // register the transition renderers
  V.transFn.blink = V.transBlink;
  V.transFn.sink = V.transSink;
  V.transFn.spiral = V.transSpiral;
  V.transFn.glitch = V.transGlitch;
  V.transFn.flash = V.transFlash;
  V.transFn.page = V.transPage;
  V.transFn.shock = V.transShock;

  async function loadScript(src) {
    await new Promise((res) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = () => res(); // missing scene file -> placeholder
      document.head.appendChild(s);
    });
  }

  async function setup() {
    pixelDensity(1);
    createCanvas(V.W, V.H, WEBGL).parent('stage');
    noLoop();
    V.initBrushes();
    V.TL = await (await fetch('timeline.json')).json();
    V.SUBS = await (await fetch('subs.json')).json();
    try { V.FEATS = await (await fetch('features.json')).json(); } catch (e) { V.FEATS = null; }
    // preload fonts for every string we will draw (LXGW WenKai ships as unicode-range subsets;
    // canvas text needs them ready or first frames fall back)
    try {
      const want =
      V.SUBS.map((s) => (s.en || '') + (s.cn || '')).join('') +
      'Zzz: A Sleepy Adventure z 0123456789 NO.' +
      V.TL.scenes.map((s) => {
        const st = s.stage || {};
        return [st.code, st.label].filter(Boolean).join('');
      }).join('');
      await Promise.race([
        Promise.all([
          document.fonts.load('bold 40px "LXGW WenKai"', want),
          document.fonts.load('40px "LXGW WenKai"', want),
          document.fonts.load('bold 40px Caveat', want),
          document.fonts.ready,
        ]),
        new Promise((r) => setTimeout(r, 6000)),
      ]);
    } catch (e) {
      console.log('font preload skipped: ' + e);
    }
    for (const s of V.TL.scenes) await loadScript(`/src/scenes/${s.id}.js`);
    for (const s of V.TL.scenes) if (V.scenes[s.id] && V.scenes[s.id].init) await V.scenes[s.id].init(s);
    window.__ready = true;
  }

  function draw() {
    translate(-width / 2, -height / 2);
    window.__lastError = null;
    try {
      V.frame(window.__T || 0);
    } catch (e) {
      window.__lastError = (e && e.stack) || String(e);
      console.error('frame error at t=' + (window.__T || 0) + ': ' + window.__lastError);
    }
  }
  window.setup = setup;
  window.draw = draw;
  // scenes may define async prepare(t, meta) (heavy assets) — called for every scene visible at t (incl. transition overlap)
  async function prepareFor(t) {
    for (const m of V.TL.scenes) {
      if (t >= m.t0 - 0.6 && t <= m.t1 + 0.6) {
        const sc = V.scenes[m.id];
        if (sc && sc.prepare) await sc.prepare(t, m);
      }
    }
  }
  let warmed = false;
  window.renderAt = async (t) => {
    window.__T = t;
    await prepareFor(t);
    if (!warmed) {
      // p5.brush drops the very first fill of a page (lazy init) -> render one throw-away frame first
      warmed = true;
      await redraw();
    }
    await redraw();
  };
})();
