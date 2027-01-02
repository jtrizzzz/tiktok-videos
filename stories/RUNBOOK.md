# Story Shorts runbook

Each run makes ONE brand-new animated "What if" story Short (about 45 to 60 seconds, 1080x1920, 30 fps)
in the bright toy style of `episodes/ep2` ("The Truth Dollar"), then posts it to YouTube Shorts and TikTok.
Everything below runs in the cloud session. Bash calls time out after 10 minutes, so long renders run in
the background with `nohup` and you poll the log.

## 0. Setup (every run)

```
cd /home/claude/tiktok-videos/stories && bash setup.sh
```

## 1. Pick a unique premise

Read `premises.json`. Invent a premise that is clearly different from every listed one: different
"what if" rule, different setting mix, different twist. Good shape, matching the reference videos:

- Line 1 is the hook: "What if ...?" in under 14 words.
- First-person kid narrator with a name ("My name is ..."), simple rule, escalating consequences,
  rags to riches or power fantasy energy, then a twist near the end and a closing question to the viewer.
- 22 to 28 narration lines, each one short sentence or two, about 170 to 220 words total.
- Family friendly. No real people, brands, logos, games or copyrighted characters. Invent names.

Append `{"ep": "epN", "premise": "..."}` to `premises.json`.

## 2. Write the episode files

Create `episodes/epN/` (N = next number). Copy the structure of `episodes/ep2`:

- `script.json`: list of lines `{"text": "...", "shots": [["shot_name", 0], ["other_shot", WORD_INDEX]]}`.
  WORD_INDEX is the 0-based index of the word in that line's text where the cut happens
  (`text.split()` order). Aim for a new shot every 1 to 2 seconds, about 2 shots per long line.
  Optional `"gap": 0.45` after a line for a dramatic pause.
- `meta.json`: `premise`, `yt_title` (under 60 characters, one emoji at the end, honest about the
  video), `yt_caption` (`#shorts` plus 3 or 4 tags), `tiktok_caption` (`#fyp` plus 3 or 4 tags),
  `red` and `green` caption word lists (lowercase words that should flash red or green).
- `sfx.json`: `music_stop` (start of the line where the upbeat music cuts with a record scratch, or
  null) and `events` (see the comment in `audio2.py`; ding for gains, buzzer for losses, boing, click,
  boom, ticks while a number rolls, clicks for camera flashes).
- `shots.js`: `export const SHOTS = { shot_name(c) { ...build...; return t => { ...per frame... }; } }`.
  Start from `episodes/ep2/shots.js` and its helpers (theo-style hero with `S.wristBand`, `counter`,
  `popAt`, `coinFx`, `punch`, `chair`, `seated`, `wristWorld`).

### What the engine gives you

- Sets in `web2/sets2.js`: `town`, `bedroom`, `kitchen`, `bathSink`, `classroom`, `schoolyard`,
  `foodcourt`, `mansion`, `party`. You may add a new set function there when the story needs a
  place that does not exist (keep it compact, build only what the cameras see, bright pastel colors).
- Cast in `CAST`: `theo`, `mom`, `teacher`, `maya`, `chef`, `reporter`, `camguy`, `kid(i)`.
  For a new story make a NEW hero and side characters with `K.person({...})`: choose `top`, `pants`,
  `style` (hoodie, suit, chef, cardigan), `hair` (spiky, ponytail, broom, bun, cap, chef, gray, curly,
  default, none), `hairColor`, `skin` (`K.SKIN.light/tan/brown/dark`), `lashes`, `glasses`.
- Person motion: `reset, idle, walk, run, wave, raise, cheer, point, sit, shrug, talk(t, base), blinkAt,
  setFace`. Faces: smile, happy, talkA, talkB, shock, sad, angry, nervous, determined, smug, blink,
  sleep, chew. Call `p.reset()` at the start of each frame before applying poses.
- HQ look (on by default for every shot): soft contact shadows, depth of field focused on the camera's look-at point,
  relit key light, haze and a film grade. For any outdoor set you build, add dense grass with
  `scene.add(K.grass({ cx, cz, r, n: 45000, exclude: (x, z) => ... }))` (exclude paths, courts, floors, sand, pools) and
  some `K.flowers({ x, z, w, d, n })` beds along fences and houses; use `K.sidingTex(color)` as the `map` for house walls.
  Per shot you may set `c.focusDist` (focus on something other than the look-at point), `c.aperture` (default .0022,
  lower = less blur), `c.dof = false` (no blur, e.g. a sign the viewer must read) or `c.aoRadius`. Renders take about
  2.8 s per frame now, so start the background render as early as possible.
