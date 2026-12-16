"""Build audio/mix.wav — final mix: narration clips (placed at their card slots) + music bed
(audio/music.wav from build_music.py) with automatic ducking under speech. 48 kHz stereo.

Usage: python audio/build_mix.py
"""
import json
import os

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLIPS = os.path.join(ROOT, 'audio', 'clips')
SR = 24000            # narration native rate
FS = 48000            # final mix rate
TL = json.load(open(os.path.join(ROOT, 'public', 'timeline.json'), encoding='utf-8'))
TOTAL = TL['duration']

measured = json.load(open(os.path.join(ROOT, 'audio', 'vo_measured.json'), encoding='utf-8'))

# ---- place narration clips on a 24k mono timeline
vo24 = np.zeros(int(TOTAL * SR), dtype=np.float32)
placements = []
shifts = []
prev_end = -1.0
for r in measured:
    start = max(r['start'], prev_end + 0.05)  # never collide with the previous clip
    if start > r['start'] + 0.02:
        shifts.append((r['idx'], r['start'], round(start, 3)))
    wav = os.path.join(CLIPS, f"vo_{r['idx']:02d}.wav")
    data, sr = sf.read(wav, dtype='float32')
    assert sr == SR, f'{wav}: sample rate {sr}'
    peak = float(np.max(np.abs(data))) + 1e-9
    data = data * (0.85 / peak)  # normalize every clip to -1.4 dBFS
    head, tail = 0.05, 0.08
    f = int(0.006 * SR)
    clip = np.concatenate([np.zeros(int(head * SR), dtype=np.float32), data,
                           np.zeros(int(tail * SR), dtype=np.float32)])
    clip[:f] *= np.linspace(0, 1, f)
    clip[-f:] *= np.linspace(1, 0, f)
    i0 = int(start * SR)
    i1 = min(len(vo24), i0 + len(clip))
    vo24[i0:i1] += clip[: i1 - i0]
    end = start + len(clip) / SR
    placements.append({'idx': r['idx'], 'start': round(start, 3), 'end': round(end, 3), 'dur': r['dur']})
    prev_end = end

# ---- upsample narration to 48k
vo = signal.resample_poly(vo24, 2, 1).astype(np.float64)
n = int(TOTAL * FS)
vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]

# ---- speech activity envelope (for ducking)
from scipy.ndimage import uniform_filter1d
act = np.abs(vo)
act = uniform_filter1d(act, int(0.20 * FS), mode='nearest')
act = uniform_filter1d(act, int(0.45 * FS), mode='nearest')
act = np.clip(act * 5.0, 0.0, 1.0)

# ---- music bed, ducked under speech
mus_path = os.path.join(ROOT, 'audio', 'music.wav')
musL = np.zeros(n)
musR = np.zeros(n)
if os.path.exists(mus_path):
    mus, sr = sf.read(mus_path, dtype='float64', always_2d=True)
    assert sr == FS, f'{mus_path}: {sr}'
    if len(mus) < n:
        mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    duck = (0.22 + 0.56 * (1.0 - act))[:, None]      # 22% under speech, 78% in the gaps
    musL, musR = mus[:n, 0] * duck[:, 0], mus[:n, 1] * duck[:, 0]

# ---- picture-synced SFX layer (audio/sfx.wav from build_sfx.py) — summed POST-duck:
# these are event hits that must cut through narration, so the VO never squashes them
sfx_path = os.path.join(ROOT, 'audio', 'sfx.wav')
sfxL = np.zeros(n)
sfxR = np.zeros(n)
if os.path.exists(sfx_path):
    sfx, sr = sf.read(sfx_path, dtype='float64', always_2d=True)
    assert sr == FS, f'{sfx_path}: {sr}'
    if len(sfx) < n:
        sfx = np.pad(sfx, ((0, n - len(sfx)), (0, 0)))
    sfxL, sfxR = sfx[:n, 0], sfx[:n, 1]

# ---- sum, normalize, write
L = vo * 1.25 + musL + sfxL
R = vo * 1.25 + musR + sfxR
peak = max(np.max(np.abs(L)), np.max(np.abs(R)))
if peak > 0.97:
    L, R = L * 0.97 / peak, R * 0.97 / peak
out = os.path.join(ROOT, 'audio', 'mix.wav')
sf.write(out, np.stack([L, R], axis=1).astype(np.float32), FS, subtype='PCM_16')
json.dump(placements, open(os.path.join(ROOT, 'audio', 'mix_placements.json'), 'w'), indent=1)

d1 = next(s for s in TL['scenes'] if s['id'] == 'dream1')
d = [p for p in placements if p['start'] >= d1['t0'] and p['end'] <= d1['t1']]
print(f'mix.wav: {TOTAL}s stereo 48k (music {"on" if os.path.exists(mus_path) else "OFF"}, sfx {"on" if os.path.exists(sfx_path) else "OFF"}), peak {peak:.2f}')
print(f'dream1 segment clips: {len(d)} (first t={d[0]["start"]:.2f}, last end t={d[-1]["end"]:.2f})')
print('shifts:', shifts if shifts else 'none')
