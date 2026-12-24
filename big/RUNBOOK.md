# Way Too Big runbook
First-person what-if videos for James. YouTube 7:30 am and 7:30 pm, TikTok at noon with the morning video. Reference episodes: dig and bike. Read both before starting. penny is an older third-person episode, use it only for its helpers.
All commands run from big/. Bash calls time out after 10 minutes, so renders run in the background and you wait with a loop on render.log, sleeping under 9 minutes a call. Give every ffmpeg -nostdin and every background job < /dev/null.

## Files in an episode
- facts.py: every number shown or spoken, proved first. If a claim is about the real world, check it with a web search.
- ep/script.json: about 20 short lines with scene names and gaps. tts.py makes the voice: 70% am_adam, 30% am_liam, speed 1.05, played 1.3x, the exact What If voice. Never change it.
- plan.py: when each place starts, when each step of the rule happens. world.js: the places and props. motion.js: camera, hands, animation, light per place. build.py joins them into film.html. film.py films it. audio.py is the sound. comp.py is the counter, captions and brightness.

## Steps
0. Read episodes.json. Pick a rule and places clearly different from the last five. Set something up early and pay it off at the end, like the brakes in bike.
1. bash setup.sh NAME, which copies the newest episode as a start. Then replace its world, not just its words. New places, new held object, new counter, new ending, new sleeve color.
2. facts.py, script.json, python3 tts.py, python3 plan.py. Aim for 38 to 50 seconds, with 1 to 2 second gaps where the picture and sound carry it. Hook title on screen from frame 0, first big change before 5 seconds, a new place every 2.5 to 4 seconds.
3. Write world.js and motion.js, then python3 build.py and bash look.sh FRAME FRAME ... which puts stills in st/m.jpg. Look at 12 to 18 frames at a time, covering every place, every transition and the first and last frame. Fix until all are right. If the page does not load, the first ERR line says why, often a name declared twice.
4. Render as early as you can: nohup python3 film.py render 0-190 190-284 ... > render.log 2>&1 < /dev/null &   ranges must join up to the total frames. 2 to 3.3 seconds a frame. One process only. Delete old files in sc/ first.
5. While it renders: comp.py and audio.py. python3 comp.py still FRAME ... uses the stills in st/.
6. bash finish.sh NAME. Look at the sheet and full-size frames. Then bash publish.sh FILE YYYYMMDD_HHMM_NAME.mp4 prints VIDEO_URL.

## Look
- Rounded, clean 3D toy world with rich materials, soft shadows and a clear sky. Hands or tool always in the lower third, never hiding the subject. Keep things close to the path, the frame is narrow.
- Brightness averages 85 to 155, blown out under 3 percent, space may be darker. comp.py prints both. Correct with the contrast curve GA, never by multiplying, which turns colors gray. Lights close to the camera burn out hands, keep them weak.
- Blur only things farther than 1.5 m, so hands stay sharp.
- Captions at y 1490, counter top left. White and yellow only.
- Original characters, places and brands only. Never remake another creator's video.

## Sound
- Voice near -15 dB while speaking, effects and ambience about 14 dB under it, music a little lower. Every effect belongs to something on screen. Use silence before a big moment.

## Lessons
- Buffer upload_client_file is refused in the cloud. Use publish.sh and upload_asset with the url. Files must be under 95 MB.
- A mesh merged by bake() must not contain instanced meshes that need animation.
- In audio.py never reuse the names N, D, X, A or M.
- When the world moves past a still camera, rock() must use the mesh's own position for its texture, as bike does, or the ground looks frozen. Use mirrored repeat so no seam shows.
- Bright skies and water need GA 1.4 to 1.8. Check the brightness list from finish.sh every time.
