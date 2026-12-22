// src/components/layout/AuthLayout/index.jsx
// Shared layout for all auth pages (Login, Register, ForgotPassword, ResetPassword)

import React from 'react';
import { Link } from 'react-router-dom';
import { Trans } from 'react-i18next';
import BrandVideoBackground from '../../ui/BrandVideoBackground';

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="fixed inset-0">
      <BrandVideoBackground />
      {/* Darker in the middle, so the moving cards never show through the
          title, the subtitle or the legal line; the edges stay lively */}
      <div
        className="fixed inset-0 z-10 pointer-events-none"
        aria-hidden="true"
        style={{ background: 'radial-gradient(ellipse 75% 65% at 50% 50%, rgba(24,6,22,0.82) 0%, rgba(24,6,22,0.55) 55%, rgba(24,6,22,0) 100%)' }}
      />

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
          <p className="text-white/80 text-xs">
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
