import React, { useState } from 'react';
import { Check, Calendar, Pin, Trash2, BookOpen, Rocket, Shield, HelpCircle, Flame, Clock, AlertTriangle } from 'lucide-react';
import { Task, TaskPriority, TaskCategory } from '../types';
import { soundManager } from '../utils/sound';
import confetti from 'canvas-confetti';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onTogglePin?: (id: string) => void;
  onChangePriority?: (id: string, priority: TaskPriority) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggleComplete,
  onDelete,
  onTogglePin,
  onChangePriority,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showPriorityMenu, setShowPriorityMenu] = useState(false);

  // Category Icon & Styling
  const getCategoryDetails = (category: TaskCategory) => {
    switch (category) {
      case 'homework':
        return { label: 'Homework', icon: BookOpen, bg: 'bg-blue-50 text-blue-700 border-blue-200' };
      case 'project':
        return { label: 'Project', icon: Rocket, bg: 'bg-purple-50 text-purple-700 border-purple-200' };
      case 'club':
        return { label: 'Club', icon: Shield, bg: 'bg-emerald-50 text-[#18453B] border-emerald-200' };
      default:
        return { label: 'General', icon: HelpCircle, bg: 'bg-zinc-100 text-zinc-700 border-zinc-200' };
    }
  };

  const catDetails = getCategoryDetails(task.category);
  const CatIcon = catDetails.icon;

  // Due date relative calculations
  const getDueStatus = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    const target = dateStr;

    const todayDate = new Date(today);
    const targetDate = new Date(target);
    const diffDays = Math.round((targetDate.getTime() - todayDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { text: `${Math.abs(diffDays)}d overdue`, isOverdue: true, badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 font-bold' };
    } else if (diffDays === 0) {
      return { text: 'Due Today', isOverdue: false, badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 font-bold' };
    } else if (diffDays === 1) {
      return { text: 'Tomorrow', isOverdue: false, badgeClass: 'bg-emerald-50 text-[#18453B] border-emerald-200 font-medium' };
    } else if (diffDays <= 7) {
      return { text: `In ${diffDays} days`, isOverdue: false, badgeClass: 'bg-zinc-100 text-zinc-700 border-zinc-200' };
    } else {
      return { text: dateStr, isOverdue: false, badgeClass: 'bg-zinc-100 text-zinc-600 border-zinc-200' };
    }
  };

  const dueStatus = getDueStatus(task.dueDate);

  // Trigger sound and confetti on complete
  const handleCheck = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!task.completed) {
      soundManager.playCompleteSound();
      // Spartan green, gold, and white confetti burst!
      confetti({
        particleCount: 35,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#18453B', '#4ADE80', '#D4AF37', '#FFFFFF'],
        disableForReducedMotion: true,
      });
    } else {
      soundManager.playUncheckSound();
    }
    onToggleComplete(task.id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDeleting(true);
    soundManager.playDeleteSound();
    setTimeout(() => {
      onDelete(task.id);
    }, 180);
  };

  const cyclePriority = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onChangePriority) return;
    const nextPri: Record<TaskPriority, TaskPriority> = {
      high: 'medium',
      medium: 'low',
      low: 'high',
    };
    soundManager.playStepSound();
    onChangePriority(task.id, nextPri[task.priority]);
  };

  return (
    <div
      id={`task-item-${task.id}`}
      className={`group relative rounded-2xl p-4 transition-all duration-200 border ${
        task.completed
          ? 'bg-zinc-100/70 border-zinc-200/60 opacity-60'
          : task.pinned
          ? 'bg-white border-zinc-300 border-l-4 border-l-[#18453B] shadow-sm'
          : 'bg-white border-zinc-200/80 hover:border-zinc-300 shadow-sm'
      } ${isDeleting ? 'scale-95 opacity-0' : 'scale-100'}`}
    >
      {/* Pinned Ribbon */}
      {task.pinned && !task.completed && (
        <div className="absolute top-0 right-6 bg-[#18453B] text-white text-[9px] font-bold uppercase px-2 py-0.5 rounded-b-md shadow-xs">
          Pinned
        </div>
      )}

      <div className="flex items-start gap-3.5">
        {/* Satisfying Spartan Checkbox */}
        <button
          id={`check-task-${task.id}`}
          onClick={handleCheck}
          aria-label={task.completed ? 'Mark task incomplete' : 'Complete task'}
          className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-xl border-2 flex items-center justify-center transition-all duration-200 active:scale-90 ${
            task.completed
              ? 'bg-[#18453B] border-[#18453B] text-white'
              : 'border-zinc-300 hover:border-[#18453B] bg-white hover:bg-emerald-50/40'
          }`}
        >
          {task.completed && <Check className="w-4 h-4 stroke-[3]" />}
        </button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`text-sm sm:text-base font-bold leading-snug break-words ${
                task.completed ? 'line-through text-zinc-400' : 'text-zinc-900'
              }`}
            >
              {task.title}
            </h3>

            {/* Action Buttons (Pin, Delete) */}
            <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
              {onTogglePin && !task.completed && (
                <button
                  id={`pin-task-${task.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    soundManager.playStepSound();
                    onTogglePin(task.id);
                  }}
                  className={`p-1.5 rounded-lg text-xs transition-colors ${
                    task.pinned ? 'text-[#18453B] bg-emerald-50' : 'text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100'
                  }`}
                  title={task.pinned ? 'Unpin' : 'Pin to top'}
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                id={`delete-task-${task.id}`}
                onClick={handleDelete}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Delete task"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Tags & Metadata Badges */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            {/* Category Tag */}
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-semibold border ${catDetails.bg}`}
            >
              <CatIcon className="w-3 h-3" />
              {task.courseOrClubTag || catDetails.label}
            </span>

            {/* Priority Badge (Clickable to cycle priority!) */}
            <button
              id={`priority-badge-${task.id}`}
              onClick={cyclePriority}
              title="Click to toggle priority"
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all active:scale-95 ${
                task.priority === 'high'
                  ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  : task.priority === 'medium'
                  ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                  : 'bg-zinc-100 text-zinc-600 border-zinc-200 hover:bg-zinc-200'
              }`}
            >
              {task.priority === 'high' && <Flame className="w-3 h-3 text-rose-500" />}
              {task.priority}
            </button>

            {/* Due Date Badge */}
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] border ${dueStatus.badgeClass}`}
            >
              <Calendar className="w-3 h-3" />
              {dueStatus.text}
              {task.dueTime && <span className="opacity-80 font-normal">@{task.dueTime}</span>}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
