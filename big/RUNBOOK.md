# Way Too Big runbook
**December 26, 2026 NIGHT slot only: James asked another session to make this one in the new realistic look. If today is December 26, 2026, end the run now: make nothing, post nothing, send no message. Ignore this line on any other day.**
First-person what-if videos for James. YouTube 7:30 am and 7:30 pm, TikTok at noon with the morning video. Every new episode starts from kit, which holds the current engine. dig and bike are already posted: read them for ideas, never change, re-render or repost them. penny is an older third-person episode, use it only for its helpers.
All commands run from big/. Bash calls time out after 10 minutes, so renders run in the background and you wait with a loop on render.log, sleeping under 9 minutes a call. Give every ffmpeg -nostdin and every background job < /dev/null.

## The bar (James, Dec 24: better hook, more taste, 100x cooler). Every video must pass all of this before posting
1. Cold open. Frame 0 is the wildest shot of the whole video, already moving, with the counter at its huge number. The voice starts within 0.1 s and says something that cannot be true yet: "You're on a bike." "Going twenty million miles an hour." "Here's how that happened." No title card, no greeting. Then a fast rewind of real shots back to an ordinary start. All inside 4 seconds.
2. A promise and a payoff. Early on someone gives a warning or detail that seems like a joke, and it decides the ending. The last line lands on it and stops. No outro, no asking for follows in the voice.
3. At least three jaw-drop moments spread over the video, each something large passing very close to the camera or a sudden change of scale. Not just a new background.
4. One slow-motion beat around a near miss, with the sound pulled down and then slammed back.
5. The light tells the story. Never the same time of day all through. Go somewhere, for example morning, sunset, dusk, night with a lamp, space. Neighbouring places must differ clearly in color.
6. The camera behaves like a head: it leans, ducks, looks back, flinches. It is never locked off for more than 3 seconds.
7. Finishing: lens flare when a light is in frame, fine grain, slight color fringing at speed, word by word captions.
8. Sound: music that builds from almost nothing, drops at the biggest change and goes silent before the last line. Effects stay restrained.
9. Restraint. One idea per shot, few colors per place, short lines, dry humor. Cut any line that only describes what is on screen.
Before posting, watch the sheet as a stranger would. If seconds 0 to 3 would not stop you scrolling, or any 4 seconds in a row look alike, fix it first. If there is not enough time to pass, finish the best version you can and still post on time.

## Files in an episode
- facts.py: every number shown or spoken, proved first. If a claim is about the real world, check it with a web search.
- ep/script.json: about 20 short lines with scene names and gaps. tts.py makes the voice: 70% am_adam, 30% am_liam, speed 1.05, played 1.3x, the exact What If voice. Never change it.
- plan.py: when each place starts, when each step of the rule happens. world.js: the places and props. motion.js: camera, hands, animation, light per place. build.py joins them into film.html. film.py films it. audio.py is the sound. comp.py is the counter, captions and brightness.

## Steps
0. Read episodes.json. Pick a rule and places clearly different from the last five. Set something up early and pay it off at the end, like the brakes in bike.
1. bash setup.sh NAME, which copies kit as a start. kit still contains the bike ride only as a working example. Then replace its world, not just its words. New places, new held object, new counter, new ending, new sleeve color.
2. facts.py, script.json, python3 tts.py, python3 plan.py. Aim for 38 to 50 seconds, with 1 to 2 second gaps where the picture and sound carry it. Cold open and rewind first (see The bar), first big change before 7 seconds, a new place every 2.5 to 4 seconds.
3. Write world.js and motion.js, then python3 build.py and bash look.sh FRAME FRAME ... which puts stills in st/m.jpg. Look at 12 to 18 frames at a time, covering every place, every transition and the first and last frame. Fix until all are right. If the page does not load, the first ERR line says why, often a name declared twice.
4. Render as early as you can: nohup python3 film.py render 0-190 190-284 ... > render.log 2>&1 < /dev/null &   the first range starts at F0 (the frame where the rewind ends, round(t0*30) in plan/meta.json) and ranges must join up to the total frames. The cold open and rewind are cut from the finished ride by comp.py, so they cost no render time. 2 to 3.3 seconds a frame. One process only. Delete old files in sc/ first.
5. While it renders: comp.py and audio.py. python3 comp.py still FRAME ... uses the stills in st/.
6. bash finish.sh NAME, in the background with nohup because it takes 5 to 12 minutes. Look at the sheet and full-size frames. Then bash publish.sh FILE YYYYMMDD_HHMM_NAME.mp4 prints VIDEO_URL.

## What kit gives you, and where to set it
- Cold open: HOOK in plan.py is the second of the ride that plays first, hookn is the counter step shown there. Pick the wildest 2.3 seconds. The first script line uses scene hook, the next scene rew, then the ride starts at t0. Times inside motion.js that belong to the opening place must be written as t-meta.t0.
- Light: one preset per place in motion.js (MORN, TOWN, SUNS, DUSK, NITE, NSEA, SPC) and the order in LS. Fields: s sun color, strength, direction. h sky and ground fill. e, ei reflections. sky top, horizon, clouds. g glow color, glare, glow, moon disc, cloud color. gd where the glow sits if not at the sun. fog. lp strength of lamps in the scene. st stars. hl headlight. fq, fc flare strength and color. Put the sun or moon ahead of the camera at least once so the flare shows. Never use the same order of presets two episodes in a row, and make new ones.
- Swerving: LX in motion.js moves the ride sideways round things on the path and leans the body. Slow motion: TR and slow() in plan.py, the duck is dk in motion.js. Put a real obstacle there, with its lowest edge about 20 cm above the lowered eye height, or remove truck from the meta.
- comp.py draws flare, grain, fringe and word by word captions. audio.py makes the hook and rewind sound, the quiet before the drop at DROP, the beat after it and the slow-motion sound.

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
- When an episode adds a better effect, sound or camera trick that others can use, copy it into kit too, so quality keeps climbing. Test kit with setup.sh on a throwaway name before pushing.
- When the thing you ride grows, scale the whole world by k=size_on_screen/real_size round your start instead of growing the object: everything stays inside the depth range. snow/ shows it, and a shader shadow for an eclipse (snow places.js shade()) when a shadow map will not land.
- For a shrinking rule, build each place in units of 2^-n metres, scale it by 2^(ex-n) and place it in JS doubles; one shader floor with eight noise layers at 2^m per metre zooms forever without seams. shrink/ shows it. kit world.js line 63 adds a jet at the origin: hide it with jet.visible=false.
- A rider who stays at one height while each place sits on its own ground level (BASE in slide/motion.js) avoids slides or tracks that visibly climb. scene.environment reflects envO's white clouds in water at night: give the ocean its own dark envMap.
