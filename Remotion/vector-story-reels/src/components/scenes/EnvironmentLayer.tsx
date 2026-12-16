import React from 'react';
import { CANVAS_WIDTH, GROUND_Y } from './ScenePalettes';
import { WELL_RIM_Y } from '../../constants/layout';

// The outdoor + light-shaft layers come straight from desert-story-cinematography's
// reference template, unmodified.
export { OutdoorEnvironment, DivineLightShaft } from './ScenePalettes';

const WELL_HALF_W = 260;
const WELL_BOTTOM = GROUND_Y;
const BRICK_H = 30;
const BRICK_W = 88;

/** Dark opening seen through the rim. Draw this BEHIND the character. */
export const WellOpening: React.FC<{ centerX: number }> = ({ centerX }) => (
  <g>
    <rect
      x={centerX - WELL_HALF_W}
      y={WELL_RIM_Y}
      width={WELL_HALF_W * 2}
      height={WELL_BOTTOM - WELL_RIM_Y}
      fill="#3A3226"
    />
    <ellipse
      cx={centerX}
      cy={WELL_RIM_Y}
      rx={WELL_HALF_W - 6}
      ry={24}
      fill="#2A241B"
    />
  </g>
);

/**
 * Brick cylinder, rim ring, wooden posts and a bucket resting on the rim.
 * Draw this IN FRONT of the character so the body emerges from the shaft.
 */
export const WellFront: React.FC<{
  centerX: number;
  frame: number;
  showBucket?: boolean;
}> = ({ centerX, frame, showBucket = true }) => {
  const rows = Math.ceil((WELL_BOTTOM - WELL_RIM_Y) / BRICK_H);
  const bricks: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    const y = WELL_RIM_Y + r * BRICK_H;
    const shift = r % 2 === 0 ? 0 : BRICK_W / 2;
    for (let x = centerX - WELL_HALF_W - shift; x < centerX + WELL_HALF_W; x += BRICK_W) {
      bricks.push(
        <rect
          key={`b-${r}-${x}`}
          x={x}
          y={y}
          width={BRICK_W - 4}
          height={BRICK_H - 4}
          rx={4}
          fill="#DFD5BD"
          stroke="#B4A78C"
          strokeWidth={2}
        />
      );
    }
  }
  const postTop = WELL_RIM_Y - 165;
  const bucketX = centerX + WELL_HALF_W - 40;
  const bucketY = WELL_RIM_Y - 34;
  const ropeSway = Math.sin(frame * 0.1) * 2;
  return (
    <g>
      <defs>
        <clipPath id="wellBodyClip">
          <rect
            x={centerX - WELL_HALF_W}
            y={WELL_RIM_Y}
            width={WELL_HALF_W * 2}
            height={WELL_BOTTOM - WELL_RIM_Y}
          />
        </clipPath>
      </defs>

      {/* Posts sit behind the rim so nothing crosses the character */}
      <rect x={centerX - WELL_HALF_W - 10} y={postTop} width={22} height={WELL_RIM_Y - postTop} rx={7} fill="#5C3B22" />
      <rect x={centerX + WELL_HALF_W - 12} y={postTop} width={22} height={WELL_RIM_Y - postTop} rx={7} fill="#5C3B22" />

      <g clipPath="url(#wellBodyClip)">{bricks}</g>

      {/* Rim ring */}
      <ellipse
        cx={centerX}
        cy={WELL_RIM_Y}
        rx={WELL_HALF_W + 4}
        ry={30}
        fill="none"
        stroke="#C9BC9F"
        strokeWidth={20}
      />

      {showBucket && (
        <g transform={`translate(${bucketX + ropeSway}, 0)`}>
          <line x1={0} y1={postTop + 8} x2={0} y2={bucketY - 20} stroke="#B9A88A" strokeWidth={5} />
          <path
            d={`M -26 ${bucketY - 20} L 26 ${bucketY - 20} L 20 ${bucketY + 22} L -20 ${bucketY + 22} Z`}
            fill="#8A5E36"
          />
          <rect x={-26} y={bucketY - 22} width={52} height={8} rx={4} fill="#A97944" />
        </g>
      )}
    </g>
  );
};

/** Deterministic splash droplets: positions are a pure function of frame. */
export const Splash: React.FC<{
  centerX: number;
  originY: number;
  startFrame: number;
  frame: number;
  count?: number;
}> = ({ centerX, originY, startFrame, frame, count = 9 }) => {
  const t = frame - startFrame;
  if (t < 0 || t > 34) return null;
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const angle = -Math.PI / 2 + (i - (count - 1) / 2) * 0.26;
        const speed = 7.5 + (i % 3) * 1.6;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        const x = centerX + vx * t;
        const y = originY + vy * t + 0.5 * 0.42 * t * t;
        const opacity = Math.max(0, 1 - t / 34);
        return <circle key={i} cx={x} cy={y} r={4 + (i % 3)} fill="#5BB5E0" opacity={opacity} />;
      })}
    </g>
  );
};

/** Soft vignette so bright sand never washes the caption edge out. */
export const Vignette: React.FC = () => (
  <rect x={0} y={0} width={CANVAS_WIDTH} height={1920} fill="url(#vignetteGrad)" opacity={0.35} />
);
