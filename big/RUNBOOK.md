# Way Too Big runbook: the realistic look
First-person what-if videos for James. YouTube 7:30 am and 7:30 pm, TikTok at noon with the morning video.
On December 26, 2026 James said: hyper realistic, more detail and character in everything, videos that make more sense, better than triple A. From that day every video is path traced in Blender. Never go back to the three.js toy look. The reference episode is tramp. Never re-render or repost an old one.

## Variety, James on December 28, 2026
Make different kinds of videos in the same style. They do not all have to go up and out to space. Of the last eight, seven ended in space or high over the Earth, so the next episodes must not: no space, no Earth from orbit, no climb past the clouds, unless two episodes in a row have already gone elsewhere. Keep the first-person what-if rule, the counter, the twist and the realistic look, and change the direction and the world. Good directions: shrinking into something small (a garden, a fish tank, a drawer), going sideways or far across the land, going down underwater or underground, staying inside one room or house that changes, time passing (years in one spot), or many copies of something filling a place. Check episodes.json for the endings before picking.

## It has to make sense
1. One idea, one place, one goal. The camera may go anywhere, but it must be clear at every second where you are and how you got there. tramp never leaves the yard: you see the same yard from higher and higher.
2. Show every step of the rule. Seven steps you can see beat twenty-four that are skipped, so choose a rule that grows fast enough (ten times each) or stop early.
3. The picture agrees with the number. If the counter says ten feet, the thing on screen is ten feet. Build it to that size.
4. Whoever speaks or is spoken about is on screen: Dad stands there with his box while his line is said.
5. Set up the ending in the first ten seconds with an object you can see. The last shot shows the answer without needing the words: the box is taped shut, the grass has a pale circle.
6. Read the script aloud as a stranger. Every line must follow from the one before it. Short lines, dry humor, no line that only describes the picture.

## The bar
- Frame 0 is the wildest shot, already moving, counter at its huge number, voice within 0.1 s. Then a rewind to an ordinary start, all inside 4 seconds. No outro.
- Life in every place: worn paint, folds in cloth, stitches, washing on a line, a ball in the grass, a neighbour's pool, leaves that stir. Give people a job to do. Keep faces turned away or small, because close faces are the one thing that still looks fake.
- Your own body is real too: hands, sleeves, legs. It must never block the thing the shot is about, and never show a cut-off end. When you look straight down, tip the body forward (tip in world.py pose).
- Light tells the story: golden start, black space, dusk at the end. Change the light only while the place is out of sight.
- The camera behaves like a head: it dips on landings, glances, leans.
- Average brightness 85 to 155, space and dusk may be darker. Blown out under 3 percent.

## Time. The render decides everything
Runs start about 7 hours before the slot, at 12:33 am and 12:33 pm New York time. 2 cores. 864x1536 with 6 samples is about 27 s a frame, 720x1280 about 20 s, and 15 real frames are needed per second of video. A 30 second video is 440 frames: about 3.3 hours at 864, 2.5 hours at 720. Finishing takes about 45 minutes more. So: script, facts and plan in 20 minutes, building and stills in 60, then render. Rendering at 864 needs at least 4 hours 30 minutes left before the slot, finishing and posting included. With less than that, use 720 (change it in render.sh). Keep the video at 28 to 32 seconds. Leave the CPU alone while it renders.

