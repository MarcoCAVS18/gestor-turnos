// src/components/layout/AuthLayout/index.jsx
// Shared layout for all auth pages (Login, Register, ForgotPassword, ResetPassword)

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trans } from 'react-i18next';

const AuthLayout = ({ children, title, subtitle }) => {
  const [videoReady, setVideoReady] = useState(false);

  return (
    <div className="fixed inset-0">
      {/* Background video — dark fallback while loading, fade in when ready */}
      <div className="absolute inset-0 z-0 bg-slate-900">
        <div className="absolute inset-0 bg-black opacity-50 z-10" />
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="/assets/images/logo2.png"
          onCanPlay={() => setVideoReady(true)}
          className={`absolute object-cover w-full h-full transition-opacity duration-700 ${videoReady ? 'opacity-100' : 'opacity-0'}`}
        >
          <source src="/assets/videos/sample_0.mp4" type="video/mp4" />
        </video>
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
