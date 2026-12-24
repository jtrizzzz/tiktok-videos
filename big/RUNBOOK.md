# Way Too Big runbook
TikTok series (the channel that was Lord Nibbleton). One small thing grows until it is absurd. Reference episode: penny.
- facts.py proves every number first. voice/vo.py is the narration, align.py the word times, plan.py the cuts and growth steps, film.html the 3D places, film.py films them, audio.py the sound, comp.py counters and captions.
- Order: facts, voice, align, plan, stills of every scene checked by eye (bash sheet.sh), render (about 50 minutes, one process), audio, comp.py final.
- Uses the packages and voice models that civ/setup.sh installs.
- Brightness: scene average 125 to 155 outdoors and indoors, blown out pixels under 3 percent. comp.py prints both. Space is dark on purpose.
- Effects stay about 9 dB under the voice, each tied to something on screen.
- The last frame matches the first so the video loops.
- The cube is always true to scale. Above 1.2 m the coin pattern on it is enlarged so it still reads as pennies.
- Every episode needs a new object, new places and a different ending.

# First-person format (dig)
Made from two reference videos James liked: one what-if rule that keeps doubling, one nonstop shot, live counter top left, short serif captions. Use new ideas, never remake the reference videos.
- Voice is the exact What If voice: tts.py is stories/tts2.py. Keep narration to about 20 short lines.
- build.py needs parts.json, made from penny/film.html by slicing its helpers, sky and post effects.
- Brightness: comp.py GA is a contrast curve per place. Never dim by multiplying, it turns colors gray. Target 85 to 155.
- Captions sit at y 1490, clear of the shovel. The counter is cream, never red on lava.
- Render takes about 65 minutes for 43 seconds.
