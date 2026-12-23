#!/usr/bin/env bash
# usage: bash setup.sh epN    installs everything and links it into the episode folder
set -e; cd "$(dirname "$0")"; EP=$1; [ -d "$EP" ] || { echo "no folder $EP"; exit 1; }
[ -d node_modules/three ] || npm install --legacy-peer-deps --no-audit --no-fund --loglevel=error
python3 -c "import kokoro_onnx,pocketsphinx,soundfile,scipy,numba,cairocffi,cv2,playwright" 2>/dev/null || pip install --break-system-packages -q kokoro-onnx pocketsphinx soundfile scipy numba cairocffi opencv-python-headless playwright
mkdir -p models "$EP/voice" "$EP/plan" "$EP/st" "$EP/sc"
for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -s models/$f ] || curl -sSfL -o models/$f https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f; ln -sf ../../models/$f "$EP/voice/$f"; done
ln -sfn ../node_modules "$EP/node_modules"
echo SETUP_OK
