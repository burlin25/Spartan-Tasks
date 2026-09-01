import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowLeft, ArrowRight, Check, Calendar, CalendarOff, Flame, AlertCircle, BookOpen, Rocket, Shield, HelpCircle, History } from 'lucide-react';
import { Task, TaskCategory, TaskPriority } from '../types';
import { soundManager } from '../utils/sound';
import { loadTagHistory, saveTagToHistory } from '../utils/storage';
import confetti from 'canvas-confetti';

interface FullscreenTaskCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => void;
  initialCategory?: TaskCategory;
}

export const FullscreenTaskCreator: React.FC<FullscreenTaskCreatorProps> = ({
  isOpen,
  onClose,
  onAddTask,
  initialCategory = 'homework',
}) => {
  // Step state (1 to 4)
  const [step, setStep] = useState<number>(1);
  const [direction, setDirection] = useState<number>(1);

  // Task form state
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<TaskCategory>(initialCategory);
  const [courseTag, setCourseTag] = useState<string>('');
  const [hasDueDate, setHasDueDate] = useState<boolean>(true);
  const [dueDate, setDueDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [dueTime, setDueTime] = useState<string>('23:59');
  const [priority, setPriority] = useState<TaskPriority>('medium');

  // Tag history for selected category (starts completely blank)
  const [tagHistory, setTagHistory] = useState<string[]>([]);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const tagInputRef = useRef<HTMLInputElement>(null);

  // Reset or focus on open
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setTitle('');
      setCategory(initialCategory || 'homework');
      setCourseTag('');
      setHasDueDate(true);
      setDueDate(new Date().toISOString().split('T')[0]);
      setDueTime('23:59');
      setPriority('medium');
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 250);
    }
  }, [isOpen, initialCategory]);

  // Load tag history whenever category or step changes
  useEffect(() => {
    if (isOpen && step === 3) {
      const history = loadTagHistory(category);
      setTagHistory(history);
      setTimeout(() => {
        tagInputRef.current?.focus();
      }, 250);
    }
  }, [isOpen, step, category]);

  if (!isOpen) return null;

  // Helper date generators
  const getRelativeDateStr = (daysAhead: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().split('T')[0];
  };

  const getUpcomingFriday = () => {
    const d = new Date();
    const day = d.getDay(); // 0 is Sun, 5 is Fri
    const diff = (5 - day + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
    return d.toISOString().split('T')[0];
  };

  const getUpcomingSunday = () => {
    const d = new Date();
    const day = d.getDay(); // 0 is Sun
    const diff = (7 - day) % 7 || 7;
    d.setDate(d.getDate() + diff);
    return d.toISOString().split('T')[0];
  };

  const quickDatePresets = [
    { label: 'No Due Date', isNoDate: true, date: '', time: '' },
    { label: 'Today', isNoDate: false, date: getRelativeDateStr(0), time: '23:59' },
    { label: 'Tomorrow', isNoDate: false, date: getRelativeDateStr(1), time: '23:59' },
    { label: 'This Friday', isNoDate: false, date: getUpcomingFriday(), time: '23:59' },
    { label: 'Sunday Night', isNoDate: false, date: getUpcomingSunday(), time: '23:59' },
    { label: 'Next Week', isNoDate: false, date: getRelativeDateStr(7), time: '23:59' },
  ];

  const handleNext = () => {
    if (step === 1 && !title.trim()) return;

    soundManager.playStepSound();
    if (step < 4) {
      setDirection(1);
      setStep(prev => prev + 1);
    } else {
      // Finalize creation
      soundManager.playCreateSound();
      confetti({
        particleCount: 40,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#18453B', '#4ADE80', '#D4AF37'],
      });

      // Save tag to history if provided
      if (courseTag.trim()) {
        saveTagToHistory(category, courseTag.trim());
      }

      onAddTask({
        title: title.trim(),
        courseOrClubTag: courseTag.trim() || undefined,
        dueDate: hasDueDate && dueDate.trim() ? dueDate.trim() : undefined,
        dueTime: hasDueDate && dueTime.trim() ? dueTime.trim() : undefined,
        priority,
        category,
      });
      onClose();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      soundManager.playStepSound();
      setDirection(-1);
      setStep(prev => prev - 1);
    }
  };

  // Keyboard shortcut: Enter goes to next step
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleNext();
    }
  };

  const slideVariants = {
    enter: (d: number) => ({
      x: d > 0 ? 80 : -80,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.25, ease: 'easeOut' },
    },
    exit: (d: number) => ({
      x: d > 0 ? -80 : 80,
      opacity: 0,
      transition: { duration: 0.18, ease: 'easeIn' },
    }),
  };

  // Step 3 dynamic labels based on category
  const getSpecificStepInfo = () => {
    switch (category) {
      case 'homework':
        return {
          stepBadge: 'Class / Course',
          title: 'Which class is this for?',
          description: 'Enter the course code or class name.',
          placeholder: 'e.g. CSE 331, MTH 234',
          historyLabel: 'Recent Classes',
        };
      case 'club':
        return {
          stepBadge: 'Club / Organization',
          title: 'Which club is this for?',
          description: 'Enter the student organization or club name.',
          placeholder: 'e.g. Spartan Hackers, Formula SAE',
          historyLabel: 'Recent Clubs',
        };
      case 'project':
        return {
          stepBadge: 'Project / Team',
          title: 'Which project is this for?',
          description: 'Enter the project name or team.',
          placeholder: 'e.g. Capstone Design, Aero Sim',
          historyLabel: 'Recent Projects',
        };
      case 'other':
      default:
        return {
          stepBadge: 'Category / Tag',
          title: 'What is this for?',
          description: 'Enter an optional label or leave blank to continue.',
          placeholder: 'e.g. Personal, Campus, Errands',
          historyLabel: 'Recent Tags',
        };
    }
  };

  const specificInfo = getSpecificStepInfo();

  return (
    <div
      id="fullscreen-task-creator"
      className="fixed inset-0 z-50 bg-[#f8faf9] text-zinc-900 flex flex-col justify-between overflow-hidden"
    >
      {/* Top Header: Progress Bar & Exit */}
      <div className="relative z-10 p-5 sm:p-6 max-w-xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#18453B]">
            Step {step} of 4
          </span>
          <div className="w-28 sm:w-36 h-2 bg-zinc-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#18453B] transition-all duration-300 rounded-full"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        <button
          id="close-wizard-btn"
          onClick={() => {
            soundManager.playStepSound();
            onClose();
          }}
          className="p-2 rounded-2xl bg-zinc-200/80 hover:bg-zinc-300 text-zinc-600 hover:text-zinc-900 transition-all"
          title="Cancel"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Center Question Area with Dynamic Slides */}
      <div className="relative z-10 flex-1 flex flex-col justify-center max-w-xl w-full mx-auto px-6 py-4 overflow-y-auto">
        <AnimatePresence mode="wait" custom={direction}>
          {/* STEP 1: Name of the assignment / task */}
          {step === 1 && (
            <motion.div
              key="step-1"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-6"
            >
              <div className="space-y-2">
                <span className="text-[#18453B] text-xs font-bold tracking-wider uppercase">
                  Assignment Name
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight font-['Montserrat',sans-serif] leading-tight">
                  What is the name of the assignment?
                </h2>
                <p className="text-sm text-zinc-500">
                  Enter the name or brief description of what you need to get done.
                </p>
              </div>

              {/* Text Input */}
              <div className="relative">
                <input
                  ref={titleInputRef}
                  type="text"
                  id="wizard-task-title-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="e.g. Homework 4: Graph Algorithms"
                  className="w-full bg-white border-2 border-zinc-300 focus:border-[#18453B] text-zinc-900 text-lg sm:text-xl font-bold rounded-2xl p-4 sm:p-5 focus:outline-none focus:ring-4 focus:ring-[#18453B]/10 shadow-xs placeholder:text-zinc-400 transition-all"
                  autoFocus
                />
              </div>
            </motion.div>
          )}

          {/* STEP 2: Category Selection (Class, Club, Project, Other) */}
          {step === 2 && (
            <motion.div
              key="step-2"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-6"
            >
              <div className="space-y-2">
                <span className="text-[#18453B] text-xs font-bold tracking-wider uppercase">
                  Category
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight font-['Montserrat',sans-serif] leading-tight">
                  What is this for?
                </h2>
                <p className="text-sm text-zinc-500">
                  Choose whether this is for a class, a club, a project, or personal.
                </p>
              </div>

              {/* Category Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* HOMEWORK / CLASS */}
                <button
                  type="button"
                  id="wizard-cat-homework"
                  onClick={() => {
                    soundManager.playStepSound();
                    setCategory('homework');
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${
                    category === 'homework'
                      ? 'bg-blue-50 border-blue-400 text-blue-950 ring-2 ring-blue-300 shadow-xs'
                      : 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50 shadow-xs'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-zinc-900">📚 Class / Homework</div>
                    <div className="text-[11px] text-zinc-500">Coursework, quizzes, exams, labs</div>
                  </div>
                </button>

                {/* CLUB / STUDENT ORG */}
                <button
                  type="button"
                  id="wizard-cat-club"
                  onClick={() => {
                    soundManager.playStepSound();
                    setCategory('club');
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${
                    category === 'club'
                      ? 'bg-emerald-50 border-[#18453B] text-zinc-900 ring-2 ring-[#18453B]/30 shadow-xs'
                      : 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50 shadow-xs'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#18453B] flex items-center justify-center font-bold">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-zinc-900">⚔️ Club / Organization</div>
                    <div className="text-[11px] text-zinc-500">Student orgs, meetings, intramurals</div>
                  </div>
                </button>

                {/* PROJECT */}
                <button
                  type="button"
                  id="wizard-cat-project"
                  onClick={() => {
                    soundManager.playStepSound();
                    setCategory('project');
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${
                    category === 'project'
                      ? 'bg-purple-50 border-purple-400 text-purple-950 ring-2 ring-purple-300 shadow-xs'
                      : 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50 shadow-xs'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
                    <Rocket className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-zinc-900">🚀 Project</div>
                    <div className="text-[11px] text-zinc-500">Team builds, capstones, research</div>
                  </div>
                </button>

                {/* OTHER / PERSONAL */}
                <button
                  type="button"
                  id="wizard-cat-other"
                  onClick={() => {
                    soundManager.playStepSound();
                    setCategory('other');
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${
                    category === 'other'
                      ? 'bg-zinc-100 border-zinc-400 text-zinc-900 ring-2 ring-zinc-300 shadow-xs'
                      : 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50 shadow-xs'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-zinc-100 text-zinc-600 flex items-center justify-center font-bold">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-zinc-900">🟢 Other / Personal</div>
                    <div className="text-[11px] text-zinc-500">Campus errands & daily life</div>
                  </div>
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Specific Class / Club / Project Name with Blank-Start History */}
          {step === 3 && (
            <motion.div
              key="step-3"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-6"
            >
              <div className="space-y-2">
                <span className="text-[#18453B] text-xs font-bold tracking-wider uppercase">
                  {specificInfo.stepBadge}
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight font-['Montserrat',sans-serif] leading-tight">
                  {specificInfo.title}
                </h2>
                <p className="text-sm text-zinc-500">
                  {specificInfo.description}
                </p>
              </div>

              {/* Specific Name Input */}
              <div className="relative">
                <input
                  ref={tagInputRef}
                  type="text"
                  id="wizard-specific-tag-input"
                  value={courseTag}
                  onChange={(e) => setCourseTag(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={specificInfo.placeholder}
                  className="w-full bg-white border-2 border-zinc-300 focus:border-[#18453B] text-zinc-900 text-lg sm:text-xl font-bold rounded-2xl p-4 sm:p-5 focus:outline-none focus:ring-4 focus:ring-[#18453B]/10 shadow-xs placeholder:text-zinc-400 transition-all"
                  autoFocus
                />
              </div>

              {/* Previous History Chips (starts completely empty, remembers what user enters) */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                  <History className="w-3.5 h-3.5" />
                  {specificInfo.historyLabel}
                </div>

                {tagHistory.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {tagHistory.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          soundManager.playStepSound();
                          setCourseTag(item);
                        }}
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${
                          courseTag.toLowerCase() === item.toLowerCase()
                            ? 'bg-[#18453B] text-white border-[#18453B] shadow-xs'
                            : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 shadow-xs'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-400 italic">
                    No previous entries yet. As you enter items, they will appear here for one-tap selection.
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {/* STEP 4: Due Date and Priority */}
          {step === 4 && (
            <motion.div
              key="step-4"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-5"
            >
              <div className="space-y-1.5">
                <span className="text-[#18453B] text-xs font-bold tracking-wider uppercase">
                  Deadline & Priority
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight font-['Montserrat',sans-serif] leading-tight">
                  When is it due?
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500">
                  Select a quick deadline preset or pick a custom date and time.
                </p>
              </div>

              {/* Quick Presets */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {quickDatePresets.map((preset) => {
                  const isSelected = preset.isNoDate ? !hasDueDate : hasDueDate && dueDate === preset.date;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      id={`preset-date-${preset.label.toLowerCase().replace(/\s+/g, '-')}`}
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
                      className={`p-3 rounded-2xl border text-left font-bold transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'bg-[#18453B] text-white border-[#18453B] shadow-xs ring-2 ring-[#18453B]/20'
                          : 'bg-white text-zinc-800 border-zinc-200/80 hover:bg-zinc-50 hover:border-zinc-300 shadow-xs'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {preset.isNoDate && <CalendarOff className="w-3.5 h-3.5" />}
                        <span className="text-xs font-bold">{preset.label}</span>
                      </div>
                      <span className={`text-[10px] mt-0.5 font-normal ${isSelected ? 'text-emerald-100' : 'text-zinc-400'}`}>
                        {preset.isNoDate ? 'Flexible / Someday' : preset.date}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Custom Date & Time Inputs */}
              <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 transition-opacity ${!hasDueDate ? 'opacity-50' : 'opacity-100'}`}>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="wizard-due-date-custom" className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                      Custom Date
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
                    id="wizard-due-date-custom"
                    value={dueDate}
                    disabled={!hasDueDate}
                    onChange={(e) => {
                      setHasDueDate(true);
                      setDueDate(e.target.value);
                    }}
                    className="w-full bg-white border border-zinc-200 focus:border-[#18453B] text-zinc-900 font-bold text-xs rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#18453B]/20 shadow-xs disabled:bg-zinc-100 disabled:text-zinc-400"
                  />
                </div>

                <div>
                  <label htmlFor="wizard-due-time-custom" className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                    Time (e.g. 11:59 PM)
                  </label>
                  <input
                    type="text"
                    id="wizard-due-time-custom"
                    value={dueTime}
                    disabled={!hasDueDate}
                    onChange={(e) => {
                      setHasDueDate(true);
                      setDueTime(e.target.value);
                    }}
                    placeholder="23:59"
                    className="w-full bg-white border border-zinc-200 focus:border-[#18453B] text-zinc-900 font-bold text-xs rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#18453B]/20 shadow-xs disabled:bg-zinc-100 disabled:text-zinc-400"
                  />
                </div>
              </div>

              {!hasDueDate && (
                <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-2.5 flex items-center gap-2 text-xs text-[#18453B] font-medium">
                  <CalendarOff className="w-4 h-4 shrink-0" />
                  <span>No deadline set — this task will be kept in your task list without countdown alerts.</span>
                </div>
              )}

              {/* Priority Selection */}
              <div className="space-y-1.5 pt-1">
                <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                  Priority Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {/* High */}
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playStepSound();
                      setPriority('high');
                    }}
                    className={`p-2.5 rounded-xl border text-center font-bold text-xs transition-all flex flex-col items-center gap-1 ${
                      priority === 'high'
                        ? 'bg-rose-50 border-rose-400 text-rose-900 ring-2 ring-rose-300'
                        : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    <Flame className="w-4 h-4 text-rose-600" />
                    <span>High (Urgent)</span>
                  </button>

                  {/* Medium */}
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playStepSound();
                      setPriority('medium');
                    }}
                    className={`p-2.5 rounded-xl border text-center font-bold text-xs transition-all flex flex-col items-center gap-1 ${
                      priority === 'medium'
                        ? 'bg-amber-50 border-amber-400 text-amber-900 ring-2 ring-amber-300'
                        : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>Medium (Normal)</span>
                  </button>

                  {/* Low */}
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playStepSound();
                      setPriority('low');
                    }}
                    className={`p-2.5 rounded-xl border text-center font-bold text-xs transition-all flex flex-col items-center gap-1 ${
                      priority === 'low'
                        ? 'bg-emerald-50 border-[#18453B] text-zinc-900 ring-2 ring-[#18453B]/30'
                        : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    <Check className="w-4 h-4 text-[#18453B]" />
                    <span>Low (Flexible)</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Controls */}
      <div className="relative z-10 p-5 sm:p-6 max-w-xl w-full mx-auto border-t border-zinc-200 bg-white/80 backdrop-blur-xs flex items-center justify-between gap-3">
        {step > 1 ? (
          <button
            type="button"
            id="wizard-back-btn"
            onClick={handleBack}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-sm font-bold transition-all active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        ) : (
          <div />
        )}

        <button
          type="button"
          id="wizard-next-btn"
          onClick={handleNext}
          disabled={step === 1 && !title.trim()}
          className={`flex items-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-bold tracking-wide shadow-xs transition-all active:scale-95 ${
            step === 1 && !title.trim()
              ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
              : 'bg-[#18453B] hover:bg-[#12382f] text-white shadow-xs'
          }`}
        >
          {step === 4 ? (
            <>
              <Check className="w-4 h-4 stroke-[3]" />
              Create Task
            </>
          ) : (
            <>
              Next
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
