---
name: desert-story-cinematography
description: >-
  Environment, lighting, particle FX, and scene-transition skill for 2D flat-vector
  storytelling Reels in Remotion. Covers desert/heat palettes, cutaway well scenes,
  interior study/book narration frames, divine light shafts, water droplet & ripple
  physics, and desert-to-meadow mood transformations. Use when designing scene
  backgrounds, lighting, props, or atmospheric effects.
---

# Scene Cinematography, Lighting & Atmospheric FX

Use this skill to craft rich, cohesive 2D vector environments that reinforce
the emotional arc of each story beat without cluttering the frame.

## 1. Environment Archetypes & Color Palettes

Use cohesive 3-to-4-stop palettes rather than harsh primary colors:

1. **Scorching Desert (`Heat / Struggle`)**:
   - Sky gradient: `#FBF2D5` (top) -> `#F4DFB0` (horizon).
   - Sun: `#F4B434` circle (`r = 56`) with a 2-layer soft radial halo (`opacity: 0.35` and `0.15`). For extreme thirst beats, render 12 small rounded tick rays around the sun pulsing gently in scale/opacity.
   - Distant dunes: Two overlapping sine/bezier silhouettes (`#E8CE9C` and `#DEC08B`).
   - Foreground road: `#C6A476` -> `#9B7B52` with centered dashed road markers (`rgba(255,245,220,0.28)`).

2. **Well Cutaway (`Discovery / Action`)**:
   - Exterior Well: Brick cylinder built from alternating offset `<rect>` rows (`#DFD5BD`, mortar lines `#B4A78C`), dark oval opening at top, two vertical wooden posts (`#5C3B22`) + horizontal crossbar + thin rope + hanging bucket.
   - Interior Cutaway Overlay: Centered vertical rounded shaft (`width ~ 520px`), brick wall pattern (`<pattern>`), cool cyan water pool at bottom (`#7CC6DE`, `opacity: 0.85`), and a horizontal spout pouring a translucent animated water column (`linearGradient`).

3. **Interior Study (`Wisdom / Hadith Narration`)**:
   - Wall: Soft warm sage/cream (`#E7EAD9` -> `#DCE0CC`), floor `#C59B6D`.
   - 4-Pane Wooden Window (`#8B5E3C`): Looking out onto crisp geometric green mountains (`#6A9C78`, `#4A7C59`), sky blue (`#A7D3E8`), and warm sun.
   - Desk & Books: Simple wooden table with 3 stacked side books + 1 open book centered on top with subtle horizontal text lines.
   - **Water Droplet & Ripple FX**: Animate a blue teardrop falling from the window frame onto the open book center; on impact (`frame >= impactFrame`), expand 2 concentric elliptical rings (`stroke="#4EA8DE"`, `opacity` fading `0.9 -> 0`).

4. **Green Meadow (`Mercy / Divine Reward`)**:
   - Sky gradient: `#CBE4F0` (top) -> `#EEF4E0` (horizon).
   - Ground: Smooth `#8DBA76` -> `#6D9E58`.
   - Ambient motion: 2–3 puffy white clouds (overlapping `<circle>` clusters) drifting slowly horizontally (`x += frame * 0.25`), plus 2–3 minimalist V-shaped bird `<path>`s gliding across the sky.

## 2. Lighting & Emotional Effects

- **Divine Light Shafts (`God's Mercy / Forgiveness`)**:
  - Render 1–3 wide vertical trapezoids spanning from `y = 0` down to `GROUND_Y`, centered on the character.
  - Fill with a vertical `linearGradient` from `rgba(255, 240, 170, 0.42)` at top to `rgba(255, 240, 170, 0.05)` at bottom.
  - Gently modulate overall opacity (`0.75 + 0.25 * Math.sin(frame * 0.08)`) for a breathing heavenly glow.
- **Particle Systems (Keep Lightweight & Deterministic)**:
  - **Dust puffs** (dog eating dirt): 4–6 tiny brown circles (`r = 3..6`) spawned modulo cycle near muzzle, drifting up-right and fading out.
  - **Water splashes** (climbing out of well / pouring water): 6–10 small cyan circles (`#5BB5E0`) arcing parabolically (`y = v0*t + 0.5*g*t*t`) with fading opacity.
  - Always derive particle positions deterministically from `frame` (never `Math.random()` inside render!) so Remotion frames remain reproducible.

## 3. Environmental Mood Interpolation (Desert -> Meadow)

Instead of hard-cutting during the climax moral, use `interpolateColors` from
`remotion` over `30` frames:
- Interpolate sky top `#FBF2D5` -> `#CBE4F0`.
- Interpolate ground `#C6A476` -> `#8DBA76`.
- Fade in clouds, birds, and soft sunbeams (`opacity: 0 -> 1`) while fading out harsh desert heat rays.

## Reference Implementation

- Read [scene-palettes-and-fx.tsx](./references/scene-palettes-and-fx.tsx) for reusable gradients, sun/well/study/meadow components, and deterministic particle helpers.
