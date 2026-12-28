// src/components/admin/LanguageTabs/index.jsx
// Picks the language being written in the /admin composers. ↺ marks one left
// empty: its users get the English text.

const LANGS = ['en', 'es', 'fr'];

const LanguageTabs = ({ value, onChange, isEmpty }) => (
  <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
    {LANGS.map((code) => (
      <button
        key={code}
        type="button"
        aria-pressed={value === code}
        onClick={() => onChange(code)}
        className={`px-3 py-1 rounded-md text-xs font-semibold uppercase transition-colors ${
          value === code
            ? 'bg-white dark:bg-slate-700 text-pink-600 dark:text-pink-400 shadow-sm'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        {code}
        {code !== 'en' && isEmpty(code) ? <span className="ml-1 opacity-50">↺</span> : null}
      </button>
    ))}
  </div>
);

export default LanguageTabs;
