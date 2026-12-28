// src/components/modals/liveMode/shared/LiveModalTextButton.jsx
// The quietest action of a Live Mode dialog: underlined text, full width so
// it stays easy to tap.

import React from 'react';

const LiveModalTextButton = ({ children, ...props }) => (
  <button
    type="button"
    className="min-h-[2.75rem] w-full text-sm font-medium text-white underline decoration-white/60 underline-offset-4 hover:decoration-white disabled:opacity-50"
    {...props}
  >
    {children}
  </button>
);

export default LiveModalTextButton;
