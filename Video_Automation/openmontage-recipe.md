---
name: openmontage-video
description: "Produce a finished video with OpenMontage's zero-key pipeline: Piper narration (Arabic or English), free Wikimedia/archive.org footage, Pixabay music, ffmpeg render with burned-in subtitles. Use when the user asks for a video, reel, short, explainer, promo or channel clip we should produce ourselves instead of editing by hand."
---

# OpenMontage video

A verified recipe, not the project's marketing. It produced a 34 second vertical Arabic explainer on 14 Dec 2026 with no API keys and no money spent. Follow it in order; every command below ran.

Repo: https://github.com/OpenMontageInc/OpenMontage (`calesthio/OpenMontage` redirects here), AGPL-3.0, Python. Homepage openmontage.video. There is no single CLI that outputs a video: you drive its Python tool registry yourself. That is the whole point, you are the orchestrator.

## Run order

0. Decide format and script. 1. Setup. 2. Registry check. 3. Runner helper. 4. Narration. 5. Footage. 6. Music. 7. Clip normalization. 8. Subtitles. 9. Audio mix. 10. Compose. 11. End card. 12. Verification.

Work in the workspace box (it has ffmpeg, git, pip). The tools box has none of them. Scratch dir per project: `/tmp/om` for the repo, `/tmp/om/projects/<slug>/` for assets, `build/` for intermediates. Deliver the master to `/downloads/`.

## 0. Format and script

Default to vertical 1080x1920 at 30fps for reels/shorts; ask only if the destination is clearly horizontal. Write the script as 4 to 8 short lines in the user's language. Narration length sets the cut length: aim 25 to 40 seconds. Keep numbers and Latin words out of Arabic lines where possible; Piper reads Arabic MSA well and mixed script badly.

## 1. Setup

```bash
git clone --depth 1 https://github.com/OpenMontageInc/OpenMontage /tmp/om && cd /tmp/om
python3 -m venv .venv && . .venv/bin/activate
pip install -q -r requirements.txt      # 1-2 min
pip install -q piper-tts                # gives the `piper` binary too
mkdir -p ~/.piper/models
python -m piper.download_voices --download-dir ~/.piper/models ar_JO-kareem-medium
```

Do not run `make setup`: it also installs Remotion (hundreds of MB of npm) and we do not use it. For English use `en_US-lessac-medium` or any voice from the rhasspy `voices.json` index; Arabic voices available are `ar_JO-kareem-low|medium`.

## 2. Registry check

```bash
cd /tmp/om && . .venv/bin/activate && python -c "
from tools.tool_registry import registry; import json
registry.discover(); print(json.dumps(registry.provider_menu_summary(), indent=1))" | head -60
```

Confirm `ffmpeg` and HyperFrames are available and Remotion is not. With zero keys, only these work: `piper_tts`, `direct_clip_search`, `pixabay_music`, `audio_mixer`, `video_compose` (ffmpeg runtime), `subtitle_gen`. 31 of 31 image providers and 18 of 19 TTS providers show unavailable. `clip_retrieval` and `corpus_builder` need a local CLIP model and will not run.

## 3. Runner helper

Every tool call goes through one small script, so you never hand-roll imports again.

```bash
cat > /tmp/omrun.py <<'PY'
import json, sys, os
sys.path.insert(0, "/tmp/om"); os.chdir("/tmp/om")
from tools.tool_registry import registry
registry.discover()
name = sys.argv[1]
inputs = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else {}
tool = registry.get(name)
if tool is None:
    print(json.dumps({"error": f"no tool {name}"})); sys.exit(2)
print("STATUS " + tool.get_status().value, file=sys.stderr)
res = tool.execute(inputs)
print(json.dumps({"success": res.success, "error": res.error, "cost_usd": res.cost_usd,
                  "duration_seconds": res.duration_seconds, "artifacts": res.artifacts,
                  "data": res.data}, indent=1, default=str, ensure_ascii=False))
PY
```

Then `python /tmp/omrun.py <tool_name> /tmp/<inputs>.json`. Inputs are the tool's `input_schema`; read the tool file when a field is unclear.

## 4. Narration: piper_tts

Write the lines to a JSON list, synthesize one wav per line, then measure each duration and build cue timings from them.

```bash
cat > /tmp/narr.py <<'PY'
import json, sys, os
sys.path.insert(0, "/tmp/om"); os.chdir("/tmp/om")
from tools.tool_registry import registry
registry.discover()
t = registry.get("piper_tts")
segs = json.load(open("/tmp/narr.json"))     # [{"id":"s1","text":"..."}, ...]
for s in segs:
    r = t.execute({"text": s["text"],
                   "model": os.path.expanduser("~/.piper/models/ar_JO-kareem-medium.onnx"),
                   "length_scale": 1.0, "sentence_silence": 0.25,
                   "output_path": f"/tmp/om/projects/SLUG/assets/audio/{s['id']}.wav"})
    print(s["id"], r.success, r.error)
PY
for f in /tmp/om/projects/SLUG/assets/audio/*.wav; do printf "%s " "$(basename $f)"; ffprobe -v error -show_entries format=duration -of csv=p=0 "$f"; done
```

