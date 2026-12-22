// src/components/ui/BrandVideoBackground/index.jsx
// Full-bleed decorative background for Landing and the auth pages: Orary's own
// 12 s looping video (made with HyperFrames, source in tools/auth-bg-video).
// - Portrait and landscape versions, picked by orientation at load.
// - No video with data saver on or on a slow (2G/3G) connection.
// - The first frame as a still underneath: shows while loading, and alone with
//   prefers-reduced-motion. A video paints nothing before its first frame, so no fade is needed.
// - The <video> is only mounted for real visitors, not the prerender browser
//   (UA 'OraryPrerender'), so the video stays out of the prerendered HTML and Google's video index.
// - dim: 'light' when content sits in a white card (auth); 'strong' when text sits
//   straight on the background (Landing): darker, most of all in the centre.

import React, { useEffect, useState } from 'react';

const OVERLAYS = {
  light: { background: 'rgba(0,0,0,0.25)' },
  strong: { background: 'radial-gradient(ellipse 60% 55% at 50% 45%, rgba(15,3,12,0.72) 0%, rgba(15,3,12,0.5) 100%)' },
};

// Data saver on, or a slow connection: the 1.4 MB video stays off, the still is enough
const saveData = () => {
  const c = navigator.connection;
  return Boolean(c && (c.saveData || /(^|-)2g$|^3g$/.test(c.effectiveType || '')));
};

const BrandVideoBackground = ({ dim = 'light' }) => {
  const [reduceMotion] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  const [showVideo, setShowVideo] = useState(false);
  useEffect(() => {
    if (!reduceMotion && !saveData() && navigator.userAgent !== 'OraryPrerender') setShowVideo(true);
  }, [reduceMotion]);

  return (
    <div className="absolute inset-0 z-0 bg-[#2b0a22]" aria-hidden="true">
      {/* <picture>, not a src picked in JS: the pre-rendered HTML then lets the
          browser fetch only the still for its orientation, instead of the
          landscape one from the HTML plus the portrait one after React. */}
      <picture>
        <source srcSet="/assets/images/auth-bg-port.jpg" media="(orientation: portrait)" />
        <img src="/assets/images/auth-bg-land.jpg" alt="" className="absolute object-cover w-full h-full" />
      </picture>
      {showVideo && (
        <video
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          className="absolute object-cover w-full h-full"
        >
          <source src="/assets/videos/auth-bg-port.mp4" type="video/mp4" media="(orientation: portrait)" />
          <source src="/assets/videos/auth-bg-land.mp4" type="video/mp4" />
        </video>
      )}
      <div className="absolute inset-0" style={OVERLAYS[dim] || OVERLAYS.light} />
    </div>
  );
};

export default BrandVideoBackground;
