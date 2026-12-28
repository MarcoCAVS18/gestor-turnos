// src/components/blog/evidence/Paper.jsx
// A sheet of paper on a desk: the look shared by the sample documents of the
// visa evidence article. Square corners on purpose, it's paper, not a card.

/** Grey surface the sheets lie on. */
export const Desk = ({ children, className = '' }) => (
  <div className={`my-6 rounded-2xl bg-slate-200/70 p-3 sm:p-6 ${className}`}>{children}</div>
);

/** @param {string} [label] - what the document is, for screen readers */
const Paper = ({ label, children, className = '' }) => (
  <div
    role="group"
    aria-label={label}
    className={`bg-white p-4 text-[13px] leading-relaxed text-slate-700 shadow-[0_1px_0_#cbd5e1,0_10px_20px_-14px_rgba(15,23,42,0.45)] sm:p-5 ${className}`}
  >
    {children}
  </div>
);

export default Paper;
