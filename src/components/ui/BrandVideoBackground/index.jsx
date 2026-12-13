// src/components/ui/BrandVideoBackground/index.jsx
// Full-bleed decorative background for Landing and the auth pages: Orary's own
// 12 s looping video (made with HyperFrames, source in tools/auth-bg-video).
// - Portrait and landscape versions, picked by orientation at load.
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

const BrandVideoBackground = ({ dim = 'light' }) => {
  const [{ isPortrait, reduceMotion }] = useState(() => ({
    isPortrait: window.matchMedia?.('(orientation: portrait)').matches ?? false,
    reduceMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  }));
  const [showVideo, setShowVideo] = useState(false);
  useEffect(() => {
    if (!reduceMotion && navigator.userAgent !== 'OraryPrerender') setShowVideo(true);
  }, [reduceMotion]);

  return (
    <div className="absolute inset-0 z-0 bg-[#2b0a22]" aria-hidden="true">
      <img
        src={isPortrait ? '/assets/images/auth-bg-port.jpg' : '/assets/images/auth-bg-land.jpg'}
        alt=""
        className="absolute object-cover w-full h-full"
      />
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