- Props in `web2/kit2.js`: palm, roundTree, bush, sign(text), stringLights, balloon, coin, sparkles,
  skyDome, mountains, shell (room), tileTex, plankTex; plus house, bed, car from `web/kit.js`.
- Overlays through `c.ov`: `counter` (top money/score pill), `pops` (via `popAt`), `speed` (speed lines),
  `flash`. Camera: `c.cam([{t, p:[x,y,z], l:[x,y,z], fov, e}], t, shake)`. Fade: `c.fx.grade.fade.value`.
- Characters are about 6 units tall, eyes near y 5. The frame is portrait: the visible width is only
  about 0.56 of the visible height, so stack characters in depth (over-the-shoulder, diagonal two-shots)
  instead of side by side, and keep the camera out of heads, walls and props.

## 3. Voice and timing

```
python3 tts2.py episodes/epN
```

Never change the voice (70% am_adam + 30% am_liam, Kokoro speed 1.05, played 1.3x). It prints the total
length; keep it between 40 and 62 seconds (add or trim lines, then rerun). Word times come from forced
alignment, so captions match the audio exactly; captions are always the script words, never anything else.

## 4. Check every shot before rendering

```
node render2.js episodes/epN --stills mid
```

This writes one still per shot to `episodes/epN/stills/` plus `stills/frames.json` (where every face sits in
the frame). Then run the automatic lighting and framing gate:

```
python3 check_stills.py episodes/epN
```

It must end with `CHECK_STILLS PASS`. Each FAIL line names the problem; fix the shot (usually the camera keys)
and rerun the stills for the WHOLE episode, not only the changed shots, until it passes. Never bypass it by
setting `c.closeup` / `c.wide` / `c.autoExposure = false` unless the narration truly calls for it.

Lighting: the engine now auto-exposes every shot (stage2.js `autoExpose`), so do not hand-tune
`toneMappingExposure` in shots. If a set still fails (blown-out white, washed out with no shadows, murky), fix
the set's lights or materials instead (less hemi or key light, fewer pure-white surfaces near the camera).

Camera framing rules (the gate enforces the numbers):
- The caption sits at 62% of the frame height, so the subject's face goes in the upper half (face centre
  between 20% and 50% from the top). The caption should land on the chest or below, never on a face.
- Medium shot is the default: the subject's face is 8 to 20% of the frame height, the head has clear room
  above it, the subject is roughly centred left to right.
- Too zoomed in: face over 26% of the frame. Use it only for a deliberate close-up the line is about (a face
  reaction, the clothespin on a nose) and mark that shot `c.closeup = true`.
- Too far: face under 3.5% of the frame. Only for an establishing shot that shows a place, marked `c.wide = true`;
  the very next shot must bring us back to the character.
- Nobody important cut at the frame edge; nothing between the camera and the subject; whatever the line names
  (the spoon, the pool, the soup) is clearly in frame.

Then also look at ALL the stills by eye (contact sheets with PIL, full size for anything doubtful). Fix and
re-check until every shot passes:

- The picture matches what the narration says at that moment (no hallucinated objects or text;
  anything the narration names must be clearly visible, e.g. a pool must not be hidden).
- Faces and the main action are framed with headroom; nothing clips into the camera; no character
  floats, sinks into the floor or overlaps another; no blown-out white or murky dark frames.
- On-screen numbers and counters stay consistent shot to shot with the story's math.
- Signs and on-screen text are spelled correctly.

## 5. Render in the background

```
nohup node render2.js episodes/epN > episodes/epN/render.log 2>&1 &
```

After the render, sample 3 frames per shot (25%, 50%, 75%) from the scene files and look at them; the mid
still alone misses moments like a character popping in late or a flash. Re-render any shot that looks wrong.

Poll with `sleep 540; grep -c done episodes/epN/render.log` until the count equals the number of shots in
`episodes/epN/segments.json` and the process has exited (`pgrep -f render2.js`). About 1.5 s per frame.
If a shot failed, rerun only it: `node render2.js episodes/epN --only INDEX`.

## 6. Final check and publish

Extract one frame per shot from the joined video after `publish.sh` builds it if you want a last look;
`publish.sh` itself refuses to publish unless every shot exists and the file is 1080x1920, 30 fps and
matches the narration length:

```
bash publish.sh episodes/epN
```

It prints `VIDEO_URL=`, `YT_TITLE=`, `YT_CAPTION=`, `CAPTION=`. Then commit the episode source
(script.json, meta.json, sfx.json, shots.js, timing.json, segments.json, premises.json and any set or
kit changes) to main:

```
cd /home/claude/tiktok-videos && git add stories && git -c user.name=jtrizzzz -c user.email=jtrizzzz@users.noreply.github.com commit -qm "Story epN" && git -c push.negotiate=true push -q origin HEAD:main
```

