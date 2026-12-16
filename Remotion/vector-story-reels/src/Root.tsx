import React from 'react';
import { Composition, continueRender, delayRender, staticFile } from 'remotion';
import { ThirstStory } from './Video';
import { WIDTH, HEIGHT, FPS } from './constants/layout';

// Cairo (Arabic) and Inter (Latin) ship as local variable TTFs in /public so the
// render never depends on a font CDN. Chromium will not paint a glyph it has not
// loaded, so each mount holds the render until both families are ready.
const FONT_CSS = `
@font-face {
  font-family: 'Cairo';
  src: url('${staticFile('fonts/Cairo.ttf')}') format('truetype');
  font-weight: 200 900;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: 'Inter';
  src: url('${staticFile('fonts/Inter.ttf')}') format('truetype');
  font-weight: 100 900;
  font-style: normal;
  font-display: block;
}
`;

/**
 * Per-mount font gate.
 *
 * A module-scope delayRender() leaks: the handle is created once per page load and
 * is never cleared again when Remotion reuses or reloads the page mid-render, which
 * killed a render at frame 80 of 180 with "delayRender was called but not cleared
 * after 28000ms". Scoping the handle to a mounted component gives every page load
 * its own handle, and the 4s cap keeps a font problem from stalling a whole render.
 */
const FontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = React.useState(() => delayRender('Loading Cairo and Inter'));

  React.useEffect(() => {
    let settled = false;
    const release = () => {
      if (settled) return;
      settled = true;
      continueRender(handle);
    };
    const tag = document.createElement('style');
    tag.textContent = FONT_CSS;
    document.head.appendChild(tag);

    const ready = Promise.all([
      document.fonts.load('800 52px Cairo'),
      document.fonts.load('700 52px Cairo'),
      document.fonts.load('500 25px Inter'),
    ]).then(() => document.fonts.ready);

    Promise.race([ready, new Promise((resolve) => setTimeout(resolve, 4000))])
      .then(release)
      .catch(release);

    return () => {
      settled = true;
      continueRender(handle);
    };
  }, [handle]);

  return <>{children}</>;
};

export const WrappedThirstStory: React.FC = () => (
  <FontGate>
    <ThirstStory />
  </FontGate>
);

export const RemotionRoot: React.FC = () => (
  <Composition
    id="ThirstStory"
    component={WrappedThirstStory}
    durationInFrames={180}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
    defaultProps={{}}
  />
);
