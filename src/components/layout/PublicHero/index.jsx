// src/components/layout/PublicHero/index.jsx
// Dark hero of the public text pages (legal, FAQ): badge pill, title and
// whatever goes under it. `className` sets the padding (the legal pages leave
// room at the bottom for the content card that overlaps it).

import { motion } from 'framer-motion';
import { PUBLIC_GRADIENT } from '../PublicTopBar';

const GLOW = 'radial-gradient(ellipse at 28% 40%, rgba(236,72,153,0.18) 0%, transparent 60%), radial-gradient(ellipse at 78% 30%, rgba(99,102,241,0.18) 0%, transparent 60%)';

const PublicHero = ({ badge, badgeStyle, title, children, className = 'pt-12 pb-14' }) => (
  <div style={{ background: PUBLIC_GRADIENT }} className={`relative overflow-hidden px-5 xl:px-10 ${className}`}>
    <div className="absolute inset-0 pointer-events-none" style={{ background: GLOW }} />
    <div className="relative max-w-screen-xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <span
          className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-4 tracking-wide uppercase bg-pink-500/20 text-pink-200"
          style={badgeStyle}
        >
          {badge}
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{title}</h1>
        {children}
      </motion.div>
    </div>
  </div>
);

export default PublicHero;
