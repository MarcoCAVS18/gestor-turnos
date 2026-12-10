// src/components/layout/Navigation/NavDisabledHint.jsx
// Wraps a sidebar item that can't be used yet (Shifts without a job,
// Calculations without a payslip) and explains why on hover.
//
// The tooltip is portaled to <body> with fixed coordinates: inside the
// scrollable sidebar <nav> it would be clipped, and even hidden it would
// widen the nav so the sidebar scrolls sideways. Screen readers get the hint
// through an sr-only span; point the item's aria-describedby at `id`.

import { useState, useRef } from 'react';
import { createPortal } from 'react-dom';

const NavDisabledHint = ({ disabled, hint, id, children }) => {
  const ref = useRef(null);
  const [pos, setPos] = useState(null);

  // Handlers on the wrapper: a disabled <button> may not fire mouse events
  const show = () => {
    if (!disabled || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    setPos({ top: r.top + r.height / 2, left: r.right + 8 });
  };
  const hide = () => setPos(null);

  return (
    <div ref={ref} onMouseEnter={show} onMouseLeave={hide}>
      {children}
      {disabled && <span id={id} className="sr-only">{hint}</span>}
      {disabled && pos && createPortal(
        <div
          role="tooltip"
          aria-hidden="true"
          className="fixed z-[1000] -translate-y-1/2 pointer-events-none"
          style={{ top: pos.top, left: pos.left }}
        >
          <div className="relative bg-gray-800 text-white text-sm px-3 py-2 rounded-lg shadow-lg whitespace-nowrap">
            {hint}
            <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1 w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-gray-800" />
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default NavDisabledHint;
