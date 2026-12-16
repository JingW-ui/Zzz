"""TTS trial production: read public/vo.json, synthesize each line with Kokoro (bm_george),
write clips to audio/clips/, and report measured duration vs subtitle-card slot.

Usage:  python audio/tts_kokoro.py [--speed-map audio/vo_speeds.json]
"""
import json
import os
import sys
import time

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS = os.path.join(ROOT, 'audio', 'models')
CLIPS = os.path.join(ROOT, 'audio', 'clips')
SR = 24000

os.makedirs(CLIPS, exist_ok=True)

# voices/bm_george.bin on HF is raw float32 (510, 1, 256); convert once to a plain .npy
npy = os.path.join(MODELS, 'voices_bm_george.npy')
if not os.path.exists(npy):
    raw = np.fromfile(os.path.join(MODELS, 'bm_george.bin'), dtype='<f4')
    arr = raw.reshape(510, 1, 256).astype(np.float32)
    np.save(npy, arr)
    print(f'converted bm_george.bin -> voices_bm_george.npy {arr.shape}')
voices = np.load(npy)

kokoro = Kokoro(os.path.join(MODELS, 'model_quantized.onnx'), npy)

vo = json.load(open(os.path.join(ROOT, 'public', 'vo.json'), encoding='utf-8'))
speeds = {}
mp = os.path.join(ROOT, 'audio', 'vo_speeds.json')
if len(sys.argv) > 2 and sys.argv[1] == '--speed-map' and os.path.exists(sys.argv[2]):
    speeds = json.load(open(sys.argv[2], encoding='utf-8'))

report = []
BASE_SPEED = 1.2  # global pace (影视飓风-style brisk delivery)
t0 = time.time()
for i, line in enumerate(vo):
    text = line['text']
    slot = line['end'] - line['start']
    speed = float(speeds.get(str(i), BASE_SPEED))
    samples, sr = kokoro.create(text, voice=voices, speed=speed, lang='en-us',
                                sentence_pause=0.12, clause_pause=0.05)
    dur = len(samples) / sr
    sf.write(os.path.join(CLIPS, f'vo_{i:02d}.wav'), samples, sr)
    fit = 'OK ' if dur <= slot else 'OVER'
    report.append({
        'idx': i, 'start': line['start'], 'slotEnd': line['end'], 'slot': round(slot, 3),
        'dur': round(dur, 3), 'speed': speed, 'text': text,
    })
    print(f'[{i:02d}] {fit} dur={dur:5.2f}s slot={slot:5.2f}s speed={speed:.2f}  {text[:48]}')

json.dump(report, open(os.path.join(ROOT, 'audio', 'vo_measured.json'), 'w'), ensure_ascii=False, indent=1)
over = [r for r in report if r['dur'] > r['slot'] + 0.05]
print(f'\n{len(vo)} clips in {time.time() - t0:.0f}s; {len(over)} over slot')
for r in over:
    print(f'  [{r["idx"]:02d}] {r["dur"]:.2f}s > {r["slot"]:.2f}s  need speed ~{r["dur"] / (r["slot"] - 0.15):.2f}')
