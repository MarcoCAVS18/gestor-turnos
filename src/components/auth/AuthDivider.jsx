// src/components/auth/AuthDivider.jsx
// Horizontal rule with a label in the middle ("or continue with email").

import React from 'react';

const AuthDivider = ({ label, className = 'my-4' }) => (
  <div className={`relative ${className}`}>
    <div className="absolute inset-0 flex items-center" aria-hidden="true">
      <div className="w-full border-t border-gray-300" />
    </div>
    <div className="relative flex justify-center">
      <span className="bg-white px-3 text-gray-500 text-sm">{label}</span>
    </div>
  </div>
);

export default AuthDivider;
