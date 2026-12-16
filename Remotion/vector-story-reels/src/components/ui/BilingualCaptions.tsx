import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { CANVAS_WIDTH, GROUND_Y } from '../../constants/layout';

export interface BilingualCaptionsProps {
  /** Arabic narration text. Wrap highlighted words with *asterisks*, e.g. "رجّال يمشي في *طريق*،" */
  arabic: string;
  english: string;
}

/**
 * Renders the dual-line Arabic (RTL, bold with gold keyword highlights) +
 * English subtitle block anchored cleanly over a protective dark scrim.
 */
export const BilingualCaptions: React.FC<BilingualCaptionsProps> = ({
  arabic,
  english,
}) => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 7], [0, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const translateY = interpolate(frame, [0, 7], [10, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Parse *keyword* segments for gold highlight
  const segments = arabic.split(/(\*[^*]+\*)/g).filter(Boolean);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: GROUND_Y - 10,
        height: 240,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      {/* Soft dark radial scrim for high contrast on bright sand or grass */}
      <div
        style={{
          position: 'absolute',
          width: CANVAS_WIDTH * 0.9,
          height: 180,
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0) 72%)',
        }}
      />

      <div
        style={{
          position: 'relative',
          opacity,
          transform: `translateY(${translateY}px)`,
          textAlign: 'center',
          padding: '0 64px',
        }}
      >
        {/* Arabic RTL Line */}
        <div
          dir="rtl"
          style={{
            fontFamily: "'Cairo', 'Tajawal', 'IBM Plex Sans Arabic', sans-serif",
            fontSize: 52,
            fontWeight: 800,
            lineHeight: 1.35,
            color: '#FFFFFF',
            textShadow: '0 3px 12px rgba(0,0,0,0.75)',
          }}
        >
          {segments.map((seg, i) => {
            const isHighlighted = seg.startsWith('*') && seg.endsWith('*');
            const text = isHighlighted ? seg.slice(1, -1) : seg;
            return (
              <span
                key={i}
                style={{ color: isHighlighted ? '#F5C542' : '#FFFFFF' }}
              >
                {text}
              </span>
            );
          })}
        </div>

        {/* English LTR Line */}
        <div
          dir="ltr"
          style={{
            marginTop: 10,
            fontFamily: "'Inter', 'Plus Jakarta Sans', sans-serif",
            fontSize: 25,
            fontWeight: 500,
            color: 'rgba(255, 255, 255, 0.9)',
            textShadow: '0 2px 8px rgba(0,0,0,0.75)',
          }}
        >
          {english}
        </div>
      </div>
    </div>
  );
};
