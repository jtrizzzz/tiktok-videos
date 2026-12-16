#!/usr/bin/env bash
# One-time setup in a fresh session: node deps, python deps, Kokoro voice model.
set -e; cd "$(dirname "$0")"
[ -d node_modules/three ] || npm install --no-audit --no-fund --silent
python3 -c "import kokoro_onnx, pocketsphinx, librosa, soundfile, scipy" 2>/dev/null || pip install --break-system-packages -q kokoro-onnx pocketsphinx librosa soundfile scipy
mkdir -p models
[ -s models/kokoro-v1.0.onnx ] || curl -sSL -o models/kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
[ -s models/voices-v1.0.bin ] || curl -sSL -o models/voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
python3 -c "import playwright" 2>/dev/null || true
echo SETUP_OK