## Steps (from big/)
0. Read episodes.json. Pick a rule, a place and an ending clearly different from the last five. A new place needs new models, not new words on the old yard.
1. bash real/new.sh NAME copies tramp as a working start. Replace its place and story.
2. facts.py: every number, proved. Check real-world claims with a web search. Then ep/script.json, python3 tts.py (the voice is never changed) and python3 plan.py, which holds height or progress, camera and which built world each moment uses.
3. world.py builds the place from real/lib.py: grass with real blades, tree, house, fence, leg, sockfoot, shoe, hand, dad, cardboard, car, block, cloth, wood, paint, plastic, sky, join. Add new models to lib.py when others can use them.
4. Stills: python3 shoot.py SCENE still F,F,F 540 8 fr then python3 comp.py still F F. Frames are F0, F0+2, F0+4 and so on. Look at every place, every landing and the last frame at full size. Delete test frames from fr before the real render, because it skips frames that exist.
5. python3 comp.py test A B on two neighbouring real frames writes the motion signs. Then nohup setsid bash render.sh > render.log 2>&1 < /dev/null & and check with loops of sleep under 9 minutes. It can be stopped and started again.
6. While it renders write audio.py, then look at finished in-between frames of the fastest move.
7. nohup bash real/finish.sh NAME > NAME/finish.log 2>&1 & then look at st/sheet.jpg and full-size frames. bash publish.sh FILE YYYYMMDD_HHMM_NAME.mp4 prints VIDEO_URL.

## How the picture is made
- shoot.py saves linear light, distance and exact motion for every second frame. comp.py builds the frame in between and the motion blur from that motion, adds air by distance, then the AgX film look, light spill, sharpening, grain, counter and captions. veil() hides the swap between two built worlds inside a cloud.
- Far away things are cheap: hide grass above 42 m and clouds below 330 m. Overlapping see-through shells cost the most, and too few transparent bounces make black specks.
- Bake a house or a person into one mesh with join() before placing copies. Thousands of loose parts are slow.
- The Earth is one unit per kilometre so the body can stay in metres.
- plan.FALL, plan.C and plan.END drive the body, the light, the sound and the captions, so change times only in plan.py.

## Sound
Voice near -15 dB, effects, ambience and music each about 14 to 16 dB under it. Every effect belongs to something on screen. Sound tells height and distance: the yard fades, wind thins, space is a heartbeat, the fall roars and cuts dead before the last line.

## Posting
- Buffer upload_client_file is refused in the cloud. Use publish.sh and upload_asset with the url. Files must be under 95 MB.
- Captions at y 1500, white and yellow, two lines when long. Counter top left.
- Original characters, places and brands only.

