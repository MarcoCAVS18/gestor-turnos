// src/components/ui/LangSwitcher/index.jsx
// EN / ES / FR pills for the dark top bar of the public pages that keep one
// URL for every language (88 days, FAQ): it only switches the app language.

import { useTranslation } from 'react-i18next';

const LANGS = ['en', 'es', 'fr'];

const LangSwitcher = () => {
  const { i18n } = useTranslation();
  const current = (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2);

  return (
    <div className="flex items-center gap-1 rounded-lg bg-white/10 p-1">
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => i18n.changeLanguage(code)}
          aria-pressed={current === code}
          className={`px-2.5 py-1 rounded-md text-xs font-semibold uppercase transition-colors ${
            current === code ? 'bg-white text-slate-800' : 'text-white/70 hover:text-white'
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  );
};

export default LangSwitcher;
