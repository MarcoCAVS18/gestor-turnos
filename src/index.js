// src/index.js

import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import './index.css';
import { i18nReady } from './i18n';
import App, { preloadPage } from './App';
import { AuthProvider } from './contexts/AuthContext';
import { registerServiceWorker } from './serviceWorkerRegistration';

const render = () => {
  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(
    <React.StrictMode>
      <HelmetProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </HelmetProvider>
    </React.StrictMode>
  );
};

// On a public page, load its code first: the pre-rendered HTML stays on
// screen and React replaces it with the same page, instead of a splash that
// flashes for a moment. App pages start loading here and render right away
// (the splash covers them). The language chunk is awaited too. Never wait
// more than 3 s.
const giveUp = new Promise((resolve) => { setTimeout(resolve, 3000); });
const firstPaint = Promise.all([i18nReady.catch(() => {}), preloadPage(window.location.pathname).catch(() => {})]);
Promise.race([firstPaint, giveUp]).then(render);

// Lets the website open without a connection (production web only)
registerServiceWorker();
