// src/components/admin/AnnouncementSegmentPicker/index.jsx
// Who an announcement goes to: an audience plus optional country / language
// filters. Only describes the choice; the server applies it
// (functions/announcementSegments.js) and returns the real count.

import { useTranslation } from 'react-i18next';
import ChipGroup from '../../forms/fields/ChipGroup';

export const AUDIENCES = ['all', 'noShift', 'lapsed', 'active', 'visa', 'new'];
const LANGUAGES = ['en', 'es', 'fr', 'unset'];

/**
 * @param {{ audience: string, countries: string[], languages: string[] }} value
 * @param {string[]} countryOptions  Countries present among users ('AU', 'unset'…).
 * @param {Record<string, number>} [counts]  Size of each audience (from the last count).
 */
const AnnouncementSegmentPicker = ({ value, onChange, countryOptions = [], counts }) => {
  const { t, i18n } = useTranslation();
  let regionNames = null;
  try { regionNames = new Intl.DisplayNames([i18n.language], { type: 'region' }); } catch { /* old browsers */ }
  const unset = t('admin.report.unset');
  const set = (patch) => onChange({ ...value, ...patch });

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
      <div>
        <p className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">{t('admin.announce.segment.title')}</p>
        <ChipGroup
          ariaLabel={t('admin.announce.segment.title')}
          value={value.audience}
          onChange={(audience) => set({ audience })}
          options={AUDIENCES.map((a) => ({
            value: a,
            label: counts ? `${t(`admin.announce.segment.audiences.${a}`)} · ${counts[a] ?? 0}` : t(`admin.announce.segment.audiences.${a}`),
          }))}
        />
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{t(`admin.announce.segment.hints.${value.audience}`)}</p>
      </div>

      {countryOptions.length > 1 && (
        <div>
          <p className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            {t('admin.announce.segment.countries')} <span className="font-normal text-slate-400">{t('admin.announce.segment.anyIfEmpty')}</span>
          </p>
          <ChipGroup
            multiple
            ariaLabel={t('admin.announce.segment.countries')}
            value={value.countries}
            onChange={(countries) => set({ countries })}
            options={countryOptions.map((c) => ({ value: c, label: c === 'unset' ? unset : regionNames?.of(c) || c }))}
          />
        </div>
      )}

      <div>
        <p className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
          {t('admin.announce.segment.languages')} <span className="font-normal text-slate-400">{t('admin.announce.segment.anyIfEmpty')}</span>
        </p>
        <ChipGroup
          multiple
          ariaLabel={t('admin.announce.segment.languages')}
          value={value.languages}
          onChange={(languages) => set({ languages })}
          options={LANGUAGES.map((l) => ({ value: l, label: l === 'unset' ? unset : l.toUpperCase() }))}
        />
      </div>
    </div>
  );
};

export default AnnouncementSegmentPicker;
