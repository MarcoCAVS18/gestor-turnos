// src/components/settings/SettingsDetail/index.jsx
// Orchestrates "drill-in" rows inside a settings group: tapping a row with a
// `detail` (see SettingsRow) swaps the group's list for that row's editor, with
// a back button, like the phone's own settings. The list stays mounted but
// hidden in the same grid cell, so the card keeps its height instead of
// stretching; each row keeps its own state and auto-save and draws its editor
// into the group's slot through a portal.

import { createContext, useContext, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SaveStatus from '../SaveStatus';

const SettingsDetailContext = createContext(null);

/** null outside a group: rows then can't drill in. */
export const useSettingsDetail = () => useContext(SettingsDetailContext);

export const SettingsDetailHost = ({ children }) => {
  const [active, setActive] = useState(null);
  const [slot, setSlot] = useState(null);

  return (
    <SettingsDetailContext.Provider value={{ active, slot, open: setActive, close: () => setActive(null) }}>
      <div className="grid">
        <div className="[grid-area:1/1] min-w-0" style={active ? { visibility: 'hidden' } : undefined} inert={Boolean(active)}>
          {children}
        </div>
        <div ref={setSlot} className={`[grid-area:1/1] min-w-0 ${active ? '' : 'hidden'}`} />
      </div>
    </SettingsDetailContext.Provider>
  );
};

/** The open editor of a row: back button + title, then its content. */
const SettingsDetailView = ({ title, status, onBack, children }) => {
  const { t } = useTranslation();

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onBack(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack]);

  return (
    <div className="animate-in fade-in slide-in-from-right-2 duration-200">
      <div className="flex items-center gap-2 px-2 py-2 border-b border-gray-100 dark:border-slate-700">
        <button
          type="button"
          onClick={onBack}
          autoFocus
          aria-label={t('common.back')}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700"
        >
          <ChevronLeft size={20} />
        </button>
        <p className="flex-1 min-w-0 truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</p>
        <SaveStatus status={status} className="pr-2" />
      </div>
      <div className="px-4 py-4">{children}</div>
    </div>
  );
};

/** Renders `children` in the group's slot while `id` is the open detail. */
export const SettingsDetailPortal = ({ id, title, status, children }) => {
  const ctx = useSettingsDetail();
  if (!ctx || ctx.active !== id || !ctx.slot) return null;
  return createPortal(
    <SettingsDetailView title={title} status={status} onBack={ctx.close}>{children}</SettingsDetailView>,
    ctx.slot
  );
};
