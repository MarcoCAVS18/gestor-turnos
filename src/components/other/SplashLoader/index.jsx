// src/components/other/SplashLoader/index.jsx
// Fullscreen splash used during auth loading. Does NOT depend on any context — safe to render before providers mount.

import React from 'react';
import { LoaderAnimation } from '../Loader';
import { startsDark } from '../../../utils/sessionHint';

const SplashLoader = () => {
  return (
    <div data-splash role="status" aria-busy="true" style={{
      position: 'fixed',
      inset: 0,
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: startsDark() ? '#020617' : '#f3f4f6', // app background, slate-950 in dark
    }}>
      <LoaderAnimation color="#EC4899" size={40} />
    </div>
  );
};

export default SplashLoader;
