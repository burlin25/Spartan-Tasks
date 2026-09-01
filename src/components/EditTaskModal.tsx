import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Pencil,
  Check,
  Calendar,
  CalendarOff,
  Flame,
  AlertCircle,
  BookOpen,
  Rocket,
  Shield,
  HelpCircle,
  Trash2,
  Tag,
  Clock,
} from 'lucide-react';
import { Task, TaskCategory, TaskPriority } from '../types';
import { soundManager } from '../utils/sound';
import { loadTagHistory, saveTagToHistory } from '../utils/storage';

interface EditTaskModalProps {
  isOpen: boolean;
  task: Task | null;
  onClose: () => void;
  onSaveTask: (updatedTask: Task) => void;
  onDeleteTask?: (id: string) => void;
}

export const EditTaskModal: React.FC<EditTaskModalProps> = ({
  isOpen,
  task,
  onClose,
  onSaveTask,
  onDeleteTask,
}) => {
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<TaskCategory>('homework');
  const [courseTag, setCourseTag] = useState<string>('');
  const [hasDueDate, setHasDueDate] = useState<boolean>(true);
  const [dueDate, setDueDate] = useState<string>('');
  const [dueTime, setDueTime] = useState<string>('23:59');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [pinned, setPinned] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [tagHistory, setTagHistory] = useState<string[]>([]);

  const titleInputRef = useRef<HTMLInputElement>(null);

  // Initialize form state from task when opened
  useEffect(() => {
    if (isOpen && task) {
      setTitle(task.title || '');
      setCategory(task.category || 'homework');
      setCourseTag(task.courseOrClubTag || '');
      setHasDueDate(Boolean(task.dueDate));
      setDueDate(task.dueDate || new Date().toISOString().split('T')[0]);
      setDueTime(task.dueTime || '23:59');
      setPriority(task.priority || 'medium');
      setPinned(Boolean(task.pinned));
      setErrorMsg('');

      const history = loadTagHistory(task.category || 'homework');
      setTagHistory(history);

      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 150);
    }
  }, [isOpen, task]);

  // Update tag history when category changes
  const handleCategoryChange = (newCat: TaskCategory) => {
    soundManager.playStepSound();
    setCategory(newCat);
    const history = loadTagHistory(newCat);
    setTagHistory(history);
  };

  const getRelativeDateStr = (daysAhead: number): string => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().split('T')[0];
  };

  const getUpcomingFriday = (): string => {
    const d = new Date();
    const day = d.getDay();
    const diff = (5 - day + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
    return d.toISOString().split('T')[0];
  };

  const quickDatePresets = [
    { label: 'No Due Date', isNoDate: true, date: '', time: '' },
    { label: 'Today', isNoDate: false, date: getRelativeDateStr(0), time: '23:59' },
    { label: 'Tomorrow', isNoDate: false, date: getRelativeDateStr(1), time: '23:59' },
    { label: 'This Friday', isNoDate: false, date: getUpcomingFriday(), time: '23:59' },
    { label: 'Next Week', isNoDate: false, date: getRelativeDateStr(7), time: '23:59' },
  ];

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!task) return;

    if (!title.trim()) {
      setErrorMsg('Please enter an assignment title');
      return;
    }

    if (courseTag.trim()) {
      saveTagToHistory(category, courseTag.trim());
    }

    const updated: Task = {
      ...task,
      title: title.trim(),
      category,
      courseOrClubTag: courseTag.trim() || undefined,
      dueDate: hasDueDate && dueDate.trim() ? dueDate.trim() : undefined,
      dueTime: hasDueDate && dueTime.trim() ? dueTime.trim() : undefined,
      priority,
      pinned,
    };

    soundManager.playCreateSound();
    onSaveTask(updated);
    onClose();
  };

  const handleDelete = () => {
    if (!task || !onDeleteTask) return;
    soundManager.playDeleteSound();
    onDeleteTask(task.id);
    onClose();
  };

  if (!isOpen || !task) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.18 }}
          className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-zinc-200 overflow-hidden z-10 my-auto"
        >
          {/* Header */}
          <div className="bg-[#18453B] text-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
                <Pencil className="w-4 h-4 text-emerald-200" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black tracking-tight font-['Montserrat',sans-serif]">
                  Edit Assignment
                </h2>
                <p className="text-[11px] text-emerald-100 font-medium">
                  Update details, deadlines, priority, and tags
                </p>
              </div>
            </div>

            <button
              id="edit-modal-close-btn"
              onClick={onClose}
              className="p-2 rounded-xl text-emerald-100 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close edit modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSave} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
            {/* Title Input */}
            <div>
              <label htmlFor="edit-task-title" className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                Assignment Title <span className="text-rose-500">*</span>
              </label>
              <input
                ref={titleInputRef}
                id="edit-task-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="e.g., CSE 331 Homework 4"
                className="w-full bg-zinc-50 border border-zinc-200 focus:border-[#18453B] focus:bg-white text-zinc-900 font-bold text-sm rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#18453B]/20 transition-all shadow-xs"
              />
              {errorMsg && (
                <p className="text-xs text-rose-600 font-bold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errorMsg}
                </p>
              )}
            </div>

            {/* Category Selector */}
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-600 mb-1.5">
                Category
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'homework' as TaskCategory, label: 'HW', icon: BookOpen, activeColor: 'bg-blue-600 text-white border-blue-600' },
                  { id: 'project' as TaskCategory, label: 'Project', icon: Rocket, activeColor: 'bg-purple-600 text-white border-purple-600' },
                  { id: 'club' as TaskCategory, label: 'Club', icon: Shield, activeColor: 'bg-[#18453B] text-white border-[#18453B]' },
                  { id: 'general' as TaskCategory, label: 'General', icon: HelpCircle, activeColor: 'bg-zinc-800 text-white border-zinc-800' },
                ].map((cat) => {
                  const Icon = cat.icon;
                  const isSelected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      id={`edit-cat-${cat.id}`}
                      onClick={() => handleCategoryChange(cat.id)}
                      className={`p-2 rounded-xl border text-center font-bold text-xs transition-all flex flex-col items-center gap-1 ${
                        isSelected
                          ? `${cat.activeColor} shadow-sm scale-[1.02]`
                          : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:bg-zinc-100 hover:border-zinc-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Course / Club Tag with Recent Suggestions */}
            <div>
              <label htmlFor="edit-course-tag" className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                Course / Club Tag (Optional)
              </label>
              <div className="relative">
                <input
                  id="edit-course-tag"
                  type="text"
                  value={courseTag}
                  onChange={(e) => setCourseTag(e.target.value)}
                  placeholder="e.g., CSE 331, Econ Club, PHY 183"
                  className="w-full bg-zinc-50 border border-zinc-200 focus:border-[#18453B] focus:bg-white text-zinc-900 font-bold text-xs rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#18453B]/20 transition-all shadow-xs"
                />
              </div>
              {tagHistory.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Recent:</span>
                  {tagHistory.slice(0, 5).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        soundManager.playStepSound();
                        setCourseTag(t);
                      }}
                      className="px-2 py-0.5 rounded-lg bg-zinc-100 hover:bg-emerald-50 hover:text-[#18453B] text-zinc-600 text-[11px] font-semibold border border-zinc-200 transition-colors"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Due Date & Time Section */}
            <div className="space-y-2 pt-1 border-t border-zinc-100">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-600">
                Deadline & Due Date
              </label>

              {/* Quick Presets */}
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {quickDatePresets.map((preset) => {
                  const isSelected = preset.isNoDate ? !hasDueDate : hasDueDate && dueDate === preset.date;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      id={`edit-preset-date-${preset.label.toLowerCase().replace(/\s+/g, '-')}`}
                      onClick={() => {
                        soundManager.playStepSound();
                        if (preset.isNoDate) {
                          setHasDueDate(false);
                        } else {
                          setHasDueDate(true);
                          setDueDate(preset.date);
                          setDueTime(preset.time || '23:59');
                        }
                      }}
                      className={`p-2 rounded-xl border text-center font-bold text-[11px] transition-all flex flex-col items-center justify-center ${
                        isSelected
                          ? 'bg-[#18453B] text-white border-[#18453B] shadow-xs'
                          : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100 hover:border-zinc-300'
                      }`}
                    >
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Custom Date & Time Inputs */}
              <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 transition-opacity ${!hasDueDate ? 'opacity-50' : 'opacity-100'}`}>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="edit-due-date-custom" className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                      Date
                    </label>
                    {!hasDueDate && (
                      <button
                        type="button"
                        onClick={() => {
                          setHasDueDate(true);
                          setDueDate(new Date().toISOString().split('T')[0]);
                        }}
                        className="text-[10px] font-bold text-[#18453B] hover:underline"
                      >
                        Set Date
                      </button>
                    )}
                  </div>
                  <input
                    type="date"
                    id="edit-due-date-custom"
                    disabled={!hasDueDate}
                    value={hasDueDate ? dueDate : ''}
                    onChange={(e) => {
                      setHasDueDate(true);
                      setDueDate(e.target.value);
                    }}
                    className="w-full bg-zinc-50 border border-zinc-200 focus:border-[#18453B] text-zinc-900 font-bold text-xs rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#18453B]/20 shadow-xs disabled:bg-zinc-100 disabled:text-zinc-400"
                  />
                </div>

                <div>
                  <label htmlFor="edit-due-time-custom" className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                    Time (24h)
                  </label>
                  <input
                    type="text"
                    id="edit-due-time-custom"
                    value={hasDueDate ? dueTime : ''}
                    disabled={!hasDueDate}
                    onChange={(e) => {
                      setHasDueDate(true);
                      setDueTime(e.target.value);
                    }}
                    placeholder="23:59"
                    className="w-full bg-zinc-50 border border-zinc-200 focus:border-[#18453B] text-zinc-900 font-bold text-xs rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#18453B]/20 shadow-xs disabled:bg-zinc-100 disabled:text-zinc-400"
                  />
                </div>
              </div>
            </div>

            {/* Priority Selection */}
            <div className="space-y-1.5 pt-1 border-t border-zinc-100">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-600">
                Priority Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'low' as TaskPriority, label: 'Low', color: 'hover:border-zinc-400', active: 'bg-zinc-800 text-white border-zinc-800' },
                  { id: 'medium' as TaskPriority, label: 'Medium', color: 'hover:border-amber-400', active: 'bg-amber-600 text-white border-amber-600' },
                  { id: 'high' as TaskPriority, label: 'High', color: 'hover:border-rose-400', active: 'bg-rose-600 text-white border-rose-600' },
                ].map((pri) => {
                  const isSelected = priority === pri.id;
                  return (
                    <button
                      key={pri.id}
                      type="button"
                      id={`edit-pri-${pri.id}`}
                      onClick={() => {
                        soundManager.playStepSound();
                        setPriority(pri.id);
                      }}
                      className={`p-2.5 rounded-xl border text-center font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1 ${
                        isSelected
                          ? `${pri.active} shadow-sm scale-[1.02]`
                          : `bg-zinc-50 text-zinc-700 border-zinc-200 ${pri.color}`
                      }`}
                    >
                      {pri.id === 'high' && <Flame className="w-3.5 h-3.5" />}
                      <span>{pri.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </form>

          {/* Footer Actions */}
          <div className="p-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between gap-2">
            {onDeleteTask ? (
              <button
                type="button"
                id="edit-delete-task-btn"
                onClick={handleDelete}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 rounded-xl transition-all active:scale-95"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                id="edit-cancel-btn"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-zinc-600 hover:bg-zinc-200/80 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                id="edit-save-btn"
                onClick={() => handleSave()}
                className="flex items-center gap-1.5 px-5 py-2 text-xs font-black bg-[#18453B] hover:bg-[#12382f] text-white rounded-xl shadow-md transition-all active:scale-95"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                Save Changes
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
