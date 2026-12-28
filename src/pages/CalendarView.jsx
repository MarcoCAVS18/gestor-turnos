// src/pages/CalendarView.jsx

import React, { useState, useMemo, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarDays, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../contexts/AppContext';
import { useLiveModeContext } from '../contexts/LiveModeContext';
import { useNotices } from '../contexts/NoticesContext';
import { useThemeColors } from '../hooks/useThemeColors';
import PageHeader from '../components/layout/PageHeader';
import { localDateToISO } from '../utils/calendarUtils';
import { createSafeDate } from '../utils/time';
import { generateShiftDetails } from '../utils/shiftDetailsUtils';
import Calendario from '../components/calendar/Calendar';
import CalendarDaySummary from '../components/calendar/CalendarDaySummary';
import ShiftModal from '../components/modals/shift/ShiftModal';
import { useTurnManager } from '../hooks/useTurnManager';
import { useDeleteManager } from '../hooks/useDeleteManager';
import DeleteAlert from '../components/alerts/DeleteAlert';
import Loader from '../components/other/Loader';
import Flex from '../components/ui/Flex';
import logger from '../utils/logger';
import { getLocaleFromI18n } from '../utils/locale';
import { ACCENT_TEXT } from '../utils/colorUtils';

const CalendarView = () => {
  const { t, i18n } = useTranslation();
  const { shiftsByDate, allWorks, thematicColors, loading, deleteShift, deleteDeliveryShift } = useApp();

  // useDeleteManager calls this with the full shift object; pass the id (and route
  // delivery shifts to the right collection) — mirrors Shifts.jsx.
  const handleDeleteShift = useCallback(
    (shift) => (shift?.type === 'delivery' ? deleteDeliveryShift(shift.id) : deleteShift(shift.id)),
    [deleteDeliveryShift, deleteShift]
  );
  const colors = useThemeColors();
  const { isActive: isLive, liveSession, selectedWork: liveWork } = useLiveModeContext();
  const { openLive } = useNotices();
  const liveStartedAt = isLive ? liveSession?.startedAt : null;
  const liveDay = useMemo(() => (liveStartedAt
    ? { date: localDateToISO(new Date(liveStartedAt)), workId: liveWork?.id }
    : null), [liveStartedAt, liveWork?.id]);
  
  const hasWorks = allWorks && allWorks.length > 0;

  // Deep link opcional (?date=YYYY-MM-DD), usado por ej. desde el detector de
  // cobertura de payslips ("sin turno este día" → /calendar?date=...). Solo se
  // lee al montar; después el usuario navega el calendario normalmente.
  const [searchParams] = useSearchParams();
  const dateParam = searchParams.get('date');
  const deepLinkDate = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
    ? createSafeDate(dateParam)
    : null;
  const [selectedDate, setSelectedDate] = useState(
    deepLinkDate ? localDateToISO(deepLinkDate) : localDateToISO(createSafeDate(new Date()))
  );

  const selectedShifts = useMemo(() => 
    selectedDate ? (shiftsByDate[selectedDate] || []) : [], 
    [shiftsByDate, selectedDate]
  );

  // From the day it started until today, for sessions past midnight
  const showsLive = liveDay && selectedDate >= liveDay.date && selectedDate <= localDateToISO(new Date());

  const { 
    isModalOpen, 
    selectedShift, 
    initialDate,
    openEditModal,
    openModalWithDate,
    closeModal 
  } = useTurnManager();
  
  const { 
    showDeleteModal,
    itemToDelete, 
    deleting,
    startDeletion,
    cancelDeletion,
    confirmDeletion
  } = useDeleteManager(handleDeleteShift);
  
  const formatDate = useCallback((dateStr) => {
    const date = createSafeDate(dateStr);
    
    // Explicitly check for invalid date object
    if (isNaN(date.getTime())) {
      logger.error('Invalid Date object created by createSafeDate for input:', dateStr);
      return t('calendar.invalidDate'); 
    }
    
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    
    const locale = getLocaleFromI18n(i18n.language);
    const baseFormattedDate = date.toLocaleDateString(locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    if (date.toDateString() === today.toDateString()) {
      return t('calendar.todayDate', { date: baseFormattedDate });
    }
    if (date.toDateString() === yesterday.toDateString()) {
      return t('calendar.yesterdayDate', { date: baseFormattedDate });
    }
    
    return baseFormattedDate;
  }, [t, i18n.language]);
  
  // Format itemToDelete for summary display using shared utility
  const deletionDetails = useMemo(() => {
    return generateShiftDetails(itemToDelete, allWorks);
    // the details are translated inside the helper: rebuild them when the language changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemToDelete, allWorks, i18n.language]);

  const selectDay = (date) => {
    setSelectedDate(localDateToISO(date));
  };

  const onNewShift = (date) => {
    openModalWithDate(date);
  };
  
  const calendarVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.1 } }
  };
  
  const detailsVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.2 } }
  };

  if (loading) {
    return (
      <Flex variant="center" className="h-screen">
        <Loader />
      </Flex>
    );
  }

  return (
    <div className="px-4 py-6 pb-32 space-y-6">
      <Helmet>
        <title>{`${t('nav.calendar')} - Orary`}</title>
        <meta name="description" content={t('meta.calendar')} />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <PageHeader
        title={t('nav.calendar')}
        subtitle={hasWorks ? t('calendar.subtitle') : null}
        icon={CalendarDays}
        action={hasWorks && selectedDate && {
          onClick: () => onNewShift(createSafeDate(selectedDate)),
          icon: Plus,
          label: t('common.new'),
          mobileLabel: t('common.new'),
          themeColor: colors.primary,
        }}
      />
      
      {!hasWorks && (
        <motion.div
          className="mb-4 p-4 rounded-lg border"
          style={{
            backgroundColor: thematicColors?.transparent10 || 'rgba(255, 193, 7, 0.1)',
            borderColor: thematicColors?.transparent20 || 'rgba(255, 193, 7, 0.2)'
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p style={{ color: ACCENT_TEXT }} className="text-sm font-medium">
            {t('calendar.noWorksMessage')}
          </p>
        </motion.div>
      )}
      
      {/* Master–detail on desktop: the month and the selected day split the
          full width in halves, the day capped at the calendar's height.
          Stacked on mobile. */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:items-start">
      <motion.div
        variants={calendarVariants}
        initial="hidden"
        animate="visible"
      >
        <Calendario onSelectedDay={selectDay} initialDate={deepLinkDate} liveSession={liveDay} />
      </motion.div>
      
      <motion.div
        variants={detailsVariants}
        initial="hidden"
        animate="visible"
        className="lg:relative lg:self-stretch"
      >
        {/* Absolutely filled on desktop so the row is as tall as the calendar,
            never taller: expanded shifts scroll inside instead. */}
        <div className="lg:absolute lg:inset-0">
        <CalendarDaySummary
          selectedDate={selectedDate}
          shifts={selectedShifts}
          formatDate={formatDate}
          onEdit={openEditModal}
          onDelete={startDeletion}
          onOpenLive={showsLive ? openLive : null}
        />
        </div>
      </motion.div>
      </div>
      
      <ShiftModal 
        isOpen={isModalOpen} 
        onClose={closeModal} 
        shift={selectedShift}
        initialDate={initialDate}
      />
      
      <DeleteAlert
        visible={showDeleteModal}
        onCancel={cancelDeletion}
        onConfirm={confirmDeletion}
        deleting={deleting}
        type="shift"
        details={deletionDetails}
      />
    </div>
  );
};
export default CalendarView;
