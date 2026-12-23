// src/components/ui/CookieConsent/index.jsx
// GDPR / Australian Privacy Act compliant cookie consent banner.
// Renders a small floating card on first visit.
// Stores decision in localStorage key "orary_cookie_consent" = "accepted" | "declined".
// Calls window.loadGA() on acceptance to initialise Google Analytics.

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const CONSENT_KEY = 'orary_cookie_consent';

const CookieConsent = () => {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(CONSENT_KEY);
    if (!stored) setVisible(true);
  }, []);

  const accept = () => {
    localStorage.setItem(CONSENT_KEY, 'accepted');
    setVisible(false);
    if (typeof window.loadGA === 'function') window.loadGA();
  };

  const decline = () => {
    localStorage.setItem(CONSENT_KEY, 'declined');
    setVisible(false);
  };

  if (!visible) return null;

  // A small floating card: on mobile it keeps a margin to the edges, on
  // desktop it sits in the bottom-left corner, away from the centred hero.
  return (
    <div
      role="dialog"
      aria-label={t('cookieConsent.label')}
      aria-live="polite"
      className="fixed inset-x-3 sm:inset-x-auto sm:left-4 sm:max-w-sm rounded-2xl p-3 sm:p-4"
      style={{
        zIndex: 9999,
        bottom: 'calc(12px + env(safe-area-inset-bottom))',
        background: '#1e293b',
        border: '1px solid #334155',
        boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
      }}
    >
      <p style={{ color: '#cbd5e1', fontSize: '0.75rem', lineHeight: 1.45, margin: 0 }}>
        {t('cookieConsent.text')}{' '}
        <a href="/privacy" style={{ color: '#f472b6', textDecoration: 'underline' }}>{t('cookieConsent.privacy')}</a>
      </p>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '10px' }}>
        <button
          type="button"
          onClick={decline}
          style={{
            background: 'transparent',
            border: '1px solid #475569',
            color: '#cbd5e1',
            padding: '6px 12px',
            borderRadius: '8px',
            fontSize: '0.75rem',
            cursor: 'pointer',
            fontWeight: 500,
          }}
        >
          {t('cookieConsent.decline')}
        </button>
        <button
          type="button"
          onClick={accept}
          style={{
            background: '#db2777', // pink-600: 4.6:1 contrast with white (WCAG AA)
            border: 'none',
            color: '#fff',
            padding: '6px 14px',
            borderRadius: '8px',
            fontSize: '0.75rem',
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          {t('cookieConsent.accept')}
        </button>
      </div>
    </div>
  );
};

export default CookieConsent;
