#!/usr/bin/env bash
# usage: bash big/real/new.sh NAME   installs Blender and the voice, and starts big/NAME from the last realistic episode
set -euo pipefail; cd "$(dirname "$0")/.."; N=$1; bash setup.sh "$N" | tail -1; python3 -c "import bpy" 2>/dev/null || pip install --break-system-packages -q bpy; python3 -c "import OpenEXR,PyOpenColorIO" 2>/dev/null || pip install --break-system-packages -q OpenEXR opencolorio
cd "$N"; rm -f world.js motion.js build.py film.py look.sh film.html; cp ../tramp/{facts,plan,world,earth,shoot,tone,comp,audio}.py ../tramp/render.sh .; cp ../tramp/ep/script.json ep/; rm -rf fr; mkdir -p fr st plan; echo REAL_SETUP_OK
