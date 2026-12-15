// src/components/ui/CollapsibleSection/index.jsx
// A titled group of cards that can be folded away. Used to keep secondary
// content one tap away instead of making the page long (dashboard, UX-3).
//
// - storageKey: remembers open/closed in localStorage between visits
// - summary: short hint shown in the header (what's inside)
// - The body stays mounted (CSS grid 0fr/1fr), so charts keep their state.
// - forceOpen: opens it whenever it turns true (e.g. a link to a section
//   inside, /settings#goals), without touching the stored preference.
// - alwaysOpen: can't be folded (no toggle, no chevron).
// - variant 'card': header and body in one card (Settings: each category is
//   one card, so a category never looks like one more item of its content).

import React, { useState, useId, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';

const readStored = (key, fallback) => {
  if (!key) return fallback;
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v === '1';
  } catch {
    return fallback;
  }
};

const CollapsibleSection = ({ title, summary, icon: Icon, storageKey, defaultOpen = false, forceOpen = false, children, className = '', variant = 'default', alwaysOpen = false }) => {
  const colors = useThemeColors();
  const [openState, setOpen] = useState(() => readStored(storageKey, defaultOpen));
  const open = alwaysOpen || openState;
  const bodyId = useId();

  useEffect(() => {
    if (forceOpen) setOpen(true);
  }, [forceOpen]);

  const toggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (storageKey) {
        try { localStorage.setItem(storageKey, next ? '1' : '0'); } catch { /* private mode */ }
      }
      return next;
    });
  };

  const isCard = variant === 'card';
  const cardClass = 'rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden';
  const headerClass = isCard
    ? `px-4 py-4 ${alwaysOpen ? '' : 'hover:brightness-[0.98]'} ${open ? 'border-b border-gray-200 dark:border-slate-700' : ''}`
    : `px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm ${alwaysOpen ? '' : 'hover:shadow-md'}`;

  const headerClassName = `w-full flex items-center gap-3 text-left ${headerClass}`;
  const headerStyle = isCard ? { backgroundColor: colors.transparent5 } : undefined;
  const heading = (
    <>
      {Icon && (
        <span
          className={`${isCard ? 'w-10 h-10 rounded-xl' : 'w-8 h-8 rounded-lg'} flex items-center justify-center flex-shrink-0`}
          style={{ backgroundColor: isCard ? colors.primary : `${colors.primary}15` }}
        >
          <Icon size={isCard ? 18 : 16} style={{ color: isCard ? '#fff' : colors.primary }} />
        </span>
      )}
      <span className="flex-1 min-w-0">
        <span className={`block font-semibold text-gray-800 dark:text-gray-100 ${isCard ? 'text-base' : 'text-sm'}`}>{title}</span>
        {summary && (
          <span className="block text-xs text-gray-500 dark:text-gray-400 truncate">{summary}</span>
        )}
      </span>
    </>
  );

  return (
    <section className={`${isCard ? cardClass : ''} ${className}`}>
      {alwaysOpen ? (
        <div className={headerClassName} style={headerStyle}>{heading}</div>
      ) : (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={bodyId}
          className={`${headerClassName} transition-all`}
          style={headerStyle}
        >
          {heading}
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex-shrink-0">
            <ChevronDown size={18} style={{ color: open ? colors.primary : '#94a3b8' }} />
          </motion.span>
        </button>
      )}

      <div
        id={bodyId}
        className="grid transition-all duration-300 ease-in-out"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="overflow-hidden">
          <div className={isCard ? '' : 'pt-4'}>{children}</div>
        </div>
      </div>
    </section>
  );
};

export default CollapsibleSection;
