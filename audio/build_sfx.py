"""build_sfx.py — picture-synced sound-effects layer -> audio/sfx.wav (48 kHz stereo).
Dry, event-precise hits that must cut through narration; build_mix.py sums this layer
POST-duck so the VO never squashes it. Deterministic (seeded).

Usage: python audio/build_sfx.py
"""
import json
import os

import numpy as np
import soundfile as sf
from scipy import signal

from dsp import (SR, Bus, bell, brass, echo, fade, lp, midi, musicbox, noise_burst,
                 pluck, thud, tick)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, 'public', 'timeline.json'), encoding='utf-8'))
SC = {s['id']: s for s in TL['scenes']}
TOTAL = TL['duration']
D3 = SC['dream3']['t0']  # dream3 start (film 72)
D4 = SC['dream4']['t0']  # dream4 start (film 98)

M = Bus(TOTAL + 2.0)


def add(x, t, gain=1.0, pan=0.0):
    M.add(x, t, gain, pan)


# ---- 15.9-16.4 牙齿吞屏: 由高到低的 tick 雨 + 16.55 卧室落地的一声闷响
for k in range(6):
    add(tick(2800 - k * 240, dur=0.04) * 0.9, D3 + 15.9 + k * 0.09, 0.24, pan=((k % 2) * 1.4 - 0.7))
add(thud(dur=0.4, f=60) * 1.0, D3 + 16.55, 0.32)

# ---- 梦3 片内 20.4 扑脸: 金属惊吓 sting —— 两只相差半音的铃相撞, 压在配乐 thud 之上
add(bell(midi(81), 0.55, decay=0.22) + bell(midi(81.5), 0.55, decay=0.22), D3 + 20.4, 0.5)
add(tick(3400, dur=0.04) * 0.7, D3 + 20.4, 0.4)

# ---- 21.0 翅膀弹出: 高频风铃三连
for k, (dt, pan) in enumerate([(0.0, -0.5), (0.09, 0.0), (0.18, 0.5)]):
    add(echo(musicbox(midi(88 + k * 5), 1.1), 0.16, fb=0.3, mix=0.3, n=2), D3 + 21.0 + dt, 0.28, pan)

# ---- 21.5 五维揭示: 一记轻柔的高音铃 (声音抽空后唯一的亮色)
add(echo(musicbox(midi(93), 1.6), 0.2, fb=0.3, mix=0.3, n=2), D3 + 21.5, 0.18)

# ---- 24.0-24.3 主卧室里的书倾落 (match-cut 时刻): 两声木质 knock
add(tick(700, dur=0.05) * 0.8, D3 + 24.05, 0.35, pan=0.5)
add(tick(520, dur=0.05) * 0.9, D3 + 24.26, 0.28, pan=0.6)

# ---- 梦4: 5.6 金书齐亮 (存入长期记忆) 一记轻八音盒; 9.7/10.25/10.8 同步齐闪的三声轻 chime
add(echo(musicbox(midi(88), 1.2), 0.2, fb=0.3, mix=0.3, n=2), SC['dream4']['t0'] + 5.6, 0.14)
for k in range(3):
    add(bell(midi(93), 0.8, decay=0.3), SC['dream4']['t0'] + 9.7 + k * 0.55, 0.07, pan=(k % 2) * 1.2 - 0.6)

# ---- 25.6 交棒 dream4 (flash 转场): 一声轻 "闪光灯" tick + 细碎亮噪
add(tick(3200, dur=0.05) * 0.9, D4 - 2.4, 0.35)
add(lp(noise_burst(0.12, lo=3000, hi=9000, d=0.1) * 0.5, 8000, 1), D4 - 2.35, 0.3, pan=0.3)

# ---- render: dry bus only — SFX must stay punchy; short edge fades, headroom
mix = M.L + M.R
mix = mix[: int(TOTAL * SR)]
mix = fade(mix, 0.05, 0.3)
mix = np.tanh(mix * 1.1) / 1.1
mix /= (np.max(np.abs(mix)) + 1e-9) * 2.4  # keep the layer low so music+VO+sfx never clips
st = np.stack([mix, mix], axis=1).astype(np.float32)
sf.write(os.path.join(ROOT, 'audio', 'sfx.wav'), st, SR, subtype='PCM_16')
print(f"sfx.wav: {TOTAL}s stereo 48k, peak {np.max(np.abs(mix)):.3f}")
