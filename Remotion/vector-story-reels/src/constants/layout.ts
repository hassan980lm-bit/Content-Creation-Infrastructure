// Single source of truth for canvas geometry, per vector-story-director rule 1.
// The numeric values come from the skill's own scene-palettes-and-fx template so
// there is exactly one definition of the ground line in the project.
export {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  CANVAS_WIDTH as WIDTH,
  CANVAS_HEIGHT as HEIGHT,
  GROUND_Y,
  PALETTES,
} from '../components/scenes/ScenePalettes';

export const FPS = 30;

/** Bottom 26% of the frame: y = 1420 .. 1920. Captions live inside it. */
export const CAPTION_SAFE_ZONE = {top: 1380, bottom: 1620} as const;

/** Social platform UI sits below this line; keep text above it. */
export const SOCIAL_UI_ZONE_TOP = 1600;

/** Top rim of the brick well used in the well-cutaway beat. */
export const WELL_RIM_Y = 1160;
