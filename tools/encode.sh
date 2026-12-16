#!/bin/bash
# usage: [CRF=18] tools/encode.sh <frames_dir> <out.mp4> [audio.wav]   (24 fps, H.264, BT.709, AAC 256k)
set -e
CRF="${CRF:-18}"; FR="${1:-frames}"; OUT="${2:-out/zzz.mp4}"; AUD="${3:-audio/mix.wav}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT"
FIRST_STR=$(ls "$FR" 2>/dev/null | grep -oE '[0-9]+' | head -1)
FIRST=${FIRST_STR:+$((10#$FIRST_STR))}
FIRST=${FIRST:-0}
IN=(-framerate 24 -start_number "$FIRST" -i "$FR/f%05d.png"); MAP=(-map 0:v); EXTRA=()
if [ -f "$AUD" ]; then IN+=(-i "$AUD"); MAP+=(-map 1:a); EXTRA+=(-c:a aac -b:a 256k -ar 48000 -shortest); fi
ffmpeg -y -v error -stats "${IN[@]}" "${MAP[@]}" \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf $CRF -r 24 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 "${EXTRA[@]}" -movflags +faststart -metadata title="Zzz — A Sleepy Adventure" "$OUT"
echo "wrote $OUT"
