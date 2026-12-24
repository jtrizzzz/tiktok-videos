#!/usr/bin/env bash
# usage: bash big/setup.sh NAME   installs everything and prepares big/NAME (made as a copy of the newest episode if it is new)
set -euo pipefail; cd "$(dirname "$0")"; N=$1; bash ../civ/setup.sh ep1 | tail -1
python3 -c "import librosa" 2>/dev/null || pip install --break-system-packages -q librosa
if [ ! -d "$N" ]; then L=$(python3 -c "import json;print(json.load(open('episodes.json'))['episodes'][-1]['id'])"); mkdir "$N"; cp "$L"/{facts,tts,plan,build,film,audio,comp}.py "$L"/{world,motion}.js "$L"/look.sh "$N"/; mkdir -p "$N/ep"; cp "$L/ep/script.json" "$N/ep/"; fi
cd "$N"; mkdir -p st sc plan ep; ln -sfn ../../civ/node_modules node_modules; ln -sfn ../../civ/models models; ln -sfn ../penny/tex tex; echo SETUP_OK
