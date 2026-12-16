"""build_music.py — procedural soundtrack for Zzz: A Sleepy Adventure (48 kHz stereo)
-> audio/music.wav.  One calm pentatonic theme in C major / A minor, per-scene harmonic beds
and textures (water, bubbles, heartbeat, whirlpool fall, alarm bell). Deterministic (seeded).

Usage: python audio/build_music.py
"""
import json
import os

import numpy as np
import soundfile as sf
from scipy import signal

from dsp import (SR, Bus, bell, bp, echo, fade, lp, midi, musicbox, noise_burst,
                 pad, pluck, reverb, reverb_ir, riser, thud, tick, whoosh, mb)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, 'public', 'timeline.json'), encoding='utf-8'))
SC = {s['id']: s for s in TL['scenes']}
TOTAL = TL['duration']

M = Bus(TOTAL + 2.0)      # dry master
RV = Bus(TOTAL + 2.0)     # reverb send
IR = reverb_ir(dur=1.8, decay=2.6, pre=0.02, bright=0.35, seed=7)


def add_wet(x, t, gain=1.0, pan=0.0, send=0.4):
    M.add(x, t, gain, pan)
    RV.add(x, t, gain * send, pan)


def chords(sid, prog, every, gain=0.13, cutoff=900, a=1.2, pan_spread=0.55, octave=0):
    """long harmonic bed: one chord per `every` seconds across the scene."""
    t0, t1 = SC[sid]['t0'], SC[sid]['t1']
    k = 0
    t = t0
    while t < t1 - 0.6:
        ch = prog[k % len(prog)]
        dur = min(every + 0.8, t1 - t + 0.9)
        for j, n in enumerate(ch):
            f = midi(n + octave * 12)
            add_wet(pad(f, dur, a=a, r=1.4, cutoff=cutoff), t,
                    gain / len(ch) * (1.0 + 0.15 * ((j * 7) % 3)), pan=(j / max(1, len(ch) - 1) * 2 - 1) * pan_spread)
        k += 1
        t += every


def motif(sid, notes, every, gain=0.30, pan_cycle=True, t_off=0.0, dec=0.5):
    """sparse music-box melody: notes = midi numbers (or None to skip)."""
    t0, t1 = SC[sid]['t0'], SC[sid]['t1']
    k = 0
    t = t0 + t_off
    while t < t1 - 0.8:
        n = notes[k % len(notes)]
        if n is not None:
            f = midi(n)
            pan = ((k % 5) / 4 * 2 - 1) if pan_cycle else 0
            add_wet(echo(musicbox(f, 1.6), 0.24, fb=0.3, mix=0.3, n=3), t, gain * dec, pan, send=0.55)
        k += 1
        t += every


def water_bed(sid, f1=140, f2=850, rate=0.11, gain=0.11):
    """slowly breathing filtered noise — underwater feel."""
    t0, t1 = SC[sid]['t0'], SC[sid]['t1']
    dur = t1 - t0 + 1.5
    x = bp(np.random.default_rng(11).standard_normal(int(dur * SR)), f1, f2, 2)
    tt = np.arange(len(x)) / SR
    lfo = 0.55 + 0.45 * np.sin(2 * np.pi * rate * tt + 1.2) * np.sin(2 * np.pi * rate * 0.41 * tt + 0.4)
    y = lp(x * lfo, 900, 1)
    y = fade(y / (np.max(np.abs(y)) + 1e-9), 1.2, 1.2)
    M.add(y * gain, t0, 1.0)


def bubble(t, f0=320, f1=950, dur=0.14, gain=0.10, pan=0.0):
    x = np.arange(int(dur * SR)) / SR
    f = f0 + (f1 - f0) * (x / dur) ** 1.6
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / 0.07)
    add_wet(echo(fade(y * 0.5, 0.002, 0.03), 0.18, fb=0.4, mix=0.35, n=3), t, gain, pan)


def heartbeat():
    a = thud(dur=0.34, f=52) * 0.85
    b = thud(dur=0.30, f=47) * 0.55
    gap = np.zeros(int(0.30 * SR))
    return mb(a, np.concatenate([gap, b]))


def fall(dur, f0=2200, f1=110, gain=0.22, t=None, pan=0.0):
    add_wet(whoosh(dur, f0, f1, up=False) * 0.9, t, gain, pan)


# ======================================================================
# per-scene score
# ======================================================================
# 片头 0-20: warm curious — Cmaj7 / Am7 / Fmaj7 / Gsus4 + music box theme
chords('title', [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 60, 62, 67]],
       every=5.0, gain=0.15, cutoff=1100)
motif('title', [72, 76, 79, None, 74, 79, 81, None, 79, 76, 72, None], every=1.6, gain=0.30)

# 入睡过渡 20-45: darker, lower, thinning out; low swell into the first dream
chords('transition1', [[57, 60, 64, 67], [55, 59, 62, 67], [53, 57, 60, 64], [52, 55, 59, 62]],
       every=6.2, gain=0.13, cutoff=750, octave=-1)
