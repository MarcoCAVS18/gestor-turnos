// src/components/integrations/InstallGuide.jsx
// "Install Orary" on the web: add to home screen, step by step, for iPhone
// (Safari) or Android (Chrome). Starts on the visitor's own platform.

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Share, PlusSquare, MoreVertical, Info, AlertTriangle } from 'lucide-react';
import { useThemeColors } from '../../hooks/useThemeColors';
import Card from '../ui/Card';
import ChipGroup from '../forms/fields/ChipGroup';

// Copy comes from our own locale files and carries <strong> tags
const Html = ({ html, className }) => <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;

const Hint = ({ icon: Icon, label }) => (
  <span className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-100 dark:bg-slate-700 text-xs font-medium text-gray-600 dark:text-gray-300">
    <Icon size={14} /> {label}
  </span>
);

const detectPlatform = () => (/android/i.test(navigator.userAgent) ? 'android' : 'ios');

const InstallGuide = () => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [platform, setPlatform] = useState(detectPlatform);

  const steps = platform === 'ios'
    ? [
        { text: 'integrations.install.ios.step1', note: 'integrations.install.ios.step1Note' },
        { text: 'integrations.install.ios.step2', hint: { icon: Share, label: t('integrations.install.share') } },
        { text: 'integrations.install.ios.step3', warning: 'integrations.install.ios.step3Warning', hint: { icon: PlusSquare, label: t('integrations.install.addToHome') } },
        { text: 'integrations.install.ios.step4', note: 'integrations.install.ios.step4Note' },
      ]
    : [
        { text: 'integrations.install.android.step1', hint: { icon: MoreVertical, label: t('integrations.install.menu') } },
        { text: 'integrations.install.android.step2', note: 'integrations.install.android.step2Note' },
        { text: 'integrations.install.android.step3', note: 'integrations.install.android.step3Note' },
      ];

  return (
    <section>
      <h2 className="px-1 mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{t('integrations.install.title')}</h2>
      <Card padding="none" className="overflow-hidden">
        <div className="p-4 flex items-start gap-3">
          <span className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: colors.transparent10 }}>
            <img src="/assets/SVG/logo.svg" alt="" className="w-6 h-6" />
          </span>
          <p className="text-sm text-gray-500 dark:text-gray-400 pt-0.5">{t('integrations.install.description')}</p>
        </div>

        <div className="px-4">
          <ChipGroup
            options={[{ value: 'ios', label: t('integrations.install.iosTab') }, { value: 'android', label: t('integrations.install.androidTab') }]}
            value={platform}
            onChange={setPlatform}
            ariaLabel={t('integrations.install.title')}
          />
        </div>

        <div className="mx-4 mt-3 flex items-start gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-800/60 text-sm text-gray-600 dark:text-gray-300">
          <Info size={16} className="flex-shrink-0 mt-0.5 text-gray-400" />
          <Html html={t(platform === 'ios' ? 'integrations.install.ios.safariOnly' : 'integrations.install.android.chromeOnly')} />
        </div>

        <ol className="p-4 space-y-4">
          {steps.map((s, i) => (
            <li key={s.text} className="flex gap-3">
              <span className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: colors.primaryStrong }}>{i + 1}</span>
              <div className="min-w-0 pt-0.5">
                <Html html={t(s.text)} className="block text-sm font-medium text-gray-800 dark:text-gray-100" />
                {s.note && <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{t(s.note)}</p>}
                {s.warning && (
                  <p className="mt-2 flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-xs text-amber-800 dark:text-amber-300">
                    <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
                    <Html html={t(s.warning)} />
                  </p>
                )}
                {s.hint && <Hint icon={s.hint.icon} label={s.hint.label} />}
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </section>
  );
};

export default InstallGuide;
