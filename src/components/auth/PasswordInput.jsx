// src/components/auth/PasswordInput.jsx
// Password field with a show/hide toggle. With the toggle there's no need for
// a "confirm password" field (UX-8).

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff } from 'lucide-react';

const PasswordInput = ({ id, invalid = false, className = '', ...inputProps }) => {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        className={`w-full pl-3 pr-10 py-2 border rounded-lg focus:ring-2 focus:ring-offset-0 transition-colors ${
          invalid ? 'border-red-500' : 'border-gray-300'
        } ${className}`}
        {...inputProps}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? t('auth.hidePassword') : t('auth.showPassword')}
        aria-pressed={visible}
        className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
      >
        {visible ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  );
};

export default PasswordInput;
