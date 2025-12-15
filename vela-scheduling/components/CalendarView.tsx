import React from 'react';
import { Appointment, AppointmentType, CalendarDay } from '../types';
import { ChevronLeft, ChevronRight, MapPin, Scissors, Calendar as CalendarIcon, ExternalLink, Sparkles, Ban } from 'lucide-react';

interface CalendarViewProps {
  appointments: Appointment[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onSlotClick: (date: Date) => void;
  onEventClick: (appt: Appointment) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ appointments, currentDate, onDateChange, onSlotClick, onEventClick }) => {
  const getDaysInMonth = (date: Date): CalendarDay[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const days: CalendarDay[] = [];

    // Padding for prev month
    const startPadding = firstDay.getDay();
    for (let i = startPadding - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      days.push({ date: d, isCurrentMonth: false, isToday: false, events: [] });
    }

    // Current Month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const d = new Date(year, month, i);
      const isToday = new Date().toDateString() === d.toDateString();
      const daysEvents = appointments.filter(a =>
        a.start.getDate() === d.getDate() &&
        a.start.getMonth() === d.getMonth() &&
        a.start.getFullYear() === d.getFullYear()
      );
      days.push({ date: d, isCurrentMonth: true, isToday, events: daysEvents });
    }

    // Padding for next month to complete the grid (up to 42 cells)
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      days.push({ date: d, isCurrentMonth: false, isToday: false, events: [] });
    }

    return days;
  };

  const days = getDaysInMonth(currentDate);
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const handlePrev = () => onDateChange(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const handleNext = () => onDateChange(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
      {/* Header */}
      <div className="p-6 relative flex items-center justify-center border-b border-slate-100 dark:border-slate-700">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-teal-50 flex items-center gap-2">
           <CalendarIcon className="text-indigo-600 dark:text-indigo-400" size={24} />
           {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </h2>
        <div className="absolute right-6 top-1/2 -translate-y-1/2 flex gap-2">
            <button onClick={handlePrev} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full text-slate-600 dark:text-teal-200 transition-colors">
                <ChevronLeft size={24} />
            </button>
            <button onClick={handleNext} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full text-slate-600 dark:text-teal-200 transition-colors">
                <ChevronRight size={24} />
            </button>
        </div>
      </div>

      {/* Grid Header */}
      <div className="grid grid-cols-7 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700">
        {weekDays.map(day => (
            <div key={day} className="py-3 text-center text-xs font-semibold text-slate-400 dark:text-teal-400 uppercase tracking-wider">
                {day}
            </div>
        ))}
      </div>

      {/* Grid Body */}
      <div className="grid grid-cols-7 auto-rows-[1fr] lg:auto-rows-[120px]">
        {days.map((day, idx) => {
            const isBlocked = day.events.some(e => e.type === AppointmentType.BLOCKED);
            
            return (
            <div
                key={idx}
                onClick={() => onSlotClick(day.date)}
                className={`min-h-[100px] p-2 border-b border-r border-slate-100 dark:border-slate-700 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer relative group ${
                    !day.isCurrentMonth ? 'bg-slate-50/50 dark:bg-slate-900/50' : 
                    isBlocked ? 'bg-red-50/30 dark:bg-red-900/10' : ''
                }`}
            >
                <div className={`text-sm font-medium mb-1 ${
                    day.isToday
                        ? 'bg-indigo-600 text-teal-50 w-7 h-7 flex items-center justify-center rounded-full shadow-md shadow-indigo-200 dark:shadow-none'
                        : isBlocked 
                            ? 'text-red-500 dark:text-red-400 font-bold' 
                            : day.isCurrentMonth ? 'text-slate-700 dark:text-teal-200' : 'text-slate-400 dark:text-teal-600'
                }`}>
                    {day.date.getDate()}
                </div>

                <div className="space-y-1">
                    {day.events.map(evt => {
                        let baseClasses = "text-xs p-1.5 rounded border truncate flex items-center gap-1.5 transition-shadow hover:shadow-md";
                        let colorClasses = "";

                        switch (evt.type) {
                            case AppointmentType.WEDDING_ONSITE:
                                colorClasses = "bg-orange-50 dark:bg-orange-900/30 border-orange-100 dark:border-orange-800 text-orange-700 dark:text-orange-300 hover:border-orange-300 dark:hover:border-orange-700";
                                break;
                            case AppointmentType.BRIDAL_TRIAL:
                                colorClasses = "bg-rose-50 dark:bg-rose-900/30 border-rose-100 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:border-rose-300 dark:hover:border-rose-700";
                                break;
                            case AppointmentType.EXTERNAL_GOOGLE:
                                colorClasses = "bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 opacity-75";
                                break;
                            case AppointmentType.BLOCKED:
                                colorClasses = "bg-red-100 dark:bg-red-900/40 border-red-200 dark:border-red-800 text-red-600 dark:text-red-300 font-medium justify-center";
                                break;
                            default: // SALON
                                colorClasses = "bg-indigo-50 dark:bg-indigo-900/30 border-indigo-100 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:border-indigo-300 dark:hover:border-indigo-700";
                        }

                        return (
                            <div
                                key={evt.id}
                                onClick={(e) => { e.stopPropagation(); onEventClick(evt); }}
                                className={`${baseClasses} ${colorClasses}`}
                            >
                                {evt.type === AppointmentType.SALON && <Scissors size={10} />}
                                {evt.type === AppointmentType.BRIDAL_TRIAL && <Sparkles size={10} />}
                                {evt.type === AppointmentType.WEDDING_ONSITE && <MapPin size={10} />}
                                {evt.type === AppointmentType.EXTERNAL_GOOGLE && <ExternalLink size={10} />}
                                {evt.type === AppointmentType.BLOCKED && <Ban size={10} />}
                                
                                {evt.type !== AppointmentType.BLOCKED && (
                                    <span className="font-semibold">{evt.start.getHours()}:{evt.start.getMinutes().toString().padStart(2,'0')}</span>
                                )}
                                <span className="truncate">{evt.title}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
            );
        })}
      </div>
    </div>
  );
};

export default CalendarView;