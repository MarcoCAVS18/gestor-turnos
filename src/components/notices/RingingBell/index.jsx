// src/components/notices/RingingBell/index.jsx
// The bell icon of the notices. It rings once when a finished shift lands on
// it, and marks where that shift has to fly to (see FinishedShiftFlight).

import { motion } from 'framer-motion';
import { Bell } from 'lucide-react';
import { useNotices } from '../../../contexts/NoticesContext';

const RingingBell = ({ className, size }) => {
  const { landings } = useNotices();
  return (
    <motion.span
      key={landings}
      data-notices-bell
      className="flex origin-top"
      animate={landings ? { rotate: [0, 18, -15, 10, -6, 0] } : undefined}
      transition={{ duration: 0.7 }}
    >
      <Bell className={className} size={size} aria-hidden="true" />
    </motion.span>
  );
};

export default RingingBell;
