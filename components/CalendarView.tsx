import React, { useState } from 'react';
import { CalendarEvent, parseDate, formatDate, addDays, formatDateJP } from '../utils/breedingService';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { GeneralEvent } from '../types';

interface CalendarViewProps {
  events: CalendarEvent[];
  onCowClick: (cowId: string) => void;
  onAddGeneralEvent: (event: Omit<GeneralEvent, 'id'>) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ events, onCowClick, onAddGeneralEvent }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showAddModal, setShowAddModal] = useState(false);
  
  // New Event State
  const [newEventDate, setNewEventDate] = useState(formatDate(new Date()));
  const [newEventTitle, setNewEventTitle] = useState('');

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleAddEvent = () => {
      if (newEventTitle) {
          onAddGeneralEvent({
              date: newEventDate,
              title: newEventTitle,
              type: 'TASK',
              color: 'bg-gray-500'
          });
          setNewEventTitle('');
          setShowAddModal(false);
      }
  };

  const days = [];
  // Empty slots
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  // Days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const getEventsForDay = (day: number) => {
      const dateStr = formatDate(new Date(year, month, day));
      return events.filter(e => e.date === dateStr);
  };

  const headerDateLabel = new Intl.DateTimeFormat('ja-JP-u-ca-japanese', { year: 'numeric', month: 'long' }).format(currentDate);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative">
      <div className="flex justify-between items-center p-4 border-b border-gray-100">
        <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-full">
            <ChevronLeft size={20} />
        </button>
        <h2 className="font-bold text-lg text-gray-800">
            {headerDateLabel}
        </h2>
        <div className="flex items-center gap-2">
            <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-full">
                <ChevronRight size={20} />
            </button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 text-center text-xs font-bold text-gray-500 bg-gray-50 py-2">
          <div className="text-red-500">日</div>
          <div>月</div>
          <div>火</div>
          <div>水</div>
          <div>木</div>
          <div>金</div>
          <div className="text-blue-500">土</div>
      </div>

      <div className="grid grid-cols-7 text-sm">
          {days.map((day, idx) => {
              const dayEvents = day ? getEventsForDay(day) : [];
              const isToday = day && formatDate(new Date(year, month, day)) === formatDate(new Date());
              
              return (
                  <div key={idx} className={`min-h-[60px] border-t border-r border-gray-100 p-1 relative ${!day ? 'bg-gray-50' : ''}`}>
                      {day && (
                          <>
                            <span className={`block w-6 h-6 text-center leading-6 rounded-full text-xs font-medium mb-1 ${isToday ? 'bg-wagyu-600 text-white' : 'text-gray-700'}`}>
                                {day}
                            </span>
                            <div className="flex flex-col gap-1">
                                {dayEvents.map((evt, eIdx) => (
                                    <div 
                                        key={eIdx}
                                        onClick={() => evt.cowId && onCowClick(evt.cowId)}
                                        className={`w-full h-1.5 rounded-full ${evt.color} cursor-pointer`}
                                        title={evt.title}
                                    />
                                ))}
                            </div>
                          </>
                      )}
                  </div>
              );
          })}
      </div>

      {/* Legend / List below calendar */}
      <div className="p-4 border-t border-gray-100">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-xs font-bold text-gray-500 uppercase">今月のイベント</h3>
            <button 
                onClick={() => setShowAddModal(true)}
                className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded flex items-center gap-1"
            >
                <Plus size={12} /> 予定追加
            </button>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
             {events
                .filter(e => e.date.startsWith(formatDate(new Date(year, month, 1)).substring(0, 7)))
                .sort((a,b) => a.date.localeCompare(b.date))
                .map((e, idx) => (
                 <div key={idx} onClick={() => e.cowId && onCowClick(e.cowId)} className="flex items-center gap-3 text-sm p-2 hover:bg-gray-50 rounded cursor-pointer">
                     <span className="font-mono text-gray-400 text-xs min-w-[50px]">{formatDateJP(e.date, 'short')}</span>
                     <span className={`w-2 h-2 rounded-full ${e.color}`}></span>
                     <span className="text-gray-700 truncate">{e.title}</span>
                 </div>
             ))}
             {events.filter(e => e.date.startsWith(formatDate(new Date(year, month, 1)).substring(0, 7))).length === 0 && (
                 <div className="text-center text-xs text-gray-400 py-2">イベントはありません</div>
             )}
          </div>
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
          <div className="absolute inset-0 bg-white z-20 p-6 flex flex-col animate-fade-in">
              <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-lg">予定の追加</h3>
                  <button onClick={() => setShowAddModal(false)}><X size={24} className="text-gray-400" /></button>
              </div>
              
              <div className="space-y-4 flex-1">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">日付</label>
                      <input 
                        type="date"
                        value={newEventDate}
                        onChange={(e) => setNewEventDate(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      />
                      <p className="text-xs text-gray-500 mt-1">{formatDateJP(newEventDate)}</p>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">内容</label>
                      <input 
                        type="text"
                        placeholder="例：共進会、会議、草刈り"
                        value={newEventTitle}
                        onChange={(e) => setNewEventTitle(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      />
                  </div>
              </div>

              <button 
                onClick={handleAddEvent}
                className="w-full bg-gray-800 text-white font-bold py-3 rounded-xl mt-4"
              >
                  追加する
              </button>
          </div>
      )}
    </div>
  );
};