import React from 'react';
import { interpolate, interpolateColors } from 'remotion';

export const CANVAS_WIDTH = 1080;
export const CANVAS_HEIGHT = 1920;
export const GROUND_Y = 1420;

export const PALETTES = {
  desert: {
    skyTop: '#FBF2D5',
    skyBottom: '#F4DFB0',
    duneBack: '#EAD2A1',
    duneFront: '#DFC18B',
    groundTop: '#C8A677',
    groundBottom: '#9A7950',
  },
  meadow: {
    skyTop: '#C9E3F0',
    skyBottom: '#EEF3DF',
    duneBack: '#B8D4B2',
    duneFront: '#A3C69D',
    groundTop: '#8DBA76',
    groundBottom: '#6B9C56',
  },
  study: {
    wallTop: '#E7EAD9',
    wallBottom: '#DCE0CC',
    floorTop: '#C59B6D',
    floorBottom: '#A1794D',
  },
};

interface SkyAndGroundProps {
  /** 0 = scorching desert, 1 = peaceful green meadow */
  meadowProgress?: number;
  sunX?: number;
  sunY?: number;
  showHeatRays?: boolean;
  frame: number;
}

/**
 * Reusable outdoor background with smooth Desert -> Meadow color interpolation.
 */
export const OutdoorEnvironment: React.FC<SkyAndGroundProps> = ({
  meadowProgress = 0,
  sunX = 820,
  sunY = 390,
  showHeatRays = false,
  frame,
}) => {
  const skyTop = interpolateColors(
    meadowProgress,
    [0, 1],
    [PALETTES.desert.skyTop, PALETTES.meadow.skyTop]
  );
  const skyBottom = interpolateColors(
    meadowProgress,
    [0, 1],
    [PALETTES.desert.skyBottom, PALETTES.meadow.skyBottom]
  );
  const groundTop = interpolateColors(
    meadowProgress,
    [0, 1],
    [PALETTES.desert.groundTop, PALETTES.meadow.groundTop]
  );
  const groundBottom = interpolateColors(
    meadowProgress,
    [0, 1],
    [PALETTES.desert.groundBottom, PALETTES.meadow.groundBottom]
  );

  const roadDashOpacity = interpolate(meadowProgress, [0, 0.6], [0.28, 0], {
    extrapolateRight: 'clamp',
  });
  const meadowExtrasOpacity = interpolate(meadowProgress, [0.3, 1], [0, 1], {
    extrapolateLeft: 'clamp',
  });

  return (
    <g>
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
        <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={groundTop} />
          <stop offset="100%" stopColor={groundBottom} />
        </linearGradient>
        <linearGradient id="divineRayGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255, 244, 185, 0.42)" />
          <stop offset="100%" stopColor="rgba(255, 244, 185, 0.04)" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect x={0} y={0} width={CANVAS_WIDTH} height={GROUND_Y} fill="url(#skyGrad)" />

      {/* Sun + Halo */}
      <g opacity={1 - meadowProgress * 0.85}>
        <circle cx={sunX} cy={sunY} r={115} fill="#F7C95E" opacity={0.16} />
        <circle cx={sunX} cy={sunY} r={82} fill="#F7C95E" opacity={0.28} />
        <circle cx={sunX} cy={sunY} r={54} fill="#F4B434" />
        {showHeatRays &&
          Array.from({ length: 12 }).map((_, idx) => {
            const angle = idx * 30;
            const pulse = 1 + 0.12 * Math.sin(frame * 0.15 + idx);
            return (
              <rect
                key={idx}
                x={-3}
                y={-96 * pulse}
                width={6}
                height={18}
                rx={3}
                fill="#F4B434"
                opacity={0.7}
                transform={`translate(${sunX}, ${sunY}) rotate(${angle})`}
              />
            );
          })}
      </g>

      {/* Distant Dunes (fade out in meadow) */}
      <g opacity={1 - meadowProgress}>
        <path
          d={`M 0 ${GROUND_Y} Q 260 ${GROUND_Y - 75} 540 ${GROUND_Y - 15} T 1080 ${GROUND_Y - 40} L 1080 ${GROUND_Y} Z`}
          fill={PALETTES.desert.duneBack}
        />
        <path
          d={`M 0 ${GROUND_Y - 25} Q 340 ${GROUND_Y - 90} 680 ${GROUND_Y - 20} T 1080 ${GROUND_Y - 10} L 1080 ${GROUND_Y} L 0 ${GROUND_Y} Z`}
          fill={PALETTES.desert.duneFront}
          opacity={0.7}
        />
      </g>

      {/* Meadow Clouds & Birds */}
      {meadowExtrasOpacity > 0 && (
        <g opacity={meadowExtrasOpacity}>
          <g transform={`translate(${180 + frame * 0.25}, 320)`} fill="#FFFFFF" opacity={0.9}>
            <circle cx={0} cy={0} r={34} />
            <circle cx={34} cy={-10} r={42} />
            <circle cx={72} cy={2} r={30} />
            <rect x={-22} y={4} width={114} height={28} rx={14} />
          </g>
          <g transform={`translate(${760 - frame * 0.2}, 470)`} fill="#FFFFFF" opacity={0.85}>
            <circle cx={0} cy={0} r={28} />
            <circle cx={28} cy={-8} r={34} />
            <circle cx={58} cy={2} r={26} />
            <rect x={-18} y={4} width={94} height={22} rx={11} />
          </g>
          {/* Minimal V-birds */}
          <path
            d={`M ${220 + frame * 0.5} 620 Q 232 608 240 620 Q 248 608 260 620`}
            fill="none"
            stroke="#3B483E"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <path
            d={`M ${780 - frame * 0.4} 570 Q 792 558 800 570 Q 808 558 820 570`}
            fill="none"
            stroke="#3B483E"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Ground */}
      <rect
        x={0}
        y={GROUND_Y}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT - GROUND_Y}
        fill="url(#groundGrad)"
      />

      {/* Desert Road Dashed Markers */}
      {roadDashOpacity > 0 && (
        <g opacity={roadDashOpacity}>
          {[80, 260, 440, 620, 800, 980].map((dashX) => (
            <rect
              key={dashX}
              x={dashX}
              y={GROUND_Y + 26}
              width={74}
              height={7}
              rx={3.5}
              fill="#FFFFFF"
            />
          ))}
        </g>
      )}
    </g>
  );
};

/**
 * Vertical divine sunbeam/light shaft centered on a character x position.
 */
export const DivineLightShaft: React.FC<{
  centerX: number;
  frame: number;
  opacity?: number;
}> = ({ centerX, frame, opacity = 1 }) => {
  const pulse = 0.8 + 0.2 * Math.sin(frame * 0.08);
  return (
    <polygon
      points={`${centerX - 180},0 ${centerX + 180},0 ${centerX + 270},${GROUND_Y} ${centerX - 270},${GROUND_Y}`}
      fill="url(#divineRayGrad)"
      opacity={opacity * pulse}
    />
  );
};
