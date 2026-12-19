// src/components/layout/PublicTopBar/index.jsx
// Sticky dark bar for the public pages (legal texts, 88-day visa): logo on the
// left, whatever the page needs on the right. Full screen width up to xl.

import { Link } from 'react-router-dom';

export const PUBLIC_GRADIENT = 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)';

const PublicTopBar = ({ children }) => (
  <div className="sticky top-0 z-20 border-b border-white/10" style={{ background: PUBLIC_GRADIENT }}>
    <div className="flex items-center justify-between gap-3 px-5 xl:px-10 py-3.5 max-w-screen-xl mx-auto">
      <Link to="/" className="flex items-center gap-2.5 shrink-0">
        <img src="/assets/SVG/logo-white.svg" alt="Orary" className="w-7 h-7" />
        <span className="text-white font-bold text-base">Orary</span>
      </Link>
      <div className="flex items-center gap-2 sm:gap-3">{children}</div>
    </div>
  </div>
);

export default PublicTopBar;
