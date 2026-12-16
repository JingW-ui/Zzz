/* hud.js — per-scene HUD: sleep-stage indicator (top-left) + knowledge card (bottom-right) + burned-in Chinese subtitles.
 * main.js calls V.hud(u, meta) after each scene's draw(), then V.subs(t) globally.
 * timeline.json per scene: stage: { code, label, waveHz, color, bg }, card: { no, title, sub, note }.
 * A scene may set noHud = true to suppress, or hudStyle(u, meta) to tweak later.
 */
(function () {
  const E = V.E;
  const CN = 'LXGW WenKai,KaiTi';

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /** top-left sleep stage pill: code + label + a little animated EEG wave. */
  V.hudStage = function (u, meta) {
    const st = meta.stage;
    if (!st) return;
    const p = V.prog(u, 0.1, 0.5);
    if (p <= 0) return;
    const pop = E.outBack(p, 1.8), a = V.clamp(p * 3);
    const codeW = V.textW(st.code, 46, { font: 'Caveat', weight: 'bold' });
    const labelW = V.textW(st.label, 25, { font: CN, weight: 'bold' });
    const waveW = 200, pad = 24;
    const W = pad + Math.max(codeW, labelW) + 30 + waveW + pad, H = 88;
    const x0 = 52, y0 = 44;
    V.with2d((ctx) => {
      ctx.globalAlpha = a * 0.9;
      roundRect(ctx, x0, y0, W, H, 26);
      ctx.fillStyle = st.bg || 'rgba(10,20,40,0.72)';
      ctx.fill();
      ctx.globalAlpha = a * 0.45;
      ctx.strokeStyle = st.color; ctx.lineWidth = 2;
      ctx.stroke();
      // EEG-ish wave, frequency by stage
      const wx = x0 + W - waveW - pad, wy = y0 + H / 2, amp = 14, spd = st.waveHz || 5;
      ctx.globalAlpha = a * 0.9;
      ctx.strokeStyle = st.color; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 56; i++) {
        const q = i / 56, xx = wx + q * waveW;
        const env = 0.3 + 0.7 * Math.abs(Math.sin(q * 9 + u * 0.8));
        const yy = wy + Math.sin(q * spd * 2.2 + u * spd) * amp * env;
        i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
      }
      ctx.stroke();
    });
    V.push();
    V.translate(x0 + pad, y0 + H / 2);
    V.scale(0.6 + 0.4 * pop);
    V.text(st.code, 0, -11, 44, { font: 'Caveat', weight: 'bold', color: st.color, baseline: 'middle', alpha: a });
    V.text(st.label, 0, 22, 25, { font: CN, weight: 'bold', color: '#e8ecf6', baseline: 'middle', alpha: a });
    V.pop();
  };

  V.hud = function (u, meta) {
    if (!meta || meta.hud === false) return;
    const sc = V.scenes[meta.id] || {};
    if (sc.noHud) return;
    V.hudStage(u, meta);
  };

  /** burned-in bilingual subtitles — kinetic karaoke edition (per pelican-6000's lyric
   *  choreography, restrained): English words surface one-by-one in sync with the voice
   *  (proportional timing across the card window), keywords glow gold, the Chinese line
   *  reveals character-by-character behind the speech, and the whole card bounces a
   *  hair on the musical beat. Deterministic: only t and the precomputed features. */
  V.subs = function (t) {
    const arr = V.SUBS || [];
    let s = null;
    for (const x of arr) if (t >= x.start && t < x.end) { s = x; break; }
    if (!s || !s.en) return;
    const a = V.smooth(s.start, s.start + 0.22, t) * (1 - V.smooth(s.end - 0.28, s.end, t));
    if (a <= 0.01) return;

    // ---- word onsets: proportional to word length across the card window
    const words = String(s.en).split(' ');
    const totCh = words.reduce((c, w) => c + w.length, 0) || 1;
    let cum = 0;
    const t0s = words.map((w) => { const q = cum / totCh; cum += w.length; return s.start + q * (s.end - s.start); });
    const hero = (w) => /^(REM|NREM|REM\.?|N\d.*)$/.test(w) || /\d/.test(w);

    // English: wrap word arrays to at most 2 lines (shrink 46 -> 30 if needed)
    let size = 46;
    const maxW = 1560;
    const ENF = { font: 'Caveat', weight: 'bold' };
    const spW = V.textW(' ', size, ENF);
    const wrap = (sz) => {
      const lines = [];
      let cur = [], curW = 0;
      const sp = V.textW(' ', sz, ENF);
      for (let i = 0; i < words.length; i++) {
        const ww = V.textW(words[i], sz, ENF);
        const cand = curW ? curW + sp + ww : ww;
        if (cand > maxW && cur.length) { lines.push(cur); cur = [{ w: words[i], t0: t0s[i], ww }]; curW = ww; }
        else { cur.push({ w: words[i], t0: t0s[i], ww }); curW = cand; }
      }
      if (cur.length) lines.push(cur);
      return lines;
    };
    let enLines = wrap(size);
    while (enLines.length > 2 && size > 30) { size -= 3; enLines = wrap(size); }

    // Chinese: single line, shrink to fit
    let cnSize = 33;
    const cnW = V.textW(s.cn, cnSize, { font: CN, weight: 'bold' });
    if (cnW > maxW) cnSize = Math.max(21, (cnSize * maxW) / cnW);

    const cnBase = 1042;
    const enLH = size * 0.8;
    const enBase0 = cnBase - cnSize - 12;
    const shadow = { c: 'rgba(0,0,0,0.4)', x: 0, y: 3, b: 10 };

    // beat bounce: a hair of scale on each musical beat (features.json)
    const bp = 1 + 0.012 * V.beatPulse(t, 0.3);
    V.push();
    V.translate(960, 1030);
    V.scale(bp, bp);
    V.translate(-960, -1030);

    const n = enLines.length;
    enLines.forEach((ln, li) => {
      const lw = ln.reduce((c, x, j) => c + x.ww + (j ? spW : 0), 0);
      let x = 960 - lw / 2;
      const base = enBase0 - (n - 1 - li) * enLH;
      for (const item of ln) {
        const k = V.clamp((t - item.t0) / 0.16);
        const pop = E.out3(k);
        const isHero = hero(item.w);
        V.push();
        V.translate(x, base - (1 - pop) * 9);
        V.scale(0.94 + 0.06 * pop, 0.94 + 0.06 * pop);
        V.text(item.w, 0, 0, size, {
          font: 'Caveat', weight: 'bold', color: isHero ? '#ffd98a' : '#f7f3e4', alpha: a * (0.3 + 0.7 * pop),
          stroke: 'rgba(8,16,36,0.85)', strokeW: 6, shadow,
        });
        V.pop();
        x += item.ww + spW;
      }
    });

    // Chinese: characters reveal behind the speech progress
    const chars = [...s.cn];
    const cws = chars.map((c) => V.textW(c, cnSize, { font: CN, weight: 'bold' }));
    const cnTotal = cws.reduce((c, x) => c + x, 0);
    const p = V.clamp((t - s.start + 0.1) / Math.max(0.5, s.end - s.start));
    let cx = 960 - cnTotal / 2;
    chars.forEach((c, i) => {
      const ca = 0.28 + 0.72 * V.clamp((p * chars.length - i) * 1.4);
      V.text(c, cx, cnBase, cnSize, {
        font: CN, weight: 'bold', color: '#e9e2cf', alpha: a * ca,
        stroke: 'rgba(8,16,36,0.9)', strokeW: 5, shadow,
      });
      cx += cws[i];
    });
    V.pop();
  };
})();
