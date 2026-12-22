// src/components/auth/AuthField.jsx
// One field of the sign-in / sign-up / password forms: a plain label, the
// input and an optional error line. Every auth screen uses it, so labels look
// the same everywhere (no icons, no asterisks: all of these fields are required).

import React from 'react';

/** Classes for a text input on the auth screens; red border when invalid. */
export const authInputClass = (invalid = false) =>
  `w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-offset-0 transition-colors ${
    invalid ? 'border-red-500' : 'border-gray-300'
  }`;

const AuthField = ({ id, label, error, children, className = '' }) => (
  <div className={className}>
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
      {label}
    </label>
    {children}
    {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
  </div>
);

export default AuthField;
