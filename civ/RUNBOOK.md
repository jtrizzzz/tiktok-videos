# Tiny Civilizations runbook

One Short per run. A village of simulated people, one law changes per episode, something surprising emerges.
Reference episode: ep1. Match its look, voice, captions and pace. Do not match its story.

## Files in an episode folder
- sim.py: the simulation, numba. Deterministic from a seed.
- voice/vo.py: narration lines with scene names, Kokoro voice am_michael at speed 1.12. Never change the voice.
- align.py: word timings, writes words.json. No line may print "fallback".
- plan.py: scene cut times CUT, choreography from the real simulation log, writes plan/.
- film.html: the 3D village, people, goods, cameras CAM, light moods MOOD, focus DF. film.py films it.
- audio.py: music and effects, timed to scenes. comp.py: captions, counters, bubbles, labels, ORDER of scenes.
- facts.py: proves every spoken or shown number. meta.json: yt_title and yt_caption.

## Steps
0. Read premises.json. Pick a law clearly different from every past episode, with a different twist, different scene structure and a different ending from the last three. YouTube removes ads from channels whose videos feel stamped from one template, so changing only the words is not enough: change what is on screen too, such as new props, places, camera shots, season, weather or time of day, and how the result is shown. Not politics, not real groups or people, nothing violent or distressing.
1. Copy the newest episode folder to epN without its generated files, then run: bash setup.sh epN
2. Write the simulation first, as simple honest rules, and let it run. Tune only general settings, never script the outcome. Pick a seed that is typical, not a freak run. Run 1000 more seeds and only claim what they show. If the result is dull, change the law, not the numbers.
3. Write 50 to 60 seconds of narration from the results. First 3 seconds: the law and the shock. Then the rule, the normal world, the collapse, why, the turn, the payoff, a question asking for the next law. Short plain sentences. Say "in the simulation" or show a computer simulation label in the first shot. Never present it as proof about real life. A real history fact may go in the caption only if a web search confirms it.
4. Run voice/vo.py from inside voice/, then align.py. Set CUT in plan.py from the printed times, about 0.1 s before each scene's first word. Write facts.py so every number spoken or shown is computed and checked. Run plan.py and facts.py.
5. Adapt film.html, audio.py and comp.py. Every scene name must exist in CUT, CAM, MOOD, ORDER and overlay. Run: python3 film.py icons
6. Stills: python3 film.py still scene:frame ... for two or more frames of every scene, then look at every one. Check heads not cut off, faces above the captions, nothing floating or clipping, props facing the camera, labels not covering things, picture matches the words. Fix until all pass.
7. Render: nohup python3 film.py render <every scene> > render.log 2>&1 &   About 2 s per frame, so about 60 minutes. One process already uses both cores, do not run two. Never wait with pgrep -f on a pattern that is also in your own waiting command, it waits forever. Read render.log instead, a line appears per finished scene. While it runs, check finished scenes with python3 comp.py still scene:frame
8. bash finish.sh epN   Look at st/sheet.jpg and four full-size frames. A QUALITY_GATE line means fix the cause and run it again.

## Lessons from ep1
- Counters must reach the spoken number at the moment it is said.
- Vertical frames are narrow: two people need the camera about 6.5 m away and 0.64 m each side of centre. Six objects go in 2 columns by 3 rows.
- Captions sit at y 1372. Move them only if they cover a label.
- Keep important things between y 190 and y 1600, the app covers the rest.
- Fixing one scene means rendering only that scene again.

## Lessons from ep2
- ep2 has winter, a bakery with 200 countable loaves, a queue, red coats for believers and a cupboard wall. Do not reuse them as the main picture of the next episodes.
- Buffer upload_client_file is refused in the cloud (error -32021). Go straight to the civ-media branch and upload_asset with the raw url.
- Never reuse the name n inside audio.py, it holds the length of the sound.
