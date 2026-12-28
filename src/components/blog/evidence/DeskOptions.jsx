// src/components/blog/evidence/DeskOptions.jsx
// Row of choices above the sample papers: one picked at a time.

/**
 * @param {string} label - what the reader is choosing, for screen readers
 * @param {Array<[string, string]>} options - [id, text]
 */
const DeskOptions = ({ label, options, value, onChange }) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
    {options.map(([id, text]) => (
      <button
        key={id}
        type="button"
        aria-pressed={value === id}
        onClick={() => onChange(id)}
        className={`min-h-[40px] rounded-lg px-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 ${
          value === id ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'
        }`}
      >
        {text}
      </button>
    ))}
  </div>
);

export default DeskOptions;
