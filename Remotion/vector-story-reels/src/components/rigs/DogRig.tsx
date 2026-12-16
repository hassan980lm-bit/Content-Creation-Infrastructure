import React from 'react';

export type DogState = 'lying' | 'standing';

export interface DogRigProps {
  x: number;
  y: number;
  facing?: 1 | -1;
  scale?: number;
  state?: DogState;
  /** Frame counter for deterministic panting, ear, and tail motion. */
  frame: number;
  /** Show rib marks for thirsty/exhausted scenes. */
  showRibs?: boolean;
  /** Show pink panting tongue. */
  panting?: boolean;
  headTiltDeg?: number;
  opacity?: number;
}

/**
 * Multi-state 2D flat-vector dog rig anchored at bottom-center (0, 0).
 */
export const DogRig: React.FC<DogRigProps> = ({
  x,
  y,
  facing = 1,
  scale = 1,
  state = 'lying',
  frame,
  showRibs = true,
  panting = true,
  headTiltDeg = 0,
  opacity = 1,
}) => {
  const isLying = state === 'lying';
  const bodyY = isLying ? -24 : -58;
  const tongueScale = panting ? 1 + 0.14 * Math.sin(frame * 0.45) : 0;
  const tailDeg = isLying
    ? 22 + Math.sin(frame * 0.08) * 3
    : -18 + Math.sin(frame * 0.25) * 10;
  const earDeg = Math.sin(frame * 0.12) * 3;

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${facing * scale}, ${scale})`}
      opacity={opacity}
    >
      {/* Ground shadow */}
      <ellipse
        cx={0}
        cy={0}
        rx={isLying ? 78 : 66}
        ry={7}
        fill="rgba(0,0,0,0.22)"
      />

      {/* Standing Legs */}
      {!isLying && (
        <g>
          <rect x={-46} y={-46} width={14} height={46} rx={7} fill="#7B4E2D" />
          <rect x={-26} y={-46} width={14} height={46} rx={7} fill="#96633D" />
          <rect x={18} y={-46} width={14} height={46} rx={7} fill="#7B4E2D" />
          <rect x={34} y={-46} width={14} height={46} rx={7} fill="#96633D" />
          <ellipse cx={-39} cy={-2} rx={8} ry={3.5} fill="#3F2716" />
          <ellipse cx={-19} cy={-2} rx={8} ry={3.5} fill="#3F2716" />
          <ellipse cx={25} cy={-2} rx={8} ry={3.5} fill="#3F2716" />
          <ellipse cx={41} cy={-2} rx={8} ry={3.5} fill="#3F2716" />
        </g>
      )}

      {/* Tail */}
      <g transform={`translate(-56, ${bodyY - 4}) rotate(${tailDeg}, 0, 0)`}>
        <rect x={-38} y={-5} width={42} height={10} rx={5} fill="#7B4E2D" />
      </g>

      {/* Main Torso */}
      <g transform={`translate(0, ${bodyY})`}>
        <rect x={-60} y={-24} width={116} height={48} rx={24} fill="#9E6B47" />
        {/* Belly highlight */}
        <path
          d="M -18 24 A 34 20 0 0 1 42 24 Z"
          fill="#C79E74"
        />
        {/* Rib marks */}
        {showRibs && (
          <g stroke="#6D4529" strokeWidth={3} strokeLinecap="round" opacity={0.7}>
            <line x1={-32} y1={-10} x2={-26} y2={6} />
            <line x1={-18} y1={-10} x2={-12} y2={6} />
            <line x1={-4} y1={-10} x2={2} y2={6} />
          </g>
        )}
      </g>

      {/* Front tucked paw when lying */}
      {isLying && (
        <g>
          <rect x={16} y={-14} width={44} height={13} rx={6.5} fill="#875837" />
          <ellipse cx={58} cy={-7} rx={8} ry={5} fill="#3F2716" />
        </g>
      )}

      {/* Head Group */}
      <g transform={`translate(56, ${bodyY - 10}) rotate(${headTiltDeg}, 0, 0)`}>
        {/* Neck bridge */}
        <rect x={-18} y={-12} width={28} height={24} rx={10} fill="#9E6B47" />
        {/* Cranium */}
        <circle cx={10} cy={-10} r={20} fill="#9E6B47" />
        {/* Snout */}
        <rect x={10} y={-14} width={28} height={20} rx={10} fill="#C79E74" />
        {/* Nose */}
        <circle cx={36} cy={-9} r={4.5} fill="#1E1815" />
        {/* Eye */}
        <circle cx={17} cy={-15} r={2.8} fill="#1E1815" />

        {/* Panting Tongue */}
        {panting && (
          <g transform={`translate(22, 4) scale(1, ${tongueScale})`}>
            <rect x={-4} y={0} width={9} height={18} rx={4.5} fill="#E5738A" />
          </g>
        )}

        {/* Floppy Ear */}
        <g transform={`translate(-2, -18) rotate(${earDeg}, 0, 0)`}>
          <rect x={-8} y={0} width={16} height={30} rx={8} fill="#6E4427" />
        </g>
      </g>
    </g>
  );
};
