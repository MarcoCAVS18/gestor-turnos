// src/components/ui/FaqList/index.jsx
// Questions that open in place, for the public pages (home, 88 days, FAQ).
// items: [[question, answer], ...]. Native <details>: the answers stay in the
// HTML, so the pre-rendered pages carry them for Google.

import { ChevronDown } from 'lucide-react';

const FaqList = ({ items }) => (
  <div className="divide-y divide-slate-200 border-y border-slate-200">
    {Array.isArray(items) && items.map(([q, a]) => (
      <details key={q} className="group py-3.5">
        <summary className="flex cursor-pointer list-none items-center gap-3 font-medium text-slate-800 [&::-webkit-details-marker]:hidden">
          <span className="flex-1">{q}</span>
          <ChevronDown size={16} className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
        </summary>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{a}</p>
      </details>
    ))}
  </div>
);

export default FaqList;
