"""Extract offline audio features from audio/mix.wav -> public/features.json
(mirrors the pelican-6000 pure-code approach: deterministic, precomputed features
drive the visuals frame-exactly at render time).

Outputs: duration, fps, bpm, beats[], hits[], onsets[], env[] (per-frame RMS 0..1).
Usage: python audio/mkfeatures.py
"""
import json
import os

import numpy as np
import soundfile as sf
from scipy.ndimage import uniform_filter1d

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 24

mus, sr = sf.read(os.path.join(ROOT, 'audio', 'mix.wav'), dtype='float32', always_2d=True)
mono = mus.mean(axis=1)
TOTAL = len(mono) / sr

# ---- per-frame RMS envelope (the visual "loudness" track)
fl = int(sr / FPS)
n_frames = int(np.ceil(len(mono) / fl))
frames = mono[: n_frames * fl].reshape(n_frames, fl)
env = np.sqrt((frames.astype(np.float64) ** 2).mean(axis=1))
env = env / (env.max() + 1e-9)
env = uniform_filter1d(env, 3)  # tiny smoothing
env = np.clip(env / (env.max() + 1e-9), 0, 1)

# ---- onset strength: half-wave-rectified spectral flux
win = 2048
hop = 512
n_fft = win
spec = np.abs(np.fft.rfft(np.hanning(win)[None, :] * np.lib.stride_tricks.sliding_window_view(
    mono, win)[:: hop, :], axis=1))
flux = np.maximum(0.0, np.diff(np.log1p(spec * 10), axis=0)).mean(axis=1)
flux = uniform_filter1d(flux, 3)
t_flux = (np.arange(len(flux)) * hop + win // 2) / sr

# ---- tempo & phase: the music is AUTHORED at timeline bpm (96) — search a comb grid
# around that prior and score by how well the grid lands on the onset flux (joint
# period + phase pick). This is what the beat-driven visuals need.
tlbpm = json.load(open(os.path.join(ROOT, 'public', 'timeline.json')))['bpm']
f_flux = sr / hop
lag_t = f_flux * 60.0 / tlbpm
best_score, best_lag, best_ph = -1, None, 0.0
for lag in range(int(lag_t * 0.8), int(lag_t * 1.25) + 1):
    beat_sec_l = lag / f_flux
    n_grid = int(TOTAL / beat_sec_l) + 2
    for ph in np.arange(0, beat_sec_l, beat_sec_l / 12):
        tt = ph + np.arange(n_grid) * beat_sec_l
        tt = tt[tt < TOTAL]
        idx = np.clip((tt * f_flux).astype(int), 0, len(flux) - 1)
        score = float(flux[idx].mean())
        if score > best_score:
            best_score, best_lag, best_ph = score, lag, float(ph)
bpm = 60 * f_flux / best_lag
beat_sec = 60.0 / bpm
beats = [round(best_ph + i * beat_sec, 3) for i in range(int(TOTAL / beat_sec) + 2) if best_ph + i * beat_sec < TOTAL]
beat_sec = 60.0 / bpm

# ---- phase: pick the offset that lands the beat grid on the strongest onsets
grid_len = int(TOTAL / beat_sec) + 2
best_ph, best_score = 0.0, -1
for ph in np.arange(0, beat_sec, beat_sec / 16):
    tt = ph + np.arange(grid_len) * beat_sec
    tt = tt[tt < TOTAL]
    idx = np.clip((tt * f_flux).astype(int), 0, len(flux) - 1)
    score = float(flux[idx].mean())
    if score > best_score:
        best_score, best_ph = score, ph
beats = [round(best_ph + i * beat_sec, 3) for i in range(grid_len) if best_ph + i * beat_sec < TOTAL]

# ---- onset peak-picking (with a small local-max + threshold rule)
thr = np.percentile(flux, 92) * 0.55
min_gap = int(0.09 * f_flux)
onsets = []
i = 1
while i < len(flux) - 1:
    if flux[i] > thr and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1]:
        onsets.append((float(t_flux[i]), float(flux[i])))
        i += min_gap
    else:
        i += 1
# normalize onset strengths 0..1
smax = max(s for _, s in onsets) if onsets else 1.0
onsets_n = [[round(t, 3), round(s / smax, 3)] for t, s in onsets]
hits_thr = max(0.35, float(np.percentile([s for _, s in onsets_n], 88)))  # top-decile accents
hits = [t for t, s in onsets_n if s >= hits_thr]

out = {
    'duration': round(TOTAL, 3),
    'fps': FPS,
    'bpm': round(bpm, 2),
    'beats': beats,
    'onsets': onsets_n,
    'hits': hits,
    'env': [round(float(x), 3) for x in env],
}
with open(os.path.join(ROOT, 'public', 'features.json'), 'w') as f:
    json.dump(out, f)
print(f"features.json: {TOTAL:.1f}s bpm={bpm:.1f} beats={len(beats)} onsets={len(onsets_n)} hits={len(hits)} env={len(env)} frames")
