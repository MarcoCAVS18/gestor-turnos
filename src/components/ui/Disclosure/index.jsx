// src/components/ui/Disclosure/index.jsx
// Inline "More options" toggle: optional fields stay out of the way until
// asked for (progressive disclosure). Starts open when it already has content,
// and opens itself when `defaultOpen` turns true later (e.g. a field inside has an error).

import React, { useState, useId, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

const Disclosure = ({ label, hint, defaultOpen = false, children, className = '' }) => {
  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => { if (defaultOpen) setOpen(true); }, [defaultOpen]);
  const id = useId();

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={id}
        data-bare
        className="w-full flex items-center gap-2 py-2 text-sm font-medium text-gray-600 dark:text-gray-300"
      >
        <span className="flex-shrink-0 whitespace-nowrap text-left">{label}</span>
        {hint && !open && <span className="min-w-0 text-xs font-normal text-gray-400 truncate text-left">{hint}</span>}
        <ChevronDown size={16} className={`ml-auto transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <div id={id} className="grid transition-all duration-200" style={{ gridTemplateRows: open ? '1fr' : '0fr' }} inert={open ? undefined : ''}>
        <div className="overflow-hidden">
          <div className="pt-2 space-y-4">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default Disclosure;
