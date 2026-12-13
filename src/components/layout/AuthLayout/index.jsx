// src/components/layout/AuthLayout/index.jsx
// Shared layout for all auth pages (Login, Register, ForgotPassword, ResetPassword)

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trans } from 'react-i18next';

const AuthLayout = ({ children, title, subtitle }) => {
  const [{ isPortrait, reduceMotion }] = useState(() => ({
    isPortrait: window.matchMedia?.('(orientation: portrait)').matches ?? false,
    reduceMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  }));

  return (
    <div className="fixed inset-0">
      {/* Background: Orary's own looping video (portrait/landscape) over its first frame as a still;
          only the still with reduced motion. A video shows nothing until its first frame, so no fade is needed. */}
      <div className="absolute inset-0 z-0 bg-[#2b0a22]">
        <img
          src={isPortrait ? '/assets/images/auth-bg-port.jpg' : '/assets/images/auth-bg-land.jpg'}
          alt=""
          className="absolute object-cover w-full h-full"
        />
        {!reduceMotion && (
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute object-cover w-full h-full"
          >
            <source src="/assets/videos/auth-bg-port.mp4" type="video/mp4" media="(orientation: portrait)" />
            <source src="/assets/videos/auth-bg-land.mp4" type="video/mp4" />
          </video>
        )}
        <div className="absolute inset-0 bg-black/25" />
      </div>

      {/* Content */}
      <div className="fixed inset-0 z-20 flex flex-col items-center justify-center p-4 md:py-10 overflow-y-auto"
        style={{ paddingTop: 'calc(1.5rem + env(safe-area-inset-top))', paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
      >
        {/* Branding container */}
        <div className="flex flex-col items-center mb-4 md:mb-6 flex-shrink-0">
          <div className="bg-white rounded-full p-3 md:p-4 shadow-md mb-2 md:mb-3">
            <img
              src="/assets/SVG/logo.svg"
              alt="Orary"
              className="h-10 w-10 md:h-14 md:w-14"
            />
          </div>
          <h1 className="text-2xl md:text-4xl font-bold text-white mb-0.5">
            {title || 'Orary'}
          </h1>
          {subtitle && (
            <p className="text-sm md:text-base text-white/80">{subtitle}</p>
          )}
        </div>

        {/* Form container */}
        <div className="bg-white rounded-xl p-5 md:p-6 w-full max-w-md shadow-2xl flex-shrink-0">
          {children}
        </div>

        {/* Legal footer */}
        <div className="mt-4 flex-shrink-0 text-center">
          <p className="text-white/60 text-xs">
            <Trans
              i18nKey="auth.legal"
              components={{
                privacy: <Link to="/privacy" state={{ from: 'Login' }} className="text-white/90 underline hover:text-white" />,
                terms: <Link to="/terms" state={{ from: 'Login' }} className="text-white/90 underline hover:text-white" />,
              }}
            />
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
