// src/components/calendar/CalendarDaySummary/index.jsx

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Calendar, Clock, DollarSign, SearchX, Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../../contexts/AppContext';
import { formatCurrencyExact } from '../../../utils/currency';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { createSafeDate } from '../../../utils/time';
import ShiftCard from '../../cards/shift/ShiftCard';
import DeliveryShiftCard from '../../cards/shift/DeliveryShiftCard';
import DeletedShiftCard from '../../cards/shift/DeletedShiftCard';
import CalendarLiveCard from '../CalendarLiveCard';
import Card from '../../ui/Card';
import Flex from '../../ui/Flex';
import { getShiftGrossEarnings } from '../../../utils/shiftUtils';
import logger from '../../../utils/logger';
import { getLocaleFromI18n } from '../../../utils/locale';

const CalendarDaySummary = ({
  selectedDate,
  shifts,
  formatDate,
  onEdit,
  onDelete,
  onOpenLive // set when a Live session belongs to this day
}) => {
  const { t, i18n } = useTranslation();
  const { allWorks, calculatePayment, thematicColors } = useApp();
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  // Check if user has any works to create shifts
  const hasWorks = Array.isArray(allWorks) && allWorks.length > 0;

  // Function to calculate day total
  const calculateDayTotal = (shiftsList) => {
    if (!Array.isArray(shiftsList)) return 0;
    
    return shiftsList.reduce((total, shift) => {
      if (!shift) return total;
      
      try {
        if (shift.type === 'delivery') {
          return total + getShiftGrossEarnings(shift);
        } else {
          const result = calculatePayment ? calculatePayment(shift) : { totalWithDiscount: 0 };
          return total + (result.totalWithDiscount || 0);
        }
      } catch (error) {
        logger.warn('Error calculating payment for shift:', shift.id, error);
        return total;
      }
    }, 0);
  };

  // Function to get work safely
  const getWork = (workId) => {
    if (!allWorks || !Array.isArray(allWorks)) return null;
    return allWorks.find(w => w && w.id === workId) || null;
  };

  const shortFormattedDate = useMemo(() => {
    if (!selectedDate) return '';

    const dateObj = createSafeDate(selectedDate);
    
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    
    if (dateObj.toDateString() === today.toDateString()) {
        return t('calendar.today');
    } else if (dateObj.toDateString() === yesterday.toDateString()) {
        return t('calendar.yesterday');
    }

    const locale = getLocaleFromI18n(i18n.language);
    const formatted = dateObj.toLocaleDateString(locale, {
      month: 'short',
      day: 'numeric'
    });
    
    return formatted;
  }, [selectedDate, t, i18n.language]);



  // Validate and filter shifts
  const safeShiftsOfDay = Array.isArray(shifts) ? shifts.filter(shift => shift && shift.id) : [];
  const dayTotal = calculateDayTotal(safeShiftsOfDay);

  return (
    // On desktop the parent caps this at the calendar's height: the card
    // shrinks to its content, and a long day scrolls inside the list.
    <div className="lg:h-full flex flex-col gap-3">
      {onOpenLive && <CalendarLiveCard onOpen={onOpenLive} />}
      {safeShiftsOfDay.length > 0 ? (
        <Card className="overflow-hidden flex flex-col lg:max-h-full lg:min-h-0" padding="none">
          {/* Day header */}
          <div 
            className="px-4 py-3 border-b rounded-t-xl flex-shrink-0"
            style={{ backgroundColor: thematicColors?.transparent10 || 'rgba(236, 72, 153, 0.1)' }}
          >
            <Flex variant="between" className="flex items-center">
              <div className="flex items-center">
                <Calendar size={18} style={{ color: thematicColors?.base || '#EC4899' }} className="mr-2" />
                <h3 className="font-semibold">
                  {isMobile ? shortFormattedDate : (formatDate ? formatDate(selectedDate) : selectedDate)}
                </h3>
              </div>
              <div className="flex items-center text-sm">
                <Clock size={14} className="mr-1 text-blue-500" />
                <span className="mr-3">{safeShiftsOfDay.length} {safeShiftsOfDay.length === 1 ? t('common.shift') : t('common.shifts')}</span>
                <DollarSign size={14} className="mr-1 text-green-600 dark:text-green-400" />
                <span className="font-medium">{formatCurrencyExact(dayTotal)}</span>
              </div>
            </Flex>
          </div>
          
          {/* Shifts: 2 columns on tablet, a single scrollable list beside the calendar */}
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2 gap-3 content-start min-h-0 lg:overflow-y-auto">
            {safeShiftsOfDay.map(shift => {
              const work = getWork(shift.workId);
              
              // If we don't find the work, show deleted placeholder
              if (!work) {
                return <DeletedShiftCard key={shift.id} shift={shift} />;
              }
              
              // Determine which component to use
              const CardComponent = (shift.type === 'delivery' || work.type === 'delivery') 
                ? DeliveryShiftCard 
                : ShiftCard;
              
              return (
                <div key={shift.id} className="w-full">
                  <CardComponent
                    shift={shift}
                    work={work}
                    date={selectedDate}
                    onEdit={() => onEdit(shift)}
                    onDelete={() => onDelete(shift)}
                    variant="compact"
                  />
                </div>
              );
            })}
          </div>
        </Card>
      ) : !onOpenLive && (
        <Card variant="transparent" className="text-center py-6 lg:h-full lg:flex lg:flex-col lg:items-center lg:justify-center">
          {hasWorks ? (
            <>
              <SearchX className="mx-auto mb-3 lg:mb-4 w-10 h-10 lg:w-16 lg:h-16 text-gray-300 dark:text-slate-600" />
              <p className="text-gray-500 dark:text-gray-400 lg:text-lg">
                {t('calendarDaySummary.noShifts')} {
                  formatDate ? (
                    (() => {
                      const formattedDate = formatDate(selectedDate);
                      if (formattedDate.startsWith(t('calendar.today')) || formattedDate.startsWith(t('calendar.yesterday'))) {
                        return formattedDate;
                      }
                      return t('calendarDaySummary.theDate', { date: formattedDate });
                    })()
                  ) : t('calendarDaySummary.thisDate')
                }
              </p>
            </>
          ) : (
            /* No works available - show dotted card to add work */
            <button
              onClick={() => navigate('/works')}
              className="w-full max-w-xs mx-auto aspect-[4/3] border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-xl hover:border-gray-400 dark:hover:border-slate-500 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-all flex flex-col items-center justify-center gap-3 group"
            >
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center transition-colors"
                style={{ backgroundColor: thematicColors?.transparent10 }}
              >
                <Plus size={28} style={{ color: thematicColors?.base }} className="group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-center">
                <p className="font-medium text-gray-700 dark:text-gray-200 group-hover:text-gray-900 dark:group-hover:text-white">{t('works.addFirstJob')}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t('works.createToTrack')}</p>
              </div>
              <Briefcase size={16} className="text-gray-400" />
            </button>
          )}
        </Card>
      )}
    </div>
  );
};

export default CalendarDaySummary;
