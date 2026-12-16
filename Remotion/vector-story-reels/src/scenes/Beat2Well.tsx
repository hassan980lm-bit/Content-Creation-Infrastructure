import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { HumanRig } from '../components/rigs/HumanRig';
import { OutdoorEnvironment, WellOpening, WellFront, Splash } from '../components/scenes/EnvironmentLayer';
import { WIDTH, HEIGHT, WELL_RIM_Y } from '../constants/layout';
import type { SceneBeat } from './scenes';

export const Beat2Well: React.FC<{ beat: SceneBeat }> = ({ beat }) => {
  const frame = useCurrentFrame();
  const centerX = 540;

  // Character rises from below the rim. The clip below hides everything under
  // WELL_RIM_Y, so the body appears to come out of the shaft behind the bricks.
  const manY = interpolate(frame, [0, 46], [WELL_RIM_Y + 520, WELL_RIM_Y + 25], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateRight: 'clamp',
  });
  const armDeg = interpolate(frame, [34, 62], [-16, -112], {
    easing: Easing.inOut(Easing.sin),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <defs>
          <clipPath id="wellEmergenceClip">
            <rect x={0} y={0} width={WIDTH} height={WELL_RIM_Y} />
          </clipPath>
        </defs>

        <OutdoorEnvironment frame={frame} meadowProgress={0} showHeatRays={false} />
        <WellOpening centerX={centerX} />

        <g clipPath="url(#wellEmergenceClip)">
          <HumanRig
            x={540}
            y={manY}
            facing={1}
            scale={1.9}
            headwear="white-cap"
            beard="black"
            robeColor="#4B627D"
            robeShadeColor="#3C5068"
            pose={{ armDeg, leanDeg: -4, headTiltDeg: -8 }}
          />
        </g>

        <WellFront centerX={centerX} frame={frame} />
        <Splash centerX={centerX + 220} originY={WELL_RIM_Y - 70} startFrame={52} frame={frame} />
      </svg>
    </AbsoluteFill>
  );
};
