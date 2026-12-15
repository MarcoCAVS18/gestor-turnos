// src/components/ui/CollapsibleSection/index.jsx
// A titled group of cards that can be folded away. Used to keep secondary
// content one tap away instead of making the page long (dashboard, UX-3).
//
// - storageKey: remembers open/closed in localStorage between visits
// - summary: short hint shown in the header (what's inside)
// - The body stays mounted (CSS grid 0fr/1fr), so charts keep their state.
// - forceOpen: opens it whenever it turns true (e.g. a link to a section
//   inside, /settings#goals), without touching the stored preference.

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

const CollapsibleSection = ({ title, summary, icon: Icon, storageKey, defaultOpen = false, forceOpen = false, children, className = '' }) => {
  const colors = useThemeColors();
  const [open, setOpen] = useState(() => readStored(storageKey, defaultOpen));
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

  return (
    <section className={className}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={bodyId}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow text-left"
      >
        {Icon && (
          <span
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${colors.primary}15` }}
          >
            <Icon size={16} style={{ color: colors.primary }} />
          </span>
        )}
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-semibold text-gray-800 dark:text-gray-100">{title}</span>
          {summary && (
            <span className="block text-xs text-gray-500 dark:text-gray-400 truncate">{summary}</span>
          )}
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex-shrink-0">
          <ChevronDown size={18} style={{ color: open ? colors.primary : '#94a3b8' }} />
        </motion.span>
      </button>

      <div
        id={bodyId}
        className="grid transition-all duration-300 ease-in-out"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="overflow-hidden">
          <div className="pt-4">{children}</div>
        </div>
      </div>
    </section>
  );
};

export default CollapsibleSection;