`model` takes the full `.onnx` path, not a voice name. Arabic narration works; verify it later by re-transcribing the mixed audio (step 12), not by trusting the tool's success flag.

## 5. Footage: direct_clip_search

```json
{"output_dir":"/tmp/om/projects/SLUG/assets/video/raw",
 "queries":[{"query":"students classroom lesson","slot_id":"a","kind":"video"},
            {"query":"library interior","slot_id":"b","kind":"video"},
            {"query":"handwriting notebook","slot_id":"c","kind":"video"}],
 "sources":["wikimedia","archive_org"],
 "clips_per_query":3,
 "filters":{"min_duration":4,"max_duration":25},
 "extract_thumbnails":true,
 "timeout_seconds":105}
```

- Use `wikimedia` first. Its results match the query. `archive.org` keyword search is noisy: "person walking city street" returned a CT scan and a beetle.
- `coverr` returns 401 without an API key even though the registry lists it.
- Look at the thumbnails before using anything. Reject branded ads, watermarks and slides; one "classroom" hit was an interactive-whiteboard advert.
- Budget on 3 to 5 usable clips. Plan each to appear twice with different in-points; that repetition is the visible weakness of a zero-key cut, so cut on the beat and change the in-point.
- Downloads land in `<output_dir>/clips/`, thumbnails beside them.

## 6. Music: pixabay_music

```json
{"query":"inspiring corporate background","min_duration":35,"max_duration":90,
 "output_path":"/tmp/om/projects/SLUG/assets/audio/music.mp3"}
```

Then cut and fade a bed the length of the video before mixing:

```bash
ffmpeg -y -hide_banner -loglevel error -ss 8 -t 34 -i assets/audio/music.mp3 \
  -af "afade=t=in:st=0:d=1.5,afade=t=out:st=30.5:d=3.5,volume=0.9" \
  -ar 48000 -ac 2 build/music_bed.wav
```

## 7. Clip normalization

Normalize every clip to the timeline format first, so compose only trims and concatenates. This keeps memory flat and makes compose fast.

```bash
enc () { ffmpeg -y -hide_banner -loglevel error -i "$1" \
  -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,eq=contrast=1.06:saturation=1.08:brightness=-0.02" \
  -an -c:v libx264 -crf 22 -preset veryfast "$2" && echo "ok $2"; }
enc assets/video/raw/clips/<file>.webm build/nA.mp4
```

`crf 22 -preset veryfast` on a 1-core box runs roughly real time; a 5 second clip takes a few seconds. Probe every normalized file for duration before cutting to it.

## 8. Subtitles: ASS, Arabic-safe

Write an ASS file, not SRT: you need per-event positioning. Two rules that cost an hour last time:

- Use **Noto Sans Arabic**, never Noto Kufi Arabic. Kufi has no ASCII colon glyph, libass falls back to DejaVu, DejaVu has no Arabic, and every Arabic line renders as empty boxes.
- Use Arabic punctuation (`،`). Avoid ASCII `:` in Arabic lines entirely.

Put explicit per-event overrides so `force_style` cannot break the look: `{\an5\pos(540,430)\fnNoto Sans Arabic\fs90\b1\bord7\shad4\1c&HFFFFFF&\3c&H12100E&\fad(400,300)}` for the hook and `{\an5\pos(540,1650)\fnNoto Sans Arabic\fs58\b1\bord6\shad2...}` for narration lines. PlayRes 1080x1920. Hook shows 0.4s to about 4.3s; each narration cue runs from its line's start to the next line's start minus 0.25s.

## 9. Audio mix: audio_mixer full_mix

```json
{"operation":"full_mix",
 "tracks":[{"path":".../s1.wav","role":"speech","start_seconds":0.35},
           {"path":".../s2.wav","role":"speech","start_seconds":4.55},
           {"path":"build/music_bed.wav","role":"music","volume":0.35}],
 "ducking":{"enabled":true,"music_volume_during_speech":0.18,"attack_ms":200,"release_ms":600},
 "normalize":true,"loudnorm_target":-14,"target_duration":34.0,
 "output_path":"build/mix.wav"}
```

`start_seconds` per speech track is how you place the lines; keep 0.3 to 0.5s lead-in and gaps. Then convert to stereo, because the ffmpeg compose path wants stereo AAC:

```bash
ffmpeg -y -hide_banner -loglevel error -i build/mix.wav -ac 2 -ar 48000 build/mix_stereo.wav
```

## 10. Compose: video_compose

