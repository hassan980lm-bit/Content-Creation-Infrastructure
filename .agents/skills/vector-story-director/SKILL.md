---
name: vector-story-director
description: >-
  End-to-end production skill for generating 2D flat-vector vertical storytelling
  Reels/Shorts (1080x1920, 30fps) in Remotion using modular SVG character rigs,
  bilingual Arabic/English highlighted captions, and audio-synced scene beats.
  Use when asked to create animated story videos, parables, historical/moral
  reels, or Remotion vector animations with characters and narration.
---

# Vector Story Director (9:16 Flat-Vector Reels Pipeline)

Use this skill to plan, structure, code, and render narrative 2D vector videos
in **Remotion** (`1080x1920`, `30fps`) without layout drift, broken Arabic
subtitles, stiff characters, or desynced scenes.

## Mandatory Production Rules

1. **Canvas & Coordinate System**:
   - Always render at `width={1080}`, `height={1920}`, `fps={30}`.
   - Establish a single **Ground Horizon Line** across outdoor scenes at
     `GROUND_Y = 1420` (approx. `74%` down the frame). Every standing character,
     animal, well, or tree MUST anchor its feet/base to `GROUND_Y` unless
     explicitly inside a cutaway/interior scene.
   - Reserve the bottom `26%` (`y = 1420` to `1920`) for the **Caption & UI
     Safe Zone** (social media overlays sit below `y = 1600`, so place captions
     around `y = 1460..1560`).

2. **Beat-Driven Storyboard First (Before Writing Scene Code)**:
   - Break the script into **Narrative Beats** (`2.0s` to `4.5s` per beat).
   - Never exceed **1–2 short clauses per beat** so captions stay readable in
     1–2 lines.
   - Define `scenes.ts` with exact `startFrame`, `durationInFrames`, `environment`,
     `cameraMode`, `arCaption` (with `highlightWords`), `enCaption`, and
     `characterActions`.
   - If using TTS/Voiceover: generate audio first, measure actual duration per
     line (`ffprobe`), and set `durationInFrames = Math.ceil(audioSeconds * 30) + 10`
     (padding frames) BEFORE coding animations.

3. **Required Modular Architecture**:
   Never dump an entire video into one giant component. Split into:
   - `src/constants/layout.ts` — `WIDTH`, `HEIGHT`, `FPS`, `GROUND_Y`, palettes.
   - `src/components/rigs/HumanRig.tsx` — see `svg-character-rigging` skill.
   - `src/components/rigs/AnimalRig.tsx` — see `svg-character-rigging` skill.
   - `src/components/scenes/EnvironmentLayer.tsx` — see `desert-story-cinematography` skill.
   - `src/components/ui/BilingualCaptions.tsx` — Arabic RTL primary + English LTR secondary.
   - `src/scenes/Beat*.tsx` — individual scene beats wrapped in `<Sequence>`.

4. **Bilingual Caption Spec (Exact Visual Hierarchy)**:
   - **Scrim**: Place a soft dark radial/linear gradient (`rgba(0,0,0,0.45)` -> `transparent`)
     behind the subtitle zone (`y = 1380..1620`) so white text stays readable
     over bright sand or grass.
   - **Primary Arabic Line**:
     - `dir="rtl"`, font `'Cairo'`, `'Tajawal'`, or `'IBM Plex Sans Arabic'`, weight `700`–`800`.
     - Size `48px`–`54px`, color `#FFFFFF`, subtle drop shadow (`0 3px 10px rgba(0,0,0,0.65)`).
     - Highlight 1–2 emotional or pivotal words in warm gold (`#F5C542`).
   - **Secondary English Line**:
     - `dir="ltr"`, font `'Inter'` or `'Plus Jakarta Sans'`, weight `500`.
     - Size `24px`–`28px`, color `rgba(255,255,255,0.88)`, placed `12px`–`16px` below the Arabic line.
   - Animate caption entrance with a subtle `8px` upward slide + opacity fade over `6` frames (`spring` or `interpolate` with `Easing.out(Easing.cubic)`).

5. **Transitions & Pacing**:
   - **Standard cut / Cross-dissolve**: `10`–`15` frames (`0.33s`–`0.5s`) opacity blend between scenes.
   - **Cutaway (e.g., Well interior / Study window)**: Cross-fade the overlay container over the background or swap cleanly while keeping the ambient sky/mood consistent.
   - **Moral Transformation Beat**: Keep characters in the exact same screen coordinates while smoothly interpolating background colors (e.g., hot desert -> lush green meadow) over `25`–`35` frames.

6. **Mandatory Visual QA Loop**:
   Before delivering the final render:
   - Render still frames at key timestamps (`npx remotion still <CompId> out/frame_<n>.png --frame=<n>`) covering:
     1. Opening entrance frame
     2. Mid-walk / action peak frame
     3. Emotion / close-up / cutaway frame
     4. Climax / environment shift frame
     5. Closing frame
   - Inspect every PNG: verify zero floating feet above `GROUND_Y`, zero clipped Arabic glyphs, zero overlapping captions, and proper `transform-origin` limb joints (arms/legs must never detach from shoulders/hips).
