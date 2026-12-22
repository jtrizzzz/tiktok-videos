# Compilation runbook: "What If... (Part N)" long YouTube videos

From Part 2 on, every story in a compilation is a BRAND-NEW idea made only for that compilation.
It is never posted as a Short, and its premise must differ from everything in premises.json
(Shorts and earlier compilations included). A part has 12 stories, about 10 to 11 minutes.

## A. Make one new compilation story (one per run)
1. Follow RUNBOOK.md steps 0 to 5 exactly (same quality bar, check_stills.py must pass, every still and
   3 frames per rendered shot checked by eye). Next free epN = one higher than the highest in premises.json.
   In premises.json add "for": "compilation partN" to the new entry. In meta.json yt_title must read
   "What If ...?" plus one emoji (used for the on-screen title and chapter list).
2. Publish the finished episode with the compilation prefix so it is never pruned and never posted:
   cd stories && NAME_PREFIX=comp bash publish.sh episodes/epN
   Use the printed VIDEO_URL. Do NOT post it to Buffer.
3. Append {"ep": "epN", "url": VIDEO_URL} to compilations.json under the part whose status is "collecting".
4. Commit stories to main (git add stories; commit "Compilation story epN"; push; on a push race,
   git pull --rebase origin main and push again).

## B. When the collecting part has 12 stories: build and post
1. cd stories && python3 compile/build.py N   (writes /home/claude/compwork/whatif_partN.mp4 under 95 MB
   plus chapters.txt). Check: duration at least 10 minutes, one frame from each story matches its title in
   order, no story repeated, audio has no silent gaps (ffmpeg silencedetect n=-45dB d=1.5).
2. Push the file to the media branch without removing anything: clone -b media --depth 1, copy
   whatif_partN_YYYYMMDD.mp4 in, commit, normal push. URL:
   https://raw.githubusercontent.com/jtrizzzz/tiktok-videos/media/whatif_partN_YYYYMMDD.mp4
3. Post with Buffer create_post to YouTube channel 6b10cd488541f09ecb27d82a, type regularVideo,
   title "What If... (Part N) | 12 Animated What If Stories", categoryId 24, madeForKids false, public.
   Description: two hook lines naming two of the stories, a call to comment and subscribe for Part N+1,
   "Chapters" plus chapters.txt, then the hashtag line
   #whatif #animation #storytime #whatifstories #animatedstory #compilation #superpowers #funnystories #cartoon #story
4. Buffer limits this channel to about 3 posts in any rolling 24 hours, and the Shorts go out at 7:30 am
   and 7:30 pm New York time. Schedule the compilation for 1:00 pm New York time (today if still in the
   future, else tomorrow) with mode customScheduled. If Buffer says the daily limit is hit, try 30 minutes
   later. Never move or delete a Short.
5. Set the part's status to "posted" with title and video file, add the next part as
   {"status": "collecting", "episodes": []}, delete that part's comp_*.mp4 files from the media branch
   only after the post status is sent, and commit.
