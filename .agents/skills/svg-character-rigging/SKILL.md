---
name: svg-character-rigging
description: >-
  Technical rigging and animation standard for 2D flat-vector SVG characters and
  animals in Remotion/React. Covers hierarchical joint pivots, transform-origin
  anchors, walk cycles, emotional body lean, parameterized character variants,
  quadruped poses, and clipPath container masking. Use whenever building or
  animating 2D vector characters, companions, or animals.
---

# 2D Flat-Vector SVG Character & Animal Rigging

Follow this exact mechanical pattern so characters look expressive, grounded,
and cohesive across every scene without ever detaching limbs or looking stiff.

## 1. Visual Design Rules (Flat Geometric Cutout Style)

- **Zero outer black outlines (`stroke="none"`)**: Build silhouettes using clean,
  flat filled shapes with subtle value shifts (e.g., slightly darker back limbs,
  a vertical highlight strip on robes, soft elliptical ground shadows).
- **Consistent Proportions (Inside a `200 x 360` Local Rig ViewBox)**:
  - Total character height: ~`260`–`290px` inside local coordinate space,
    anchored at `(0, 0)` = **bottom center of the feet**.
  - Anchoring `(0, 0)` at the feet makes placing any character on `GROUND_Y`
    trivial: `translate(${x}, ${GROUND_Y})`.
- **Anatomical Parts (Layered Back-to-Front)**:
  1. `GroundShadow`: Soft dark ellipse (`rgba(0,0,0,0.22)`) at `(0, 0)` — scales slightly inversely with vertical jump/bob.
  2. `BackFoot` & `FrontFoot`: Rounded pill/ellipse shoes (`#1E1E1E`) with thin light sole (`#F0F0F0`).
  3. `Robe / Torso`: Tapered rounded trapezoid (`<path>` or rounded `<polygon>`) covering hips to ankles (`y = -215` to `-14`). Include a subtle vertical shading band on one edge for 2.5D depth.
  4. `HeadGroup` (pivots at neck `y = -215`):
     - `Neck` & `HeadCircle` (`r = 26`, skin tone).
     - `Hair / Cap`: Upper dome arc or `<path>` (`taqiyah` / hair).
     - `Beard` (optional prop: `'none' | 'black' | 'white'`): Rounded lower-face U-shape covering jaw/chin.
     - `Eye`: Single crisp dark circle (`r = 3.2`) offset toward facing direction (`facing: 1 | -1`).
  5. `ArmGroup` (pivots at shoulder `(0, -198)`):
     - `Sleeve`: Rounded pill `<rect>` (`rx = 11`) matching `robeColor`.
     - `Hand`: Small peach/skin `<circle>` (`r = 9`) at the distal tip of the sleeve.
     - `PropSlot`: Optional child group attached to the hand tip (e.g., leather boot/water vessel, book, staff) so held objects automatically follow arm rotation!

## 2. Parameterized Variant Reuse (Multi-Character Crowds)

Never copy-paste SVG code for different characters (e.g., the Prophet's
companions or background listeners). Expose a single `<HumanRig />` component
with props:
- `robeColor`, `robeShadeColor`
- `skinColor`
- `headwear`: `'dark-cap' | 'white-cap' | 'none'`
- `beard`: `'black' | 'white' | 'none'`
- `facing`: `1` (right) or `-1` (left)
- `scale`: number (use `0.78`–`0.85` for children/smaller figures, `1.0` for adults)
- `pose`: `{ leanDeg, armDeg, headTiltDeg, walkPhase, bobY, raisedHands }`

## 3. Joint Math & Motion Formulas (30fps Smoothness)

- **Walk Cycle**:
  - `walkPhase = (frame / 18) * Math.PI * 2` (roughly 1.67 steps/sec).
  - `frontFootX = Math.sin(walkPhase) * 14`, `frontFootY = -Math.max(0, Math.cos(walkPhase)) * 5`.
  - `backFootX = Math.sin(walkPhase + Math.PI) * 14`, `backFootY = -Math.max(0, Math.cos(walkPhase + Math.PI)) * 5`.
  - `bobY = -Math.abs(Math.sin(walkPhase)) * 5` (applied to torso + head, NOT the ground shadow!).
- **Exhaustion / Thirst Lean**:
  - Rotate the entire upper body group around the ankles `(0, -12)` by `+10deg` to `+16deg` (`leanDeg`), and tilt `headTiltDeg` slightly upward (`-8deg`) or drooping (`+12deg`).
- **Gesturing / Speaking / Pouring**:
  - Animate `armDeg` with `interpolate` + `Easing.inOut(Easing.sin)` between `-15deg` (resting at side), `-65deg` (pointing forward), and `-115deg` (raising water/supplicating).
- **Well Emergence / Container Masking (`<clipPath>`)**:
  - When a character climbs out of a well, wrap the character inside an SVG `<clipPath>` rectangle whose bottom edge equals the **top rim of the brick well** (`y = WELL_RIM_Y`). Animate the character's `y` from `WELL_RIM_Y + 260` up to `WELL_RIM_Y` so they emerge smoothly behind the bricks without overlapping the front wall!

## 4. Quadruped Animal Rig (`<DogRig />`)

Build animals with explicit pose states rather than static drawings:
- **States**: `'lying' | 'eating-dirt' | 'standing' | 'drinking'`
- **Key Sub-groups**:
  - `Body`: Rounded capsule with lighter belly patch + subtle rib strokes (conveys hunger/thirst).
  - `Legs`: 4 rounded pill legs (hidden/tucked horizontally when `'lying'`, vertical to `GROUND_Y` when `'standing'`).
  - `Head & Floppy Ear`: Pivots at neck; ear rotates slightly (`Math.sin(frame * 0.15) * 4`).
  - `Panting Tongue`: Pink rounded `<rect>` hanging from muzzle; scales vertically (`1 + 0.15 * Math.sin(frame * 0.45)`) to create a rapid panting rhythm.
  - `Tail`: Angled rounded bar pivoting at hip (`Math.sin(frame * 0.25) * 10` when happy/hydrated, drooping when exhausted).

## Reference Implementations

- Read [human-rig-template.tsx](./references/human-rig-template.tsx) for the complete parameterized React/SVG `<HumanRig />`.
- Read [dog-rig-template.tsx](./references/dog-rig-template.tsx) for the complete multi-state `<DogRig />`.