## Lessons
- When you look steeply down, hollow trouser tops show. The hoodie body in world.py you() covers them: keep it, and check a still at the steepest pitch before the real render.
- Things on the ground must be there from the first shot. If leaves lie in the last shot, they lie in the first.
- comp.py keeps only frames within 5 of the current one. The rewind walks backwards, so without that it fills the memory and the machine kills it. If one half dies, run python3 comp.py part A B part0.mp4 again and join the halves.
- Text that states a height must not appear before you are there.
- Never run two tests while the render is going: each one costs it minutes.
- From where you sit on something huge, its own cut faces are edge-on and never show: plan the looks at what you can see (the drop past your feet, the ground, the horizon), and hide the body and its shadow when the camera leans into it, or it paints black blobs.
- Objects swallowed by a growing thing: test their bounding-box centre, not their origin, since many meshes are built at the world origin.
- castle: sit at an edge with legs over the drop (a seat back from the edge sees only floor), give tower tops their own flat cap mesh (smooth lofts shade the rim black), keep the grown thing a darker tone than the ground, and start veil() only at the step that really passes the clouds. At 864 the realistic scenes took 20 to 50 s a frame, about 4.5 hours for 395 frames.
- ladder: anything on the growing thing that rises above your soles becomes a wall when scaled (the ribs on a step), so keep your soles on its very top surface, stand 5 cm from its edge so the drop is at your toes, and turn round to face the drop before it gets huge. A fast glance needs a shorter shutter in comp.py (SH), or it smears. At 864 the yard took 25 to 35 s a frame.
- dive: a town-wide ground plane or road plane covers a pool or hole in the ground, so cut holes in every big flat (town asphalt, the block's lawn, the land) over it. Pool water needs a Light Path shadow-ray trick (transparent for shadows) or the tiles go dark. Growing about the point under your feet keeps the place you look at fixed. At 864 the pool took about 25 s a frame.
- duck: from on top of any rounded shape you only see above its tangent plane, so sit at a protruding edge (the beak, 8 cm from its tip) or the picture is all duck. Paint decals such as eyes in the shader on the ball, never as flat meshes, which lift off and show edge-on when huge. Put props on the dock by checking which way it runs. Blender 5 Random Value nodes have only Min, Max, ID, Seed and one Value output. The lake with a geometry-nodes forest took 25 to 50 s a frame at 864, space 10 to 15 s.
- sneeze: shrinking needs no swap: build every scale nested round the spot you stand on (yard, a 1.2 m square of hero blades, a 6 cm soil grid, a 3.5 mm fine soil disc 2 um above it, grains and pollen within 1.6 mm) and set clip_start to 3 cm times your scale. Under the grass it is dark: raise EX with the scale. Pollen must sit at your feet to read. At 864 the yard took about 45 s a frame.
- oak: time passing in one spot needs no growth math: file every object under the years it exists (ERA), hide the rest, set hide_render only when the year changes (it halved the frame time), and hide the swap in a white flash while you look at the bark. A dense far forest of full trees doubled the frame time: use low-leaf trees past 45 m. At 864 the yard took 45 to 55 s a frame.
- oak: a caption row wider than 860 px runs off the screen; comp.py in oak splits long lines into two or three rows and asserts each fits. Check every script line's width before the final.
- globe: a place that fills up (snow, water, sand) needs no growth math: one displaced surface mesh per era at its depth, dense at your feet (12g+200g^3+1300g^7 grid), with dents and humps over what is buried; things simply vanish under it. Stand everyone on top. lib.join now uses batch_remove: baking 44 houses took 590 s with remove, 100 s with batch_remove. Thin-walled glass (Solidify 2.5 mm) reads clearly; a solid glass ball turns its inside black. A palm-up hand reads as a blob: use a knit mitten. Lower the arm about the shoulder when you are not looking at what it holds. At 864 the street took 45 to 55 s a frame.
- fridge: bigger on the inside works by scaling the inside about a point on the wall plane behind a wall with a hole, plus a huge static plane at the inside's front so no light leaks; the door hides every swap. From a fixed eye the views at 100x and 1000x look alike, so change the framing, the haze and what you look at for each step. globe's lathe() ignored loc (fixed here: set it). Text objects are FONT, not MESH: convert with new_from_object before join. At 864 the kitchen took about 31 s a frame.
- pop: many copies filling a room: write the heaps as height fields in a Blender-free heap.py, scale each to its exact volume by bisection and let facts.py measure them; cover them with instanced pieces from Geometry Nodes (named attributes rot, idx, sc) over a darker heap mesh. Make the piece collection before any scatter, or the node group keeps an empty collection. Metaball resolution stops at about 0.005, so build small things ten times bigger and scale down. At 864 the room took about 36 s a frame.
- hose: an arc from your own hand is a line on screen, because its plane passes through your eye: bend it sideways with a cubic drift (x grows as u^3) so it rises and falls in two places. Keep the zoom away from the near part of the stream (land it more than 20 degrees off), and never zoom faster than 0.5 s; comp.py SH now shortens the shutter by fov rate. Swing down past a person while the head is out of frame or their blank face shows. Sunny wide shots came out at 160 brightness with exposure .62: use .49. At 864 the hill and valley took 30 to 45 s a frame.
- sink: underwater needs no volumes: comp.py water() fogs by distance per colour (red dies first) toward a water colour that is brighter looking up, adds sun shafts by direction and the torch's beam by marching each view ray through the spot cone (shoot.py saves the torch to fr/F.json). A lower half dome of water-coloured emission stops total internal reflection showing the sky. Never use 4D smooth voronoi for caustics (it took 4x the frame time); two drifting 3D voronoi edge webs look the same. Specks with transmission doubled the time. A torch hand must stay above the floor: aim the light each frame at what you look at. At 864 the reef took about 36 s a frame.
