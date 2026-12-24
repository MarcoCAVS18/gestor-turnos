// src/components/ui/ActionsMenu/index.jsx
// The "⋮" menu of cards (works, …). The open menu and its click-catcher are
// drawn in a portal on <body>, placed from the button:
//   - a card with overflow-hidden or a fixed height can't clip it
//   - a card that scales on hover can't trap the click-catcher: as a child of
//     a transformed card, `position: fixed` covered only the card, so the
//     hover went on and off in a loop when the pointer left it
// Opens upwards when there's no room below. Escape or scrolling close it; a
// resize (a phone's address bar showing up) places it again.

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreVertical } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../../../hooks/useThemeColors';

const GAP = 4;
const MARGIN = 8;

const ActionsMenu = ({ actions = [] }) => {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [place, setPlace] = useState(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const close = useCallback(() => setIsOpen(false), []);

  // Below the button, right-aligned with it; above it when it doesn't fit
  const placeMenu = useCallback(() => {
    const button = buttonRef.current?.getBoundingClientRect();
    const menu = menuRef.current?.getBoundingClientRect();
    if (!button || !menu) return;
    const below = button.bottom + GAP + menu.height <= window.innerHeight - MARGIN;
    const top = below ? button.bottom + GAP : Math.max(MARGIN, button.top - GAP - menu.height);
    const left = Math.min(
      Math.max(MARGIN, button.right - menu.width),
      window.innerWidth - menu.width - MARGIN
    );
    setPlace({ top, left });
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) { setPlace(null); return; }
    placeMenu();
  }, [isOpen, placeMenu]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        close();
        buttonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', placeMenu);
    window.addEventListener('scroll', close, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', placeMenu);
      window.removeEventListener('scroll', close, true);
    };
  }, [isOpen, close, placeMenu]);

  if (actions.length === 0) return null;

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((open) => !open);
        }}
        aria-label={t('common.actions')}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="p-2 rounded-lg transition-colors flex-shrink-0"
        style={{
          backgroundColor: isOpen ? colors.transparent10 : 'transparent',
          color: isOpen ? colors.primary : '#6B7280'
        }}
      >
        <MoreVertical size={16} />
      </button>

      {isOpen && createPortal(
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={(e) => { e.stopPropagation(); close(); }}
          />
          <div
            ref={menuRef}
            role="menu"
            className="fixed z-50 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700 py-1 min-w-[140px]"
            // Measured first while invisible, then placed
            style={place ? { top: place.top, left: place.left } : { top: 0, left: 0, visibility: 'hidden' }}
          >
            {actions.map((action, index) => (
              <button
                key={index}
                type="button"
                role="menuitem"
                onClick={(e) => {
                  e.stopPropagation();
                  close();
                  if (!action.disabled) {
                    action.onClick();
                  }
                }}
                disabled={action.disabled}
                className={`w-full px-3 py-2 text-left text-sm flex items-center transition-colors ${
                  action.disabled
                    ? 'opacity-50 cursor-not-allowed'
                    : action.variant === 'danger'
                      ? 'hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400'
                      : 'text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700'
                }`}
              >
                {action.icon && <action.icon size={14} className="mr-2" />}
                {action.label}
              </button>
            ))}
          </div>
        </>,
        document.body
      )}
    </div>
  );
};

export default ActionsMenu;
