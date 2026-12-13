// src/components/auth/GoogleAuthButton.jsx
// "Continue with Google", shared by Login and Register (first option on both, UX-8).

import React from 'react';
import Button from '../ui/Button';
import GoogleIcon from '../icons/GoogleIcon';

const GoogleAuthButton = ({ onClick, loading, children, className = '' }) => (
  <Button
    type="button"
    onClick={onClick}
    loading={loading}
    variant="secondary"
    className={`w-full ${className}`}
    icon={GoogleIcon}
    iconPosition="left"
    bgColor="#121212"
    textColor="white"
  >
    {children}
  </Button>
);

export default GoogleAuthButton;
