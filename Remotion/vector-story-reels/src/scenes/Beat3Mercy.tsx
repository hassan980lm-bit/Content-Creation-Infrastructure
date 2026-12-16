import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { HumanRig } from '../components/rigs/HumanRig';
import { DogRig } from '../components/rigs/DogRig';
import { OutdoorEnvironment, DivineLightShaft } from '../components/scenes/EnvironmentLayer';
import { WIDTH, HEIGHT, GROUND_Y } from '../constants/layout';
import type { SceneBeat } from './scenes';

export const Beat3Mercy: React.FC<{ beat: SceneBeat }> = ({ beat }) => {
  const frame = useCurrentFrame();

  // Moral transformation: desert -> meadow over 30 frames, characters do not move.
  const meadowProgress = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: 'clamp' });
  const pushIn = interpolate(frame, [0, beat.durationInFrames], [1, 1.05], {
    extrapolateRight: 'clamp',
  });
  const manX = 520;
  const dogX = 800;

  return (
    <AbsoluteFill>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <g
          transform={`translate(${WIDTH / 2} ${GROUND_Y}) scale(${pushIn}) translate(${-WIDTH / 2} ${-GROUND_Y})`}
        >
          <OutdoorEnvironment frame={frame} meadowProgress={meadowProgress} showHeatRays={false} />
          <DivineLightShaft centerX={manX + 30} frame={frame} opacity={0.9} />
          <DogRig x={dogX} y={GROUND_Y} facing={-1} scale={1.8} state="standing" frame={frame} showRibs={false} panting={false} />
          <HumanRig
            x={manX}
            y={GROUND_Y}
            facing={1}
            scale={2.1}
            headwear="white-cap"
            beard="black"
            robeColor="#4B627D"
            robeShadeColor="#3C5068"
            pose={{ armDeg: -112, leanDeg: -3, headTiltDeg: -10 }}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
