// src/components/ui/GetStartedLink/index.jsx
// "Get started" CTA for public pages (FAQ, blog, 88 days). Visitors go to
// sign up; someone already signed in goes straight back into the app instead
// of being asked to create an account again.

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

const GetStartedLink = ({ children, iconSize = 14, withIcon = true, className = '', style }) => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();

  return (
    <Link to={currentUser ? '/dashboard' : '/register'} className={className} style={style}>
      {currentUser ? t('common.openApp') : children}
      {withIcon && <ArrowRight size={iconSize} />}
    </Link>
  );
};

export default GetStartedLink;
