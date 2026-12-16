// Beat-driven storyboard, per vector-story-director rule 2.
// Captions wrap pivotal words in *asterisks* for the gold highlight pass.
export interface SceneBeat {
  id: string;
  startFrame: number;
  durationInFrames: number;
  environment: 'desert' | 'well' | 'meadow';
  cameraMode: 'static' | 'push-in';
  arCaption: string;
  enCaption: string;
  characterActions: string[];
}

export const SCENES: SceneBeat[] = [
  {
    id: 'beat-1-desert-walk',
    startFrame: 0,
    durationInFrames: 80,
    environment: 'desert',
    cameraMode: 'static',
    arCaption: 'راجل بيمشي في *صحرا* قاسية، والكلب عطشان جنبه.',
    enCaption: 'A man crosses a harsh desert, his dog thirsting beside him.',
    characterActions: ['man: walk cycle, leanDeg 12', 'dog: lying, panting, ribs showing'],
  },
  {
    id: 'beat-2-well',
    startFrame: 70,
    durationInFrames: 70,
    environment: 'well',
    cameraMode: 'static',
    arCaption: 'نزل البير وطلع الميّة في *إيده*.',
    enCaption: 'He climbed the well and brought the water up in his hands.',
    characterActions: ['man: clipPath emergence behind the rim', 'arm: raised to -110deg', 'splash: deterministic droplets'],
  },
  {
    id: 'beat-3-mercy',
    startFrame: 130,
    durationInFrames: 50,
    environment: 'meadow',
    cameraMode: 'push-in',
    arCaption: 'سقى الكلب، والرحمة نزلت *نور* على المكان.',
    enCaption: 'He gave the dog water, and mercy came down as light.',
    characterActions: ['man: raised hands', 'dog: standing', 'sky: desert to meadow over 30 frames', 'light: divine shaft'],
  },
];
