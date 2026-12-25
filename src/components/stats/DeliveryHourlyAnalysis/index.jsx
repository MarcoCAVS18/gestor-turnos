// src/components/stats/DeliveryHourlyAnalysis/index.jsx

import React, { useMemo, useCallback, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Clock, Sun, Moon, Sunset, Sunrise, BarChart2, PlusCircle, Crown } from 'lucide-react';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import Popover from '../../ui/Popover';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { usePremium, PREMIUM_COLORS } from '../../../contexts/PremiumContext';
import { formatCurrencyExact } from '../../../utils/currency';
import { calculateWeeklyHourlyDeliveryStats } from '../../../services/calculationService';
import { summarizeHourlyGrid, slotLevel, MIN_HOURS } from '../../../utils/deliveryHourlyInsights';

// Reactive dark mode detector — watches the `dark` class on <html>
const useIsDark = () => {
  const [isDark, setIsDark] = useState(
    () => document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    const el = document.documentElement;
    const observer = new MutationObserver(() => {
      setIsDark(el.classList.contains('dark'));
    });
    observer.observe(el, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return isDark;
};

const DeliveryHourlyAnalysis = ({ shifts = [], className = "" }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const navigate = useNavigate();
  const { isPremium } = usePremium();
  const isDark = useIsDark();

  const weeklyHourlyStats = useMemo(() => {
    return calculateWeeklyHourlyDeliveryStats(shifts);
  }, [shifts]);

  // Pay per hour by slot and day, with the recommendations (see summarizeHourlyGrid)
  const summary = useMemo(() => summarizeHourlyGrid(weeklyHourlyStats), [weeklyHourlyStats]);
  const { hasData } = summary;

  // Empty cell colour adapts to dark / light mode.
  // Dark: slate-700 (#334155) — one shade lighter than the card's slate-800 bg, clearly visible.
  // Light: slate-100 (#f1f5f9) — subtle against white card.
  const emptyCell = isDark ? '#334155' : '#f1f5f9';

  const primaryRgb = useMemo(() => {
    let hex = typeof colors.primary === 'string' && colors.primary.startsWith('#') ? colors.primary.slice(1) : 'EC4899';
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    const n = parseInt(hex.slice(0, 6), 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  }, [colors.primary]);

  // Stronger colour = better paid per hour. Slots with little data get a faint
  // dashed cell: they're shown, not rated.
  const cellStyle = useCallback((level) => {
    if (level === null) return { backgroundColor: emptyCell };
    if (level === 'few') return { backgroundColor: emptyCell, border: `1px dashed rgba(${primaryRgb}, 0.5)` };
    return { backgroundColor: `rgba(${primaryRgb}, ${(0.2 + level * 0.8).toFixed(2)})` };
  }, [emptyCell, primaryRgb]);

  if (!isPremium) {
    return (
      <Card className={`flex flex-col gap-4 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 flex items-center">
          <Clock size={20} style={{ color: colors.primary }} className="mr-2" />
          {t('stats.deliveryHourlyAnalysis.title')}
        </h3>

        {/* Teaser: a faded heatmap with the unlock pitch on top */}
        <div className="relative overflow-hidden rounded-xl">
          <div className="p-3 opacity-60 blur-[2px] pointer-events-none select-none" aria-hidden="true">
            <div className="grid gap-[3px]" style={{ gridTemplateColumns: 'repeat(24, 1fr)' }}>
              {Array.from({ length: 7 * 24 }).map((_, i) => {
                const hour = i % 24;
                const hot = (hour >= 11 && hour <= 13) || (hour >= 18 && hour <= 21);
                const level = hot ? 0.25 + ((i * 37) % 60) / 100 : ((i * 13) % 7 === 0 ? 0.15 : 0);
                return (
                  <div
                    key={i}
                    className="h-5 sm:h-4 rounded-[3px]"
                    style={{ backgroundColor: level ? `${colors.primary}${Math.round(level * 255).toString(16).padStart(2, '0')}` : emptyCell }}
                  />
                );
              })}
            </div>
          </div>

          <div className="absolute inset-0 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 px-4 text-center sm:text-left bg-white/60 dark:bg-slate-800/60">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: PREMIUM_COLORS.lighter }}
            >
              <Crown size={24} style={{ color: PREMIUM_COLORS.gold }} />
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-200 max-w-xs leading-relaxed">
              {t('stats.deliveryHourlyAnalysis.premiumDesc')}
            </p>
            <button
              type="button"
              onClick={() => navigate('/premium')}
              className="flex items-center gap-2 px-4 min-h-[40px] rounded-full text-sm font-semibold shadow-sm transition-transform active:scale-95 flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${PREMIUM_COLORS.gold}, #f59e0b)`, color: '#1a1100' }}
            >
              <Crown size={15} />
              {t('stats.deliveryHourlyAnalysis.unlockPremium')}
            </button>
          </div>
        </div>
      </Card>
    );
  }

  if (!hasData) {
    return (
      <Card className={`flex flex-col ${className}`}>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 flex items-center mb-4">
          <Clock size={20} style={{ color: colors.primary }} className="mr-2" />
          {t('stats.deliveryHourlyAnalysis.title')}
        </h3>
        <div className="flex-grow flex flex-col items-center justify-center py-8 px-4">
          <div className="bg-gray-50 dark:bg-slate-700 p-4 rounded-full mb-4">
            <BarChart2 size={32} className="text-gray-300 dark:text-gray-500" />
          </div>
          <p className="text-gray-600 dark:text-gray-400 font-medium mb-1">{t('stats.deliveryHourlyAnalysis.noData')}</p>
          <Button
            onClick={() => navigate('/shifts')}
            variant="outline"
            themeColor={colors.primary}
            icon={PlusCircle}
            iconPosition="left"
            className="mt-4"
          >
            {t('stats.deliveryHourlyAnalysis.addShift')}
          </Button>
        </div>
      </Card>
    );
  }

  const getHourIcon = (hour) => {
    if (hour >= 6 && hour < 12) return Sunrise;
    if (hour >= 12 && hour < 16) return Sun;
    if (hour >= 16 && hour < 20) return Sunset;
    return Moon;
  };

  const getDayLabel = (dayName) => t(`stats.days.${dayName}`);
  const k = (key, opts) => t(`stats.deliveryHourlyAnalysis.${key}`, opts);
  const money = (n) => formatCurrencyExact(Math.round(n * 100) / 100);
  const dayFull = (day) => t(`stats.daysFull.${day}`);
  const slotName = (day, hour) => `${dayFull(day)} ${hour}:00–${(hour + 1) % 24}:00`;
  const { best, bestDay, worstDay, bestPeriod } = summary;
  const BestIcon = best ? getHourIcon(best.hour) : Clock;

  return (
    <Card className={`flex flex-col ${className}`}>
      <div className="flex-none mb-4">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 flex items-center">
          <Clock size={20} style={{ color: colors.primary }} className="mr-2" />
          {k('title')}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{k('subtitle')}</p>
      </div>

      <div className="flex-grow flex flex-col space-y-5">
        {/* Best slot, only from slots with enough hours behind them */}
        {best ? (
          <div className="flex items-center gap-3 rounded-xl border border-gray-100 dark:border-slate-600 bg-gray-50 dark:bg-slate-700/40 p-4">
            <div className="p-2 rounded-full flex-shrink-0" style={{ backgroundColor: `rgba(${primaryRgb}, 0.12)`, color: colors.primaryText }}>
              <BestIcon size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold tracking-wider">{k('bestSlot')}</p>
              <p className="font-bold text-gray-800 dark:text-gray-100 text-lg">{slotName(best.day, best.hour)}</p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <span className="font-semibold" style={{ color: colors.primaryText }}>{k('rate', { amount: money(best.rate) })}</span>
                {' · '}{k('hoursWorked', { hours: best.hours.toFixed(1) })}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-600 dark:text-gray-300 rounded-xl bg-gray-50 dark:bg-slate-700/40 p-4">{k('fewData', { hours: MIN_HOURS })}</p>
        )}

        {/* Heatmap */}
        <div className="w-full overflow-x-auto pb-2 relative">
          <div className="w-full min-w-[600px]">
            <div
              className="grid gap-x-[2px] gap-y-1"
              style={{ gridTemplateColumns: '40px repeat(24, 1fr)' }}
            >
              <div />
              {Array.from({ length: 24 }).map((_, i) => (
                <div key={i} className="text-[10px] text-gray-500 dark:text-gray-500 text-center pb-1">
                  {i % 3 === 0 ? `${i}h` : ''}
                </div>
              ))}

              {weeklyHourlyStats.map((dayStat) => (
                <React.Fragment key={dayStat.day}>
                  <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400 self-center capitalize">
                    {getDayLabel(dayStat.day)}
                  </div>

                  {dayStat.hourlyData.map((hourStat) => {
                    const level = slotLevel(hourStat, summary);
                    return (
                      <Popover
                        key={`${dayStat.day}-${hourStat.hour}`}
                        trigger="hover"
                        position="top"
                        content={
                          <div className="p-2 text-xs">
                            <p className="font-bold text-sm mb-1">{slotName(dayStat.day, hourStat.hour)}</p>
                            {hourStat.totalHours > 0 ? (
                              <>
                                <p className="font-semibold" style={{ color: colors.primaryText }}>{k('rate', { amount: money(hourStat.averageProfitPerHour) })}</p>
                                <p className="text-gray-500">{k('tooltipDetail', { hours: hourStat.totalHours.toFixed(1), amount: money(hourStat.totalProfit) })}</p>
                                {level === 'few' && <p className="text-gray-400 italic mt-1">{k('fewDataSlot')}</p>}
                              </>
                            ) : (
                              <p className="text-gray-400 italic">{k('noDataSlot')}</p>
                            )}
                          </div>
                        }
                      >
                        <div
                          className={`w-full h-10 rounded-sm transition-all duration-200 cursor-default ${hourStat.totalHours > 0 ? 'hover:scale-110 hover:shadow-md hover:z-10 relative' : ''}`}
                          style={cellStyle(level)}
                        />
                      </Popover>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-xs text-gray-500 dark:text-gray-400 mt-4 border-t border-gray-100 dark:border-gray-700 pt-3">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm inline-block" style={cellStyle('few')} />
                {k('legendFew')}
              </span>
              <span className="flex items-center gap-2">
                {k('legendLess')}
                <span className="flex gap-0.5">
                  {[0, 0.25, 0.5, 0.75, 1].map((l) => <span key={l} className="w-3 h-3 rounded-sm inline-block" style={cellStyle(l)} />)}
                </span>
                {k('legendMore')}
              </span>
            </div>
          </div>
        </div>

        {/* What it means, in plain words */}
        {bestDay && (
          <div className="rounded-xl border border-gray-200 dark:border-slate-600 p-4 space-y-1.5 text-sm text-gray-700 dark:text-gray-300">
            <p className="font-semibold text-gray-800 dark:text-gray-100">{k('insights.title')}</p>
            <p>{k('insights.bestDay', { day: dayFull(bestDay.day), amount: money(bestDay.rate) })}</p>
            {worstDay && worstDay.rate < bestDay.rate && (
              <p>{k('insights.worstDay', { day: dayFull(worstDay.day), amount: money(worstDay.rate) })}</p>
            )}
            {bestPeriod && (
              <p>{k('insights.bestPeriod', { period: k(`insights.periods.${bestPeriod.key}`), amount: money(bestPeriod.rate) })}</p>
            )}
            <p className="text-xs text-gray-500 dark:text-gray-500 pt-2 border-t border-gray-100 dark:border-slate-600">
              {k('insights.basis', { count: summary.activeDays, hours: summary.totalHours.toFixed(1), min: MIN_HOURS })}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default DeliveryHourlyAnalysis;
