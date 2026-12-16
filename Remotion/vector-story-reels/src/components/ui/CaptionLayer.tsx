import React from 'react';
import { BilingualCaptions } from './BilingualCaptions';

/**
 * Thin positioning wrapper around the skill's BilingualCaptions.
 *
 * The reference template anchors its block at top: GROUND_Y - 10 with height 240.
 * Measured from the rendered CSS, that puts the English line's bottom edge at
 * y = 1620, which is 20px under the y = 1600 platform-UI line the skill reserves.
 * Lifting the whole block by 44px keeps the Arabic lines in the 1460..1560 band
 * the skill asks for and clears the platform UI. The template file itself is
 * untouched so it stays byte-identical to the skill.
 */
export const CaptionLayer: React.FC<{ arabic: string; english: string }> = ({ arabic, english }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'translateY(-44px)' }}>
    <BilingualCaptions arabic={arabic} english={english} />
  </div>
);
