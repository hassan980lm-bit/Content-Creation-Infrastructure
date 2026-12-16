import React from 'react';

export interface HumanPose {
  /** Whole-body forward/backward lean in degrees around the ankles (positive = lean forward). */
  leanDeg?: number;
  /** Shoulder rotation in degrees (0 = resting straight down, -75 = pointing forward, -110 = raised). */
  armDeg?: number;
  /** Head tilt in degrees around the neck pivot. */
  headTiltDeg?: number;
  /** Continuous phase in radians for walk cycle; leave undefined when standing still. */
  walkPhase?: number;
  /** Optional vertical breathing or step bounce in px (negative = up). */
  bobY?: number;
}

export interface HumanRigProps {
  x: number;
  y: number;
  facing?: 1 | -1;
  scale?: number;
  robeColor?: string;
  robeShadeColor?: string;
  skinColor?: string;
  headwear?: 'dark-cap' | 'white-cap' | 'none';
  beard?: 'black' | 'white' | 'none';
  pose?: HumanPose;
  /** Optional held prop rendered at the hand tip (inherits arm rotation). */
  heldProp?: React.ReactNode;
  opacity?: number;
}

/**
 * Parameterized 2D flat-vector human rig anchored at bottom-center feet (0, 0).
 * Supports walk cycles, emotional posture leans, arm gestures, and companion variants.
 */
export const HumanRig: React.FC<HumanRigProps> = ({
  x,
  y,
  facing = 1,
  scale = 1,
  robeColor = '#4B627D',
  robeShadeColor = '#3C5068',
  skinColor = '#E8B896',
  headwear = 'dark-cap',
  beard = 'black',
  pose = {},
  heldProp,
  opacity = 1,
}) => {
  const {
    leanDeg = 0,
    armDeg = 6,
    headTiltDeg = 0,
    walkPhase,
    bobY = 0,
  } = pose;

  const isWalking = walkPhase !== undefined;
  const frontFootX = isWalking ? Math.sin(walkPhase) * 14 : 5;
  const frontFootY = isWalking ? -Math.max(0, Math.cos(walkPhase)) * 5 : 0;
  const backFootX = isWalking ? Math.sin(walkPhase + Math.PI) * 14 : -7;
  const backFootY = isWalking ? -Math.max(0, Math.cos(walkPhase + Math.PI)) * 5 : 0;
  const stepBob = isWalking ? -Math.abs(Math.sin(walkPhase)) * 4.5 : bobY;

  const capColor = headwear === 'white-cap' ? '#F3F3EE' : '#1E1A18';
  const beardColor = beard === 'white' ? '#ECECE8' : '#1F1B1A';

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${facing * scale}, ${scale})`}
      opacity={opacity}
    >
      {/* Ground contact shadow anchored at y = 0 */}
      <ellipse cx={0} cy={0} rx={26} ry={5.5} fill="rgba(0,0,0,0.22)" />

      {/* Feet */}
      <g transform={`translate(${backFootX}, ${backFootY})`}>
        <ellipse cx={0} cy={-4} rx={11} ry={4.5} fill="#1E1E1E" />
        <rect x={-10} y={-2.5} width={20} height={2.5} rx={1.2} fill="#EAEAE6" />
      </g>
      <g transform={`translate(${frontFootX}, ${frontFootY})`}>
        <ellipse cx={0} cy={-4} rx={11} ry={4.5} fill="#262626" />
        <rect x={-10} y={-2.5} width={20} height={2.5} rx={1.2} fill="#F4F4F0" />
      </g>

      {/* Upper body pivoting at ankles (0, -10) */}
      <g transform={`translate(0, ${stepBob}) rotate(${leanDeg}, 0, -10)`}>
        {/* Tapered Robe */}
        <path
          d="M -21 -14 L -15 -208 Q 0 -214 15 -208 L 22 -14 Q 0 -10 -21 -14 Z"
          fill={robeColor}
        />
        {/* Subtle vertical shading strip on back edge */}
        <path
          d="M -21 -14 L -15 -208 Q -8 -211 -5 -209 L -8 -13 Q -15 -12 -21 -14 Z"
          fill={robeShadeColor}
          opacity={0.55}
        />

        {/* Head Group pivoting at neck (0, -214) */}
        <g transform={`translate(0, -214) rotate(${headTiltDeg}, 0, 0)`}>
          <rect x={-7} y={-10} width={14} height={14} rx={4} fill={skinColor} />
          <circle cx={2} cy={-26} r={24} fill={skinColor} />

          {/* Eye (profile facing right in local space) */}
          <circle cx={15} cy={-29} r={2.8} fill="#1B1918" />

          {/* Headwear */}
          {headwear !== 'none' && (
            <path
              d="M -22 -30 A 24 23 0 0 1 25 -32 Q 4 -38 -22 -30 Z"
              fill={capColor}
            />
          )}

          {/* Beard */}
          {beard !== 'none' && (
            <path
              d="M -14 -24 Q -6 -22 2 -23 Q 14 -24 25 -22 A 23 23 0 0 1 -14 -24 Z"
              fill={beardColor}
            />
          )}
        </g>

        {/* Arm Group pivoting at shoulder (-2, -192) */}
        <g transform={`translate(-2, -192) rotate(${armDeg}, 0, 0)`}>
          <rect x={-9} y={-6} width={18} height={74} rx={9} fill={robeColor} />
          <circle cx={0} cy={70} r={8} fill={skinColor} />
          {heldProp && <g transform="translate(0, 74)">{heldProp}</g>}
        </g>
      </g>
    </g>
  );
};