motif('transition1', [76, None, 74, None, 72, None, 69, None], every=3.1, gain=0.22, dec=0.7)
add_wet(pad(midi(45), 7.5, a=3.0, r=2.0, cutoff=420), SC['transition1']['t1'] - 7.0, 0.20)  # sink swell

# 梦1 果冻湖 45-65: underwater — water bed, Am9 / Fmaj9 / Cmaj7 / Gsus, floating celesta, bubbles, whirlpool fall
d1 = SC['dream1']
water_bed('dream1')
chords('dream1', [[57, 64, 67, 71], [53, 60, 64, 69], [55, 62, 67, 71], [55, 59, 62, 67]],
       every=5.0, gain=0.16, cutoff=780)
motif('dream1', [81, 79, None, 76, None, 72, 74, None], every=2.0, gain=0.26, dec=0.75)
rng = np.random.default_rng(23)
for k in range(7):
    bt = d1['t0'] + 1.0 + rng.random() * 15
    if 15.5 < bt - d1['t0'] < 19.5:  # keep the fall section clear
        continue
    bubble(bt, f0=280 + rng.random() * 200, f1=700 + rng.random() * 500, gain=0.07 + rng.random() * 0.05,
           pan=rng.random() * 1.6 - 0.8)
fall(3.6, f0=2000, f1=110, gain=0.26, t=d1['t0'] + 14.6)                 # whirlpool pull-down
add_wet(pad(midi(33), 6.0, a=2.2, r=2.2, cutoff=300), d1['t0'] + 13.8, 0.24)  # deep swell
add_wet(whoosh(1.1, 350, 2600, up=True) * 0.6, d1['t1'] - 1.0, 0.16)     # blink out

# 梦2 深海修复厂 65-75: low drone + distant ticks (no percussion — quiet machine room)
chords('dream2', [[45, 52, 57, 64], [45, 52, 55, 62]], every=10.0, gain=0.13, cutoff=420, a=2.5, octave=-1)
for k, tt in enumerate([4.0, 7.5]):
    add_wet(tick(1400 + 300 * (k % 2)), SC['dream2']['t0'] + tt, 0.06, pan=(k % 2) * 1.2 - 0.6)
add_wet(whoosh(1.2, 200, 1800, up=True) * 0.45, SC['dream2']['t1'] - 1.1, 0.14)  # something weird begins

# 梦3 倒立马戏团 75-102: pluck chaos, the TEETH drops, colours drain, SILENCE + drone for paralysis
d3t0, d3t1 = SC['dream3']['t0'], SC['dream3']['t1']
scale = [69, 71, 72, 74, 76, 77, 79, 80]  # A minor w/ colour
r3 = np.random.default_rng(31)
step = 0.25  # 240 BPM 16ths at 60s/min -> busy circus
HOR0, HOR1 = d3t0 + 14.2, d3t0 + 25.4  # teeth/drain -> through the tesseract (no plucks)
t = d3t0 + 0.2
k = 0
while t < d3t1 - 1.6:
    if not (HOR0 - 0.2 < t < HOR1):
        if r3.random() < 0.72:
            n = scale[int(r3.integers(0, len(scale)))] + 12 * int(r3.integers(0, 2))
            add_wet(pluck(midi(n), dur=0.5, damp=0.995, bright=0.5, seed=k), t,
                    0.16 + 0.1 * r3.random(), pan=r3.random() * 1.4 - 0.7, send=0.3)
        if k % 16 == 0:
            add_wet(bell(midi(scale[int(r3.integers(0, len(scale)))] + 12), 1.2, decay=0.4),
                    t, 0.10, pan=r3.random() * 1.2 - 0.6, send=0.5)
    k += 1
    t += step
add_wet(whoosh(0.9, 300, 3200, up=True) * 0.7, d3t0, 0.2)                    # burst in
for qk in range(5):                                                          # molars hitting the desk (5 teeth)
    add_wet(tick(2400 + qk * 150, dur=0.04) * 0.8, d3t0 + 14.25 + qk * 0.35, 0.22, pan=(qk % 2) * 1.2 - 0.6)
