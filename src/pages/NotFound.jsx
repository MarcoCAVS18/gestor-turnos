// src/pages/NotFound.jsx
// Unknown routes. Hosting serves index.html for every path (status 200), so
// the page tells search engines not to index it instead of a real 404.

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Home, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../hooks/useThemeColors';
import Button from '../components/ui/Button';

const NotFound = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const colors = useThemeColors();

  const handleGoHome = () => {
    navigate('/dashboard');
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex items-center justify-center px-4 py-8 sm:py-12">
      <Helmet>
        <title>{`${t('notFound.title')} | Orary`}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl w-full text-center"
      >
        {/* SVG Illustration */}
        <div className="mb-6 sm:mb-8 flex justify-center">
          <img
            src="/assets/SVG/404.svg"
            alt=""
            className="w-full max-w-[220px] sm:max-w-md h-auto"
          />
        </div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-3xl md:text-5xl font-bold mb-3 sm:mb-4 text-gray-900 dark:text-white"
        >
          {t('notFound.title')}
        </motion.h1>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-base sm:text-lg text-gray-600 dark:text-gray-400 mb-6 sm:mb-8 max-w-lg mx-auto"
        >
          {t('notFound.description')}
        </motion.p>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <Button
            onClick={handleGoHome}
            variant="primary"
            size="lg"
            icon={Home}
            iconPosition="left"
            themeColor={colors.primary}
            className="min-w-[200px]"
          >
            {t('notFound.goHome')}
          </Button>

          <Button
            onClick={handleGoBack}
            variant="cancel"
            size="lg"
            icon={ArrowLeft}
            iconPosition="left"
            className="min-w-[200px] text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            {t('notFound.goBack')}
          </Button>
        </motion.div>

        {/* Additional Help Text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 sm:mt-12 text-sm text-gray-500 dark:text-gray-500"
        >
          {t('notFound.support')}
        </motion.p>
      </motion.div>
    </div>
  );
};

export default NotFound;
