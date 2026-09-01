import React, { useState, useRef } from 'react';
import { Check, Calendar, CalendarOff, Pin, GripVertical, BookOpen, Rocket, Shield, HelpCircle, Flame, ChevronUp, ChevronDown, Pencil } from 'lucide-react';
import { Task, TaskPriority, TaskCategory } from '../types';
import { soundManager } from '../utils/sound';
import confetti from 'canvas-confetti';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (id: string) => void;
  onTogglePin?: (id: string) => void;
  onChangePriority?: (id: string, priority: TaskPriority) => void;
  onDragStartItem?: (id: string) => void;
  onDragOverItem?: (id: string) => void;
  onDragEndItem?: () => void;
  onDropItem?: (sourceId: string, targetId: string) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  isFirstInList?: boolean;
  isLastInList?: boolean;
  isBeingDragged?: boolean;
  isDragTarget?: boolean;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggleComplete,
  onEdit,
  onTogglePin,
  onChangePriority,
  onDragStartItem,
  onDragOverItem,
  onDragEndItem,
  onDropItem,
  onMoveUp,
  onMoveDown,
  isFirstInList = false,
  isLastInList = false,
  isBeingDragged = false,
  isDragTarget = false,
}) => {
  const [isLocalDragOver, setIsLocalDragOver] = useState(false);
  const [showMobileReorder, setShowMobileReorder] = useState(false);
  const touchCurrentTargetRef = useRef<string | null>(null);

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
  const getDueStatus = (dateStr?: string) => {
    if (!dateStr) {
      return { text: 'No Due Date', isOverdue: false, badgeClass: 'bg-zinc-100 text-zinc-500 border-zinc-200' };
    }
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

  // Desktop Drag and Drop Event Handlers
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
    if (onDragStartItem) {
      onDragStartItem(task.id);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isLocalDragOver) {
      setIsLocalDragOver(true);
      if (onDragOverItem) {
        onDragOverItem(task.id);
      }
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsLocalDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsLocalDragOver(false);
    const sourceId = e.dataTransfer.getData('text/plain');
    if (sourceId && onDropItem && sourceId !== task.id) {
      soundManager.playStepSound();
      onDropItem(sourceId, task.id);
    }
  };

  const handleDragEnd = () => {
    setIsLocalDragOver(false);
    if (onDragEndItem) {
      onDragEndItem();
    }
  };

  // Mobile / iOS Safari Touch Drag Event Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (task.completed) return;
    touchCurrentTargetRef.current = null;
    if (onDragStartItem) {
      onDragStartItem(task.id);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (task.completed) return;
    const touch = e.touches[0];
    if (!touch) return;

    // Find element under finger on iOS
    const element = document.elementFromPoint(touch.clientX, touch.clientY);
    const targetCard = element?.closest('[id^="task-item-"]');
    if (targetCard) {
      const targetId = targetCard.id.replace('task-item-', '');
      if (targetId && targetId !== task.id) {
        touchCurrentTargetRef.current = targetId;
        if (onDragOverItem) {
          onDragOverItem(targetId);
        }
      }
    }
  };

  const handleTouchEnd = () => {
    if (task.completed) return;
    const targetId = touchCurrentTargetRef.current;
    if (targetId && onDropItem && targetId !== task.id) {
      soundManager.playStepSound();
      onDropItem(task.id, targetId);
    }
    touchCurrentTargetRef.current = null;
    if (onDragEndItem) {
      onDragEndItem();
    }
  };

  return (
    <div
      id={`task-item-${task.id}`}
      draggable={!task.completed}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onDragEnd={handleDragEnd}
      className={`group relative rounded-2xl p-4 transition-all duration-150 border ${
        isBeingDragged
          ? 'opacity-40 border-dashed border-[#18453B] bg-emerald-50/50 shadow-inner'
          : isDragTarget || isLocalDragOver
          ? 'border-2 border-[#18453B] bg-emerald-50/60 shadow-md translate-y-[-2px]'
          : task.completed
          ? 'bg-zinc-100/80 border-zinc-200 opacity-60'
          : task.pinned
          ? 'bg-white border-zinc-300 border-l-4 border-l-[#18453B] shadow-sm'
          : 'bg-white border-zinc-200 hover:border-zinc-300 shadow-sm'
      }`}
    >
      {/* Drag Drop Insertion Indicator Bar */}
      {(isDragTarget || isLocalDragOver) && (
        <div className="absolute -top-1 left-2 right-2 h-1 bg-[#18453B] rounded-full animate-pulse pointer-events-none" />
      )}

      {/* Pinned Ribbon */}
      {task.pinned && !task.completed && (
        <div className="absolute top-0 right-10 bg-[#18453B] text-white text-[9px] font-bold uppercase px-2 py-0.5 rounded-b-md shadow-xs">
          Pinned
        </div>
      )}

      <div className="flex items-start gap-3.5">
        {/* Checkbox */}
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

            {/* Top Right Action Controls: Pencil Edit, Pin, Drag Handle */}
            <div className="flex items-center gap-1 shrink-0 relative">
              {onEdit && (
                <button
                  id={`edit-task-${task.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    soundManager.playStepSound();
                    onEdit(task);
                  }}
                  className="p-1.5 rounded-lg text-xs text-zinc-400 hover:text-[#18453B] hover:bg-emerald-50 active:bg-emerald-100 transition-colors opacity-90 sm:opacity-0 group-hover:opacity-100"
                  title="Edit assignment details"
                  aria-label="Edit assignment"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}

              {onTogglePin && !task.completed && (
                <button
                  id={`pin-task-${task.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    soundManager.playStepSound();
                    onTogglePin(task.id);
                  }}
                  className={`p-1.5 rounded-lg text-xs transition-colors opacity-90 sm:opacity-0 group-hover:opacity-100 ${
                    task.pinned ? 'text-[#18453B] bg-emerald-50' : 'text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100'
                  }`}
                  title={task.pinned ? 'Unpin' : 'Pin to top'}
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
              )}

              {/* iOS Touch-Ready Drag Handle & Quick Reorder */}
              {!task.completed && (
                <div className="relative flex items-center">
                  <button
                    id={`drag-task-${task.id}`}
                    type="button"
                    aria-label="Drag or tap to reorder"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMobileReorder(prev => !prev);
                    }}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    onTouchCancel={handleTouchEnd}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-[#18453B] active:text-[#18453B] hover:bg-emerald-50 active:bg-emerald-100 cursor-grab active:cursor-grabbing transition-colors select-none touch-none"
                    title="Drag on screen or tap for quick move buttons"
                  >
                    <GripVertical className="w-4 h-4" />
                  </button>

                  {/* Mobile Quick Reorder Dropdown (appears on tap for instant one-touch ordering on phones) */}
                  {showMobileReorder && (
                    <div
                      className="absolute right-0 top-8 z-30 bg-white border border-zinc-200 rounded-xl shadow-lg p-1 flex items-center gap-1 animate-in fade-in zoom-in-95 duration-150"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {onMoveUp && !isFirstInList && (
                        <button
                          id={`move-up-task-${task.id}`}
                          onClick={() => {
                            onMoveUp(task.id);
                            setShowMobileReorder(false);
                          }}
                          className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-zinc-700 hover:text-[#18453B] hover:bg-emerald-50 active:bg-emerald-100 rounded-lg transition-colors"
                          title="Move Up"
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                          Up
                        </button>
                      )}
                      {onMoveDown && !isLastInList && (
                        <button
                          id={`move-down-task-${task.id}`}
                          onClick={() => {
                            onMoveDown(task.id);
                            setShowMobileReorder(false);
                          }}
                          className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-zinc-700 hover:text-[#18453B] hover:bg-emerald-50 active:bg-emerald-100 rounded-lg transition-colors"
                          title="Move Down"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                          Down
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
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

            {/* Priority Badge (Clickable to cycle priority) */}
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
              {task.dueDate ? <Calendar className="w-3 h-3" /> : <CalendarOff className="w-3 h-3" />}
              {dueStatus.text}
              {task.dueTime && <span className="opacity-80 font-normal">@{task.dueTime}</span>}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
