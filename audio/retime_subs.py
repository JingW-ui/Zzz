"""Re-time public/subs.json so every subtitle card follows the ACTUAL narration placement
in audio/mix_placements.json (start = speech onset - 0.15s lead-in, end = speech end + 0.30s hold).
Run AFTER build_mix.py, before rendering frames.

v7 fix: match placements by CARD INDEX (subs[i] <-> placements[idx==i]) — the two files are
built from the same CARDS array, so proximity matching could grab a neighbour's clip and the
old scene-lookup (using the already-shifted subtitle start) clamped cards onto the wrong scene.
Also: scene bounds now come from the PLACEMENT's absolute time, ends never overlap the next
card's new start, and any window that would collapse falls back to a safe minimum.

Usage: python audio/retime_subs.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
subs_path = os.path.join(ROOT, 'public', 'subs.json')
placements = json.load(open(os.path.join(ROOT, 'audio', 'mix_placements.json'), encoding='utf-8'))
subs = json.load(open(subs_path, encoding='utf-8'))
tl = json.load(open(os.path.join(ROOT, 'public', 'timeline.json'), encoding='utf-8'))

LEAD = 0.15   # subtitle appears slightly before the voice
HOLD = 0.30   # and lingers slightly after it
MIN_LEN = 0.6 # a readable card is never shorter than this

# pass 1: compute each card's speech-driven window
wins = []
for i, s in enumerate(subs):
    p = next((x for x in placements if x['idx'] == i), None)
    if not p:
        wins.append((s['start'], s['end']))
        continue
    new_start = max(0.0, round(p['start'] + 0.06 - LEAD, 3))
    new_end = round(p['end'] - 0.14 + HOLD, 3)
    # scene bounds decided by where the VOICE actually sits (not by the shifted subtitle start)
    scene = next((sc for sc in tl['scenes'] if p['start'] >= sc['t0'] - 0.01 and p['start'] < sc['t1']), None)
    if scene:
        new_start = max(new_start, scene['t0'])
        new_end = min(new_end, scene['t1'] - 0.15)
    if new_end - new_start < MIN_LEN:
        new_end = new_start + MIN_LEN
    wins.append((new_start, new_end))

# pass 2: never overlap the next card's window
for i in range(len(subs) - 1):
    if wins[i][1] > wins[i + 1][0] - 0.05:
        wins[i] = (wins[i][0], max(wins[i][0] + 0.4, wins[i + 1][0] - 0.05))

changed = 0
for s, (a, b) in zip(subs, wins):
    if abs(a - s['start']) > 0.03 or abs(b - s['end']) > 0.03:
        changed += 1
    s['start'], s['end'] = a, b

subs.sort(key=lambda s: s['start'])
json.dump(subs, open(subs_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

bad = [(i, round(s['end'] - s['start'], 2)) for i, s in enumerate(subs) if s['end'] - s['start'] < 0.4]
print(f'subs re-timed: {len(subs)} cards, {changed} adjusted, degenerate: {bad if bad else "none"}')
