import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { HumanRig } from '../components/rigs/HumanRig';
import { DogRig } from '../components/rigs/DogRig';
import { OutdoorEnvironment } from '../components/scenes/EnvironmentLayer';
import { WIDTH, HEIGHT, GROUND_Y } from '../constants/layout';
import type { SceneBeat } from './scenes';

export const Beat1Walk: React.FC<{ beat: SceneBeat }> = ({ beat }) => {
  const frame = useCurrentFrame();
  const walkPhase = (frame / 18) * Math.PI * 2;
  const manX = interpolate(frame, [0, beat.durationInFrames], [300, 500], {
    extrapolateRight: 'clamp',
  });
  const dogX = manX + 255;

  return (
    <AbsoluteFill>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <OutdoorEnvironment frame={frame} meadowProgress={0} showHeatRays />
        <DogRig x={dogX} y={GROUND_Y} facing={-1} scale={1.7} state="lying" frame={frame} showRibs panting />
        <HumanRig
          x={manX}
          y={GROUND_Y}
          facing={1}
          scale={2.1}
          headwear="white-cap"
          beard="black"
          robeColor="#4B627D"
          robeShadeColor="#3C5068"
          pose={{ leanDeg: 12, walkPhase, headTiltDeg: 7, armDeg: -40 }}
        />
      </svg>
    </AbsoluteFill>
  );
};
