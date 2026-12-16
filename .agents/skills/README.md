# Vector Story Reels Skills Pack (for Instinct / AI Coding Agents)

This directory contains 3 modular `SKILL.md` packages designed to teach an AI coding agent (such as Instinct, Antigravity, Claude Code, or Codex) how to build **2D flat-vector vertical storytelling Reels (`1080x1920 @ 30fps`)** in **Remotion + React + SVG**, matching the style, rigging, lighting, and bilingual caption system of Karim Gamal's viral Reel.

## Included Skills

1. **`vector-story-director`** — Master pipeline for 9:16 layout constants, narrative beat pacing, audio-to-frame sync, cross-dissolves, bilingual RTL/LTR highlighted captions, and visual still-frame QA.
2. **`svg-character-rigging`** — Hierarchical 2D flat-vector SVG character & quadruped rigs (`HumanRig`, `DogRig`) with bottom-center ground anchors, `transform-origin` limb pivots, walk cycle trigonometry, emotional body lean, parameterized companion variants, and `clipPath` well masking.
3. **`desert-story-cinematography`** — Multi-environment vector backgrounds (Desert Heat, Well Cutaway, Interior Study, Green Meadow), divine light shafts, deterministic dust/water particle FX, and smooth `interpolateColors` mood transformations.

## How to Use

- **Option A (Project Workspace):** Copy the `.agents/` folder into the root of your Remotion video project (or open `instinct-vector-reels-skills` as your active workspace).
- **Option B (Global Skills):** Copy the three skill folders inside `.agents/skills/` into your agent's global skills directory (e.g., `~/.gemini/config/skills/` or your Instinct skills folder).
- **Prompt Example:**
  > "استخدم سكيلز `vector-story-director` و `svg-character-rigging` و `desert-story-cinematography` عشان تعملي فيديو ريلز 9:16 بـ Remotion يحكي قصة [اسم القصة] بنفس أسلوب الفيكتور والترجمة المزدوجة."