Lesson (ep20, wilder premises): pick a rule whose chaos can climb room, school, town, planet, space in one line each, end on a twist from a character we already met, and keep burst effects away from faces (rings only, no sparkles at the mouth) so close-ups stay crisp.
Lesson (ep21, crowds): use instanced flocks (one InstancedMesh per part) for hundreds to thousands of extras, keep crowds out of the last few units before the camera so no blurry blobs block the subject, clamp pops below the counter pill, and run stills in two batches because one browser crashes after about 25 heavy shots.
Lesson (ep22, crisp jelly): keep jelly emissive low (glow .05 or less) and turn off fog and depth of field on wide shots or everything goes pastel and soft; never put the camera inside a glass bowl; place poke targets from the real fingertip (tipTo) and check which way a character faces before framing.
Lesson (ep23, bubbles and framing): soap bubbles look crisp as a fresnel ShaderMaterial (clear centre, iridescent rim) plus a camera-facing highlight decal; frame lip bubbles from a three-quarter angle so they never cover the face, and for up-looking shots keep the camera below the look point so faces stay above the caption.
Lesson (ep24, legs and crispness): one reusable gag rig (addLegs with knee, sock and sneaker) lets every object from broccoli to the planet join the chaos; default aperture .0012 plus dof off on wide shots keeps frames crisp, and in portrait a side door and a far subject rarely fit one frame, so pan the camera with keyframes instead.

## In this town style (James, January 2, 2027)

James asked to switch to In this town story videos like two reference Shorts he sent: make them sappy and sad with a twist at the
end, raise the quality, less blocky characters, more pizzazz, fewer choppy cuts. What the references look like:
- Hook "In this town, ..." states one strange town rule; first-person narrator; warm everyday moments with a parent, grandparent,
  pet or friend; a sad turn; a twist at the end that reframes everything; soft closing line. 60 to 90 seconds.
- Warm golden hour and sunset grade (orange, pink, purple skies), long soft shadows, gentle floating dust motes or snowflakes in
  front of the camera in every shot, cozy detailed kitchens and bedrooms, suburban street with porches, pine trees, lamp posts,
  a lake with a dock, a bait shop; winter snow variants.
- Slow smooth camera moves, 2 to 4 seconds per shot, push-ins and slow orbits, cross-dissolves on emotional beats, no speed lines or
  shouty pop words; tender piano and pad music that drops out before the twist; single-word white captions with a dark outline.
- Engine for this style (built in ep25, reuse and improve it): web2/town2.js has sunsetStreet, lakeHouse (o.snow, o.lit),
  room (cozy shell, o.night), fireplace (tick(t) flickers), sofa, crib, baby (setCry), pine/snowPine, lamp, moveBox, the rounded
  dog (sit, lie, walk, wag, eyes, breathe, o.gray, o.poodle), the TOWN cast (soft: true rounder people), move() for one slow eased
  camera move per shot, dips() for fades to black, bubble() speech bubbles, warmGrade(). kit2.js has sunsetLook, cozyLook, faces
  teary, cry, calm, softsmile. stage2.js has CAPTION_MODE 'soft' (white words, dark outline), c.ov.dust = { n, snow } for motes or
  snow, c.ov.bubbles. audio2.py has "music": "tender" in sfx.json (piano and pad, no whooshes or scratch) with music_stop as a
  soft dip before the twist and music_return to bring the piano back, plus a chime sound. Start from episodes/ep25.
Lesson (ep25, In this town): one shot per line of 2 to 3 seconds with a slow eased push or orbit reads far smoother than two cuts per line; keep the camera in front of sofas and trees, turn the dog toward the camera in close shots, and use dark soles on seated characters so the feet do not read as white boxes.

## History niche (James, January 2, 2027) - work in progress
James switched again to second-person history stories like two reference Shorts he sent: the hook is a night sky with
"When will you be born this time?", a curved ruler wheel of years with era icons spinning fast and settling on the year under an
eyeball pin, then a globe zooming to the place with the year and city, then "You're ten..." told in second person with a time
bar at the top (time of day or date), rich hand-drawn 2D illustrations, serif captions with gold key words, and a dark twist.
Be inspired, never copy their stories or drawings. The 2D pipeline: web3/stage3.js (same API as stage2; an episode folder with a
file named stage3 renders on it), web3/draw.js (inked shapes, backgrounds, timeBar, introWheel, globe, person with moods), and a
"lead" field in script.json to add silence before a line so the intro spins before the voice. Pilot: episodes/ep26 (1919 Boston
molasses flood). Still to do before posting: far richer illustrations (detailed rooms and streets, more props, better hands and
poses, textures), parallax layers and motion inside every shot, and checking every frame by eye.