```json
{"operation":"compose","output_path":"build/assembled.mp4",
 "audio_path":"build/mix_stereo.wav","crf":22,"preset":"ultrafast",
 "edit_decisions":{"render_runtime":"ffmpeg",
   "metadata":{"compose_target":{"width":1080,"height":1920,"fit":"cover"}},
   "cuts":[{"source":"build/nA.mp4","in_seconds":1.0,"out_seconds":5.55},
           {"source":"build/nB1.mp4","in_seconds":0.5,"out_seconds":5.55},
           {"source":"build/endcard.mp4","in_seconds":0.03,"out_seconds":5.90}]}}
```

Use `render_runtime: ffmpeg`. Remotion is absent and needs an npm install. `preset: ultrafast` matters: the default is what dies on a small box.

**Known failure:** on a 2 GB single-core box the compose pass that burns subtitles and muxes audio gets SIGKILLed mid-encode (exit 137, "Killed"). The cuts and the concat it already produced are fine. Finish that one pass yourself on its output, which is also where the subtitles and fades go:

```bash
ffmpeg -y -hide_banner -loglevel error -i build/assembled.mp4 \
  -vf "subtitles=build/subs.ass:force_style='FontName=Inter,FontSize=28,Bold=1,BorderStyle=1,Outline=2,Shadow=0,MarginV=40,Alignment=2',fade=t=in:st=0:d=0.35,fade=t=out:st=33.25:d=0.75" \
  -c:v libx264 -crf 21 -preset veryfast -pix_fmt yuv420p -c:a copy -movflags +faststart build/final.mp4
```

The `force_style` font there is irrelevant to Arabic: every event carries its own `\fn`, which wins.

## 11. End card

Design it as a PNG with PIL (raqm shaping is available; pass `layout_engine=ImageFont.Layout.RAQM` and `direction="rtl", language="ar"` for Arabic), then animate a slow push-in:

```bash
ffmpeg -y -hide_banner -loglevel error -loop 1 -i build/endcard.png \
  -vf "zoompan=z='min(1+0.0006*on,1.09)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=177:s=1080x1920:fps=30,format=yuv420p" \
  -t 5.9 -r 30 -c:v libx264 -crf 20 -preset veryfast build/endcard.mp4
```

Fonts on the box: `/usr/share/fonts/truetype/noto/NotoKufiArabic-ExtraBold.ttf` is fine for PIL (raqm shapes it correctly); the Kufi glyph gap only bites libass. Keep the card to a brand line, one Arabic headline and one subline.

## 12. Verification gate, before anything is delivered

```bash
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,codec_type,width,height,r_frame_rate,channels,sample_rate -of default=nw=1 build/final.mp4
ffmpeg -v error -i build/final.mp4 -f null -            # must print nothing
for t in 2 7 12 21 26 31; do ffmpeg -y -hide_banner -loglevel error -ss $t -i build/final.mp4 -frames:v 1 build/g_$t.png; done
ffmpeg -hide_banner -i build/final.mp4 -af volumedetect -f null - 2>&1 | grep -E 'mean_volume|max_volume'
```

Then look at the frames yourself: subtitle position, Arabic shaping, no tofu boxes, no watermarked footage. Re-transcribe the finished audio (`tools read` on the mp4 or wav returns a transcript) and compare it to the script. That is how you prove the narration is really in the file and not a silent track.

Deliver the master to `/downloads/`. If a copy has to fit an attachment limit, re-encode `-crf 26 -preset veryfast -c:a copy` and re-check the decode; 30 MB became 13.5 MB with no visible loss.

## Honest limits

- Free path is Piper + Wikimedia/archive.org + Pixabay music + ffmpeg. Everything generative (Veo, Kling, Sora, ElevenLabs, image models, AI music) needs a paid key.
- No semantic clip retrieval without a local CLIP model, so footage is keyword search plus your own eyes.
- Three usable clips means repeats. If the video needs more variety, either shorten it or ask the user whether a paid stock key is acceptable.
- AGPL-3.0: fine for our own output and internal use; a hosted service built on it has to publish its source.
- Expect about 15 minutes end to end for a 34 second cut on a 1-core 2 GB box, mostly encoding. Run long encodes with the bash timeout in mind and check the output file, not the exit code alone.

## Failure table

| Symptom | Cause | Fix |
| --- | --- | --- |
| Compose exits 137 / "Killed" | memory ceiling on the final burn+mux pass | re-run compose with `preset: ultrafast`, then finish with the direct ffmpeg subtitle pass above |
| Arabic subtitles are empty boxes | Kufi font lacks ASCII colon, libass falls back to DejaVu | Noto Sans Arabic + Arabic punctuation |
| `coverr` 401 | needs an API key | drop it from `sources` |
| Junk footage | archive.org keyword search | switch to `wikimedia`, check thumbnails |
| `python: can't open file '/tmp/omrun.py'` | wrong path, or file written in the other box | keep every file in the workspace box, one box per command |
| Mix sounds thin or silent in the final | mono mix fed to a stereo encode | convert with `-ac 2 -ar 48000` before compose |
| Narration sounds fine but video has no audio | audio not mapped | confirm `audio_path` in compose and check `codec_type=audio` in ffprobe |
