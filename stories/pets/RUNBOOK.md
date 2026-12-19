# Lord Nibbleton runbook

One new Lord Nibbleton skit per run (about 22 to 35 seconds, 1080x1920, 30 fps), posted to the lordnibbleton
TikTok. All commands run from `/home/claude/tiktok-videos/stories`. Bash calls time out after 10 minutes, so the
render runs in the background with `nohup`.

## Series bible (never change these)

- Lord Nibbleton: a chubby ginger and cream guinea pig with a gold monocle on his left eye, a navy bow tie and
  a ginger rosette tuft. Posh, deadpan, unbothered, a little vain, secretly soft. He narrates in first person.
- He calls his owner "the Staff". The Staff is the woman from `STAFF()` in `pets/lib.js` (coral cardigan, curly
  hair, round glasses). Never give her a name or a different look.
- Voice: `tts_pet.py` only (80% bm_george + 20% bm_fable, en-gb, played 1.14x). Never change it.
- Captions: whole sentences (`export const CAPTION_MODE = 'line'`), white with gold emphasis words from
  meta.json `green`.
- Family friendly, no swearing, no real people, brands, logos or copyrighted characters. Generic devices only
  ("talking speaker", "robot vacuum", not brand names).
- Tone: short dry lines, a clear escalation, one visual gag per beat, and a punchline in the last 1 or 2 lines
  that lands on Nibbleton's face. Typical end lines are smug and understated ("Absolutely worth it.").

## 0. Setup

```
bash setup.sh
```

## 1. Premise

Read `pets/premises.json`. Pick a new everyday-life situation that is clearly different from every listed one
(a new object, place or event: robot vacuum, vet visit, bath day, new cage mate, birthday, grocery delivery,
power cut, mirror, houseplant, game night, and so on). One idea per episode. Append
`{"ep": "nibN", "premise": "...", "posted": false}`.

## 2. Episode files in `pets/nibN/`

- `script.json`: 10 to 16 lines, each one short sentence, 60 to 100 words total. Quoted speech goes in the line
  text with double quotes. Shots: `[["shot_name", WORD_INDEX], ...]`, a new shot every 1 to 2.5 seconds.
- `meta.json`: `premise`, `yt_title` (the hook title shown in the TikTok caption, under 50 characters, ends with
  one emoji), `yt_caption` (`#shorts` plus 3 tags), `tiktok_caption` (`#fyp #guineapig #funnyanimals
  #animation #lordnibbleton`), `red` and `green` word lists in lowercase without punctuation.
- `sfx.json`: `music_stop` null (or the start of a dramatic line) and `events` (word keys without trailing
  `.,?!`, see `audio2.py`).
- `shots.js`: `import * as P from '/pets/lib.js'`, `export const CAPTION_MODE = 'line'`, `export const SHOTS`.
  Reuse `P.nibbleton()`, `P.cageWorld(c, {night})`, `P.room(c)`, `P.hall(c)`, `P.STAFF()`, `P.speaker()`,
  `P.carrot()`, `P.pigCam()`, `P.cam()`, `P.popAt()`, `P.sparkle()`. Add new props or sets inside the episode
  file (bright, low-poly, warm lighting). `pets/nib1/shots.js` is the reference episode.
- HQ look is on by default (soft contact shadows, background blur on the look-at point, relight, haze, film grade).
  Outdoor sets get `K.grass({...})` and `K.flowers({...})` (import * as K from '/web2/kit2.js'); house walls use
  `K.sidingTex(color)`. Use `c.dof = false` on a shot whose text must be read sharp, `c.aperture` to soften the blur.
  Renders take about 2.8 s per frame, so start the background render as early as possible.
- Expressions: `pig.expr({ brows: [l, r], lid, mouth, blink, frown })` every frame, `pig.idle(t)`,
  `pig.talkAt(t)` for his own quoted lines, `pig.blinkAt(t)`.

## 3. Voice

```
python3 tts_pet.py pets/nibN
```

Keep the total between 20 and 38 seconds.

## 4. Stills and the gate

```
node render2.js pets/nibN --stills mid
python3 check_stills.py pets/nibN
```

It must end with `CHECK_STILLS PASS`. Then look at every still by eye (contact sheet) and fix until all are right:

- Framing: Nibbleton close-ups use `P.pigCam(c, t, pig, dist, az)` with dist 7.4 to 8 and `c.closeup = true`;
  medium shots dist 10 to 12. The Staff must face the camera (three quarter is fine), never show the back of
  her head unless she is walking away. No cage bars, walls or props between the camera and a face.
- The picture matches the line, quoted text and pops are spelled right, numbers stay consistent.
- Lighting: bright and warm by day, soft blue at night, nothing blown out or murky.

## 5. Render

```
nohup node render2.js pets/nibN > pets/nibN/render.log 2>&1 &
```

Poll until the count of `done` lines equals the number of shots in `segments.json` and the process has exited.
Sample 3 frames per finished shot (25%, 50%, 75%) and re-render any shot that looks wrong with `--only INDEX`.

## 6. Publish and commit

```
bash pets/publish_pet.sh pets/nibN
```

Prints `VIDEO_URL=`, `TITLE=`, `CAPTION=`. It uses the `pets-media` branch, never the `media` branch. Then
set `"posted": true` in premises.json after posting, and commit `stories/pets` to main.
