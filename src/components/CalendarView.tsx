import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  CalendarOff,
  Plus,
  CheckCircle2,
  BookOpen,
  Rocket,
  Shield,
  Clock,
  Flame,
  Check,
} from 'lucide-react';
import { Task, TaskPriority, TaskCategory } from '../types';
import { TaskItem } from './TaskItem';
import { soundManager } from '../utils/sound';

interface CalendarViewProps {
  tasks: Task[];
  onToggleComplete: (id: string) => void;
  onEdit?: (task: Task) => void;
  onTogglePin: (id: string) => void;
  onChangePriority: (id: string, priority: TaskPriority) => void;
  onOpenCreateWizard: (category?: TaskCategory) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  onToggleComplete,
  onEdit,
  onTogglePin,
  onChangePriority,
  onOpenCreateWizard,
}) => {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  // Current viewed month (year & month index 0-11)
  const [viewDate, setViewDate] = useState<Date>(() => new Date());
  const [showNoDueDateSection, setShowNoDueDateSection] = useState<boolean>(true);

  const currentYear = viewDate.getFullYear();
  const currentMonth = viewDate.getMonth(); // 0 - 11

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Navigate months
  const handlePrevMonth = () => {
    soundManager.playStepSound();
    setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    soundManager.playStepSound();
    setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleJumpToToday = () => {
    soundManager.playStepSound();
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(todayStr);
  };

  // Map tasks by date string 'YYYY-MM-DD'
  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    tasks.forEach(task => {
      if (task.dueDate) {
        const list = map.get(task.dueDate) || [];
        list.push(task);
        map.set(task.dueDate, list);
      }
    });
    return map;
  }, [tasks]);

  // Tasks without a due date
  const noDueDateTasks = useMemo(() => {
    return tasks.filter(t => !t.dueDate);
  }, [tasks]);

  // Active tasks for the selected date
  const selectedDateTasks = useMemo(() => {
    const list = tasksByDate.get(selectedDate) || [];
    return [...list].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const priOrder = { high: 0, medium: 1, low: 2 };
      const pDiff = priOrder[a.priority] - priOrder[b.priority];
      if (pDiff !== 0) return pDiff;
      if (a.dueTime && b.dueTime) return a.dueTime.localeCompare(b.dueTime);
      return a.title.localeCompare(b.title);
    });
  }, [tasksByDate, selectedDate]);

  // Generate calendar grid cells for current month
  const calendarCells = useMemo(() => {
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay(); // 0-6
    const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const totalDaysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const cells: Array<{
      dateStr: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      isSelected: boolean;
      tasks: Task[];
    }> = [];

    // Previous month padding days
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = totalDaysInPrevMonth - i;
      const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      const mStr = String(prevMonth + 1).padStart(2, '0');
      const dStr = String(dayNum).padStart(2, '0');
      const dateStr = `${prevYear}-${mStr}-${dStr}`;
      cells.push({
        dateStr,
        dayNumber: dayNum,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        isSelected: dateStr === selectedDate,
        tasks: tasksByDate.get(dateStr) || [],
      });
    }

    // Current month days
    for (let dayNum = 1; dayNum <= totalDaysInMonth; dayNum++) {
      const mStr = String(currentMonth + 1).padStart(2, '0');
      const dStr = String(dayNum).padStart(2, '0');
      const dateStr = `${currentYear}-${mStr}-${dStr}`;
      cells.push({
        dateStr,
        dayNumber: dayNum,
        isCurrentMonth: true,
        isToday: dateStr === todayStr,
        isSelected: dateStr === selectedDate,
        tasks: tasksByDate.get(dateStr) || [],
      });
    }

    // Next month padding days to complete 35 or 42 grid cells
    const remaining = (7 - (cells.length % 7)) % 7;
    for (let dayNum = 1; dayNum <= remaining; dayNum++) {
      const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1;
      const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
      const mStr = String(nextMonth + 1).padStart(2, '0');
      const dStr = String(dayNum).padStart(2, '0');
      const dateStr = `${nextYear}-${mStr}-${dStr}`;
      cells.push({
        dateStr,
        dayNumber: dayNum,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        isSelected: dateStr === selectedDate,
        tasks: tasksByDate.get(dateStr) || [],
      });
    }

    return cells;
  }, [currentYear, currentMonth, todayStr, selectedDate, tasksByDate]);

  // Format selected date for display
  const formattedSelectedDate = useMemo(() => {
    if (!selectedDate) return '';
    try {
      const parts = selectedDate.split('-');
      const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return selectedDate;
    }
  }, [selectedDate]);

  // Count active tasks for this month
  const monthStats = useMemo(() => {
    let monthTotal = 0;
    let monthCompleted = 0;
    let monthHighPri = 0;

    tasks.forEach(t => {
      if (t.dueDate) {
        const [y, m] = t.dueDate.split('-').map(Number);
        if (y === currentYear && m === currentMonth + 1) {
          monthTotal++;
          if (t.completed) monthCompleted++;
          if (!t.completed && t.priority === 'high') monthHighPri++;
        }
      }
    });

    return { monthTotal, monthCompleted, monthHighPri };
  }, [tasks, currentYear, currentMonth]);

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Calendar Header Card */}
      <div className="bg-white rounded-2xl border border-zinc-200/90 p-4 shadow-xs space-y-3">
        {/* Month Navigation & Title */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#18453B] flex items-center justify-center border border-emerald-100">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-zinc-900 font-['Montserrat',sans-serif]">
                {monthNames[currentMonth]} {currentYear}
              </h2>
              <p className="text-[11px] text-zinc-400 font-medium">
                {monthStats.monthTotal} assignments scheduled this month
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              id="cal-today-btn"
              onClick={handleJumpToToday}
              className="px-2.5 py-1 text-xs font-bold text-[#18453B] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-all active:scale-95"
            >
              Today
            </button>
            <button
              id="cal-prev-month-btn"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="p-1.5 rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-100 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              id="cal-next-month-btn"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="p-1.5 rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-100 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {daysOfWeek.map((day, idx) => (
            <div
              key={day}
              className={`text-[11px] font-bold uppercase py-1 ${
                idx === 0 || idx === 6 ? 'text-zinc-400' : 'text-zinc-600'
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Month Grid */}
        <div className="grid grid-cols-7 gap-1">
          {calendarCells.map((cell) => {
            const hasTasks = cell.tasks.length > 0;
            const uncompletedCount = cell.tasks.filter(t => !t.completed).length;
            const hasHighPri = cell.tasks.some(t => !t.completed && t.priority === 'high');
            const hasOverdue = uncompletedCount > 0 && cell.dateStr < todayStr;
            const isSelected = cell.isSelected;

            return (
              <button
                key={cell.dateStr}
                id={`calendar-day-${cell.dateStr}`}
                type="button"
                onClick={() => {
                  soundManager.playStepSound();
                  setSelectedDate(cell.dateStr);
                }}
                className={`min-h-[58px] sm:min-h-[64px] p-1 rounded-xl flex flex-col justify-between items-center transition-all border text-left relative ${
                  isSelected
                    ? 'bg-[#18453B] text-white border-[#18453B] shadow-md ring-2 ring-[#18453B]/20 scale-[1.02] z-10'
                    : cell.isToday
                    ? 'bg-emerald-50/70 border-[#18453B] text-zinc-900 font-bold'
                    : cell.isCurrentMonth
                    ? 'bg-zinc-50/60 border-zinc-100 hover:bg-zinc-100 text-zinc-800'
                    : 'bg-zinc-50/20 border-transparent text-zinc-300 hover:bg-zinc-50'
                }`}
              >
                {/* Day number */}
                <div className="w-full flex items-center justify-between px-1">
                  <span
                    className={`text-xs font-bold ${
                      isSelected
                        ? 'text-white'
                        : cell.isToday
                        ? 'text-[#18453B]'
                        : cell.isCurrentMonth
                        ? 'text-zinc-700'
                        : 'text-zinc-300'
                    }`}
                  >
                    {cell.dayNumber}
                  </span>

                  {cell.isToday && !isSelected && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#18453B]" />
                  )}
                </div>

                {/* Task Indicators */}
                <div className="w-full flex items-center justify-center gap-1 mt-1">
                  {hasTasks && (
                    <div
                      className={`px-1.5 py-0.5 rounded-md text-[9px] font-extrabold flex items-center gap-0.5 max-w-full truncate ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : hasOverdue
                          ? 'bg-rose-100 text-rose-800'
                          : hasHighPri
                          ? 'bg-rose-50 text-rose-700'
                          : uncompletedCount === 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-zinc-200 text-zinc-700'
                      }`}
                    >
                      {hasHighPri && <Flame className="w-2.5 h-2.5 shrink-0 text-rose-500" />}
                      <span>{cell.tasks.length}</span>
                    </div>
                  )}
                </div>

                {/* Subtle category dot markers */}
                {hasTasks && !isSelected && (
                  <div className="flex items-center gap-0.5 mt-0.5">
                    {cell.tasks.slice(0, 3).map((t, idx) => (
                      <span
                        key={idx}
                        className={`w-1 h-1 rounded-full ${
                          t.completed
                            ? 'bg-zinc-300'
                            : t.category === 'homework'
                            ? 'bg-blue-500'
                            : t.category === 'project'
                            ? 'bg-purple-500'
                            : 'bg-emerald-500'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="pt-2 border-t border-zinc-100 flex flex-wrap items-center justify-between text-[10px] text-zinc-400 gap-2 px-1">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500" /> HW
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-purple-500" /> Projects
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Clubs
            </span>
          </div>
          <div className="flex items-center gap-1 font-medium text-zinc-500">
            <span>Tap any day to view assignments</span>
          </div>
        </div>
      </div>

      {/* Selected Day Agenda Section */}
      <div className="bg-white rounded-2xl border border-zinc-200/90 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#18453B]" />
            <div>
              <h3 className="text-sm font-bold text-zinc-900">
                {formattedSelectedDate}
              </h3>
              <span className="text-[11px] text-zinc-400 font-medium">
                {selectedDateTasks.length === 0
                  ? 'No assignments due'
                  : `${selectedDateTasks.length} assignment${selectedDateTasks.length > 1 ? 's' : ''} scheduled`}
              </span>
            </div>
          </div>

          <button
            id="cal-add-date-task-btn"
            onClick={() => onOpenCreateWizard()}
            className="text-xs font-bold text-[#18453B] hover:text-[#113129] flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-xl transition-all border border-emerald-200 active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" /> Add Task
          </button>
        </div>

        {/* List of Tasks for Selected Date */}
        {selectedDateTasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-200 p-6 text-center space-y-2">
            <CheckCircle2 className="w-7 h-7 text-zinc-300 mx-auto" />
            <p className="text-xs font-semibold text-zinc-600">
              No assignments due on this date
            </p>
            <button
              id="cal-empty-add-btn"
              onClick={() => onOpenCreateWizard()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#18453B] text-white hover:bg-[#12382f] shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" /> Add Assignment
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {selectedDateTasks.map((task, idx) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onTogglePin={onTogglePin}
                onChangePriority={onChangePriority}
                isFirstInList={idx === 0}
                isLastInList={idx === selectedDateTasks.length - 1}
              />
            ))}
          </div>
        )}
      </div>

      {/* No Due Date / Flexible Section */}
      {noDueDateTasks.length > 0 && (
        <div className="bg-white rounded-2xl border border-zinc-200/90 p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-zinc-100 text-zinc-600 flex items-center justify-center border border-zinc-200">
                <CalendarOff className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-zinc-800 uppercase tracking-wider">
                  No Due Date / Flexible ({noDueDateTasks.length})
                </h4>
                <span className="text-[10px] text-zinc-400">
                  Open-ended goals and study backlog
                </span>
              </div>
            </div>

            <button
              id="cal-toggle-no-date-btn"
              onClick={() => setShowNoDueDateSection(prev => !prev)}
              className="text-xs font-bold text-[#18453B] hover:underline"
            >
              {showNoDueDateSection ? 'Hide' : 'Show'}
            </button>
          </div>

          {showNoDueDateSection && (
            <div className="space-y-2 pt-1 border-t border-zinc-100">
              {noDueDateTasks.map((task, idx) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggleComplete={onToggleComplete}
                  onEdit={onEdit}
                  onTogglePin={onTogglePin}
                  onChangePriority={onChangePriority}
                  isFirstInList={idx === 0}
                  isLastInList={idx === noDueDateTasks.length - 1}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
