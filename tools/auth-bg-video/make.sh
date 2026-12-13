#!/usr/bin/env bash
# Regenerates Orary's Landing/auth background video and its posters.
#   tools/auth-bg-video/make.sh            # build, render, encode, copy into public/assets
# Edit build.py (jobs, colours, speed, opacity) and run again.
# Needs Node 22.19+. Installs HyperFrames and FFmpeg/ffprobe binaries in a temp work
# folder only (nothing global); HyperFrames telemetry and skill installs are off.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
WORK="${WORK:-${TMPDIR:-/tmp}/orary-auth-bg}"
HF_VERSION=0.10.40

mkdir -p "$WORK" && cd "$WORK"
[ -f package.json ] || npm init -y >/dev/null
npm i --silent "hyperframes@$HF_VERSION" ffmpeg-static @ffprobe-installer/ffprobe
export HYPERFRAMES_FFMPEG_PATH="$(node -p "require('ffmpeg-static')")"
export HYPERFRAMES_FFPROBE_PATH="$(node -p "require('@ffprobe-installer/ffprobe').path")"
export HYPERFRAMES_NO_TELEMETRY=1 HYPERFRAMES_SKIP_SKILLS=1
FF="$HYPERFRAMES_FFMPEG_PATH"

python3 "$HERE/build.py" "$WORK"
for p in login-bg login-bg-portrait; do
  printf '{"paths":{"blocks":"compositions","components":"compositions/components","assets":"assets"}}\n' > "$p/hyperframes.json"
  (cd "$p" && npx hyperframes check >/dev/null 2>&1 || true)   # contrast/readability warnings are expected: it's decorative
done

# Master renders (~17 MB each)
(cd login-bg && npx hyperframes render -o ../land.mp4 --fps 30 --quality delivery --quiet)
(cd login-bg-portrait && npx hyperframes render -o ../port.mp4 --fps 30 --quality delivery --quiet)

# Web encodes: 1080p, 24 fps (motion is slow), no audio, fast start; aq-mode=3 avoids banding in dark gradients
enc() { # name width height crf
  "$FF" -y -loglevel error -i "$1.mp4" -vf "fps=24,scale=${2}:${3}:flags=lanczos" -an \
    -c:v libx264 -preset veryslow -tune animation -crf "$4" -x264-params aq-mode=3 \
    -pix_fmt yuv420p -profile:v high -movflags +faststart -g 48 "auth-bg-$1.mp4"
  "$FF" -y -loglevel error -i "$1.mp4" -frames:v 1 -vf "scale=${2}:${3}" -q:v 3 "auth-bg-$1.jpg"
}
enc land 1920 1080 27
enc port 1080 1920 28

cp auth-bg-land.mp4 auth-bg-port.mp4 "$ROOT/public/assets/videos/"
cp auth-bg-land.jpg auth-bg-port.jpg "$ROOT/public/assets/images/"
ls -la auth-bg-*
echo "Done: public/assets/videos/auth-bg-*.mp4 and public/assets/images/auth-bg-*.jpg"
