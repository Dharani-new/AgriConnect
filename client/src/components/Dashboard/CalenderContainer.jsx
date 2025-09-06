import React from 'react';
import { motion } from 'framer-motion';

const CalendarContainer = ({ month, year, activeDays, onDayClick }) => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const isActiveDay = (day) => {
    return activeDays.some(activeDay => {
      const date = new Date(activeDay);
      return date.getDate() === day && date.getMonth() === month && date.getFullYear() === year;
    });
  };

  return (
    <div className="grid grid-cols-7 gap-1">
      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
        <div key={i} className="text-center text-xs font-medium text-gray-500">
          {day}
        </div>
      ))}

      {[...Array(firstDay)].map((_, i) => (
        <div key={`empty-${i}`} className="h-8"></div>
      ))}

      {days.map((day) => (
        <motion.div
          key={day}
          className={`h-8 w-8 flex items-center justify-center rounded-full text-sm cursor-pointer transition
            ${isActiveDay(day) ? "bg-green-500 text-white" : "text-gray-700 hover:bg-gray-200"}`}
          onClick={() => onDayClick(new Date(year, month, day).toISOString().split('T')[0])}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          role="button"
          aria-label={`Day ${day}`}
        >
          {day}
        </motion.div>
      ))}
    </div>
  );
};

export default CalendarContainer;
