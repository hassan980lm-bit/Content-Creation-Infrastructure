import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { SCENES } from './scenes/scenes';
import { Beat1Walk } from './scenes/Beat1Walk';
import { Beat2Well } from './scenes/Beat2Well';
import { Beat3Mercy } from './scenes/Beat3Mercy';
import { CaptionLayer } from './components/ui/CaptionLayer';

/** Cross-dissolve wrapper: 12-frame fade in, 10-frame fade out (skill rule 5). */
const BeatFade: React.FC<{ durationInFrames: number; fadeOut: boolean; children: React.ReactNode }> = ({
  durationInFrames,
  fadeOut,
  children,
}) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const fadeOutValue = fadeOut
    ? interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;
  return <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOutValue) }}>{children}</AbsoluteFill>;
};

export const ThirstStory: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#FBF2D5' }}>
      {SCENES.map((beat, i) => (
        <Sequence key={beat.id} from={beat.startFrame} durationInFrames={beat.durationInFrames}>
          <BeatFade durationInFrames={beat.durationInFrames} fadeOut={i < SCENES.length - 1}>
            {beat.id === 'beat-1-desert-walk' && <Beat1Walk beat={beat} />}
            {beat.id === 'beat-2-well' && <Beat2Well beat={beat} />}
            {beat.id === 'beat-3-mercy' && <Beat3Mercy beat={beat} />}
          </BeatFade>
        </Sequence>
      ))}

      {/*
        Captions run on their own non-overlapping windows so a scene cross-dissolve
        never dissolves one line of dialogue into the next. Each window starts on its
        beat and ends where the following beat starts, so the template's 7-frame
        entrance animation still fires once per line.
      */}
      {SCENES.map((beat, i) => {
        const next = SCENES[i + 1];
        const window = next ? next.startFrame - beat.startFrame : durationInFrames - beat.startFrame;
        return (
          <Sequence key={`cap-${beat.id}`} from={beat.startFrame} durationInFrames={window}>
            <CaptionLayer arabic={beat.arCaption} english={beat.enCaption} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
