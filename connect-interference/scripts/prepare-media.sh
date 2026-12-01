#!/usr/bin/env bash
# Prepares source media for the composition.
# Usage: bash scripts/prepare-media.sh /path/to/recording.mov
set -euo pipefail
SRC="${1:?path to the original recording}"
cd "$(dirname "$0")/.."
mkdir -p public
# H.264 proxy of the original recording (video only; audio is rebuilt by build-audio.ts)
ffmpeg -y -v error -i "$SRC" -an -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -movflags +faststart public/recording.mp4
# Clean PCM of the original dialogue for the sound design pipeline
ffmpeg -y -v error -i "$SRC" -vn -ac 2 -ar 48000 -c:a pcm_s16le public/recording-dialogue.wav
# Monospace font
cp node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2 public/mono-400.woff2
cp node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2 public/mono-600.woff2
cp node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2 public/logo-700.woff2
FR=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 public/recording.mp4)
echo "{ \"recordingFrames\": $FR }" > src/media.json
cat src/media.json
