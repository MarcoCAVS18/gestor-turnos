// src/components/landing/LandingVsSheet.jsx
// Orary next to the spreadsheet most people start with (no competitor names).
// The spreadsheet column is muted with a cross; Orary's column is tinted pink
// with a check, so the two read apart at a glance. A row marked 'tie' (the
// price: both free) gets no icons.

import { useTranslation } from 'react-i18next';
import { Check, X } from 'lucide-react';
import LandingSection from './LandingSection';
import { ensureContrast } from '../../utils/colorUtils';
import { PINK } from './landingFormat';
import { AUD_PRICE } from '../../services/currencyService';

const ORARY_TINT = '#fdf2f8'; // pink-50

const LandingVsSheet = ({ lang }) => {
  const { t } = useTranslation();
  const price = new Intl.NumberFormat(lang, { minimumFractionDigits: 2 }).format(AUD_PRICE);
  const rows = t('landing.vsSheet.rows', { returnObjects: true, price });

  return (
    <LandingSection id="vs-spreadsheet" title={t('landing.vsSheet.title')}>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left">
              <th scope="col" className="px-4 py-3"><span className="sr-only">—</span></th>
              <th scope="col" className="px-4 py-3 font-medium text-slate-500">{t('landing.vsSheet.sheet')}</th>
              <th scope="col" className="px-4 py-3" style={{ backgroundColor: ORARY_TINT }}>
                <span className="inline-flex items-center gap-2 font-bold" style={{ color: ensureContrast(PINK, { against: '#fdf2f8' }) }}>
                  <img src="/assets/SVG/logo.svg" alt="" className="h-4 w-4" />
                  {t('landing.vsSheet.orary')}
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {Array.isArray(rows) && rows.map(([label, sheet, orary, tie]) => (
              <tr key={label}>
                <th scope="row" className="px-4 py-3 text-left font-medium text-slate-800 align-top">{label}</th>
                <td className="px-4 py-3 text-slate-500 align-top">
                  <span className="inline-flex items-start gap-1.5">
                    {tie ? null : <X size={14} className="mt-0.5 flex-shrink-0 text-slate-300" />}
                    {sheet}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium text-slate-900 align-top" style={{ backgroundColor: ORARY_TINT }}>
                  <span className="inline-flex items-start gap-1.5">
                    {tie ? null : <Check size={15} strokeWidth={2.5} className="mt-0.5 flex-shrink-0" style={{ color: PINK }} />}
                    {orary}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </LandingSection>
  );
};

export default LandingVsSheet;
