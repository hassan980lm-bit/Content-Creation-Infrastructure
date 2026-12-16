# vector-story-reels

A working Remotion project built from Hassan's three skills
(`.agents/skills/vector-story-director`, `svg-character-rigging`,
`desert-story-cinematography`). It exists to prove the skills render, not just
compile: the stills and the clip below came out of this project.

## What is here

- `src/constants/layout.ts` - canvas geometry, one source of truth. `GROUND_Y`,
  the caption safe zone and the well rim are re-exported from the skill's own
  `scene-palettes-and-fx` template so there is a single definition of the
  ground line.
- `src/components/rigs/HumanRig.tsx`, `DogRig.tsx` - the skill templates,
  byte-identical to the pack. Geometry untouched.
- `src/components/scenes/ScenePalettes.tsx` - the skill's environment template,
  byte-identical. `EnvironmentLayer.tsx` adds the brick well and a deterministic
  splash on top of it.
- `src/components/ui/BilingualCaptions.tsx` - the skill's caption template,
  byte-identical except for one import path (`./layout` ->
  `../../constants/layout`). `CaptionLayer.tsx` wraps it to lift the block 44px;
  see the comment in that file for the measurement behind it.
- `src/scenes/scenes.ts` - the beat storyboard (start frame, duration,
  environment, camera, Arabic + English captions, character actions).
- `src/scenes/Beat*.tsx` - one component per beat, each inside a `<Sequence>`.
- `src/Video.tsx` - the composition: overlapping scene sequences with a 12/10
  frame cross-dissolve, and caption sequences on non-overlapping windows so one
  line never dissolves into the next.

## Run it

```bash
npm install
npx remotion still  src/index.ts ThirstStory out/frame-40.png --frame=40
npx remotion render src/index.ts ThirstStory out/thirst-story-6s.mp4 --concurrency=1
```

Fonts are local variable TTFs in `public/fonts` (Cairo for Arabic, Inter for
Latin) so a render never depends on a font CDN. `FontGate` in `src/Root.tsx`
holds the render until both are ready.

## What was verified on the render box

Ubuntu 22.04, 1 vCPU, 2 GB RAM, no GPU, Node 22.24.0, Chrome 159.
`remotion` 4.0.400 installed its own headless shell.

- `npx remotion still` - 1080x1920 PNG, 5 key frames.
- `npx remotion render` - 180 frames, 1080x1920, 30 fps, h264, 6.06 s, 1.07 MB,
  full decode with no errors, about 75 s wall clock at concurrency 1.
- Pixels inspected: feet on `GROUND_Y = 1420`, Arabic glyphs shaped correctly by
  Cairo (no tofu, correct RTL joining), gold highlight on the marked words,
  caption block spanning y = 1413..1574 (above the y = 1600 platform-UI line),
  limbs attached at their pivots through the walk cycle and the arm raise.

## Known limits of this proof

- The Arabic copy is placeholder wording I wrote to exercise the caption system.
  It is not a script Hassan approved.
- Only two of the four environment archetypes are exercised here: outdoor
  desert/meadow and the well cutaway. The interior study and the pouring-water
  spout are not rendered.
- `DogRig` only implements the `lying` and `standing` states; the skill text
  mentions `eating-dirt` and `drinking`, which the reference template does not
  ship.