add_wet(whoosh(2.0, 1300, 140, up=False) * 0.55, d3t0 + 14.4, 0.16)          # colours drain / nightmare sinks
# paralysis horror: drone closes in and is cut dead at the break-free,
# a thud for the lunge, a shatter for the wings
add_wet(pad(midi(45), 6.9, a=2.2, r=1.6, cutoff=320), HOR0, 0.16)
add_wet(pad(midi(40), 6.5, a=2.4, r=1.6, cutoff=260), HOR0 + 0.5, 0.13)
add_wet(thud(dur=0.5, f=48) * 1.2, d3t0 + 20.4, 0.5)                          # the lunge
add_wet(noise_burst(0.35, lo=400, hi=7000, d=0.16) * 0.8, d3t0 + 21.0, 0.5)   # break free
# tesseract: low organ stack (time pressure) + the watch ticking, quickening — Interstellar nod
add_wet(pad(midi(33), 4.8, a=1.6, r=2.2, cutoff=200), d3t0 + 21.4, 0.20)
add_wet(pad(midi(45), 4.4, a=2.0, r=2.2, cutoff=240), d3t0 + 21.9, 0.14)
add_wet(pad(midi(52), 4.2, a=2.2, r=2.0, cutoff=280), d3t0 + 23.0, 0.10)
for qk in range(4):
    add_wet(tick(1900, dur=0.03) * 0.9, d3t0 + 22.0 + qk * (0.95 - qk * 0.07), 0.10, pan=(qk % 2) * 0.8 - 0.4)
add_wet(riser(4.0, 300, 2400) * 0.4, d3t1 - 4.0, 0.5)                        # wind down into dream4

# 梦4 记忆图书馆 135-165: warm calm — Fmaj7 / Cmaj7 / Am7 / G, soft plucks like pages
chords('dream4', [[53, 60, 64, 67], [55, 60, 64, 67], [57, 60, 64, 67], [55, 59, 62, 66]],
       every=7.4, gain=0.15, cutoff=1000)
motif('dream4', [76, 79, None, 84, None, 81, 79, None], every=3.2, gain=0.24, dec=0.8)
r4 = np.random.default_rng(41)
for k in range(6):
    add_wet(noise_burst(0.09, lo=1400, hi=5200, d=0.02) * 0.5, SC['dream4']['t0'] + 1 + r4.random() * 11,
            0.05 + r4.random() * 0.03, pan=r4.random() * 1.4 - 0.7)  # page whispers (scene-scoped)

# 梦5 循环过山车 165-190: cycling arpeggio (the 90-min loop) + wave swells, riser to morning
d5t0, d5t1 = SC['dream5']['t0'], SC['dream5']['t1']
loop = [69, 72, 76, 79, 76, 72, 71, 67]
t = d5t0
k = 0
while t < d5t1 - 1.0:
    add_wet(musicbox(midi(loop[k % len(loop)]), 1.2), t, 0.26, pan=(k % 4) / 3 * 1.6 - 0.8, send=0.5)
    if k % 8 == 0:
        w = bp(np.random.default_rng(50 + k).standard_normal(int(2.6 * SR)), 250, 1400, 2)
        M.add(fade(w, 1.0, 1.0) / (np.max(np.abs(w)) + 1e-9) * 0.5, t - 0.6, 0.10)
    k += 1
    t += 0.35
add_wet(riser(4.5, 250, 3000) * 0.45, d5t1 - 4.6, 0.5)                       # climb into the morning

# 醒来+片尾 190-215: dawn — bright pads, alarm bell, ascending music box, fade
chords('wakeup', [[60, 64, 67, 71], [65, 69, 72, 76], [57, 60, 64, 67], [60, 64, 67, 72]],
       every=6.2, gain=0.16, cutoff=1300, a=0.9)
for k, (dt, g) in enumerate([(0.30, 0.34), (0.72, 0.26), (1.18, 0.20)]):
    add_wet(bell(midi(76 + k), 1.4, decay=0.35), SC['wakeup']['t0'] + dt, g, pan=(-1 + k))  # BRRING!
for k, (dt, g) in enumerate([(5.70, 0.30), (6.10, 0.24), (6.50, 0.18)]):
    add_wet(bell(midi(76 + k), 1.4, decay=0.35), SC['wakeup']['t0'] + dt, g, pan=(-1 + k))  # BRRING again (the crawl-back)
motif('wakeup', [72, 76, 79, 84], every=2.6, gain=0.26, dec=0.9)
add_wet(musicbox(midi(81), 4.0), SC['wakeup']['t1'] - 4.6, 0.30, send=0.7)   # last note fades

# ======================================================================
# master: reverb return, gentle shaping
dry, wet = M.L + M.R, RV.L + RV.R
rv = signal.fftconvolve(wet, IR)[: len(dry)]
mix = dry + rv * 0.85
mix = mix[: int(TOTAL * SR)]
mix = lp(mix, 9000, 2)                    # soft, sleepy top end
mix = mix - lp(mix, 28, 2)                # rumble cut
fade(mix, 0.8, 3.5)
mix = np.tanh(mix * 1.25) / 1.25          # gentle glue
mix /= (np.max(np.abs(mix)) + 1e-9) * 1.12  # leave headroom under VO
st = np.stack([mix, mix], axis=1).astype(np.float32)
sf.write(os.path.join(ROOT, 'audio', 'music.wav'), st, SR, subtype='PCM_16')
print(f"music.wav: {TOTAL}s stereo 48k, peak {np.max(np.abs(mix)):.3f}")
