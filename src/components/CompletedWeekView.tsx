import React from 'react';
import { CheckCircle2, RotateCcw, Trash2, Trophy, Sparkles, Calendar, BookOpen, Rocket, Shield, HelpCircle } from 'lucide-react';
import { Task } from '../types';
import { isCompletedThisWeek } from '../utils/storage';
import { soundManager } from '../utils/sound';

interface CompletedWeekViewProps {
  tasks: Task[];
  onUncheckTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onClearCompletedHistory: () => void;
  onCelebrate: () => void;
}

export const CompletedWeekView: React.FC<CompletedWeekViewProps> = ({
  tasks,
  onUncheckTask,
  onDeleteTask,
  onClearCompletedHistory,
  onCelebrate,
}) => {
  const completedThisWeek = tasks.filter(t => t.completed && isCompletedThisWeek(t.completedAt));
  const otherCompleted = tasks.filter(t => t.completed && !isCompletedThisWeek(t.completedAt));

  const formatCompletionDate = (isoStr?: string) => {
    if (!isoStr) return 'Recently';
    const d = new Date(isoStr);
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getCategoryIcon = (category: Task['category']) => {
    switch (category) {
      case 'homework': return <BookOpen className="w-3.5 h-3.5 text-blue-600" />;
      case 'project': return <Rocket className="w-3.5 h-3.5 text-purple-600" />;
      case 'club': return <Shield className="w-3.5 h-3.5 text-[#18453B]" />;
      default: return <HelpCircle className="w-3.5 h-3.5 text-zinc-500" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Weekly Accomplishment Header Card */}
      <div className="rounded-3xl bg-[#18453B] p-5 sm:p-6 text-white shadow-xs border border-[#13362E] text-center relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-white/10 text-emerald-100 mx-auto flex items-center justify-center border border-white/20">
            <Trophy className="w-5 h-5 text-amber-300" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black font-['Montserrat',sans-serif]">
            Completed This Week
          </h3>
          <p className="text-xs text-emerald-100/90 max-w-sm mx-auto">
            You've completed <strong className="text-white text-sm">{completedThisWeek.length} {completedThisWeek.length === 1 ? 'task' : 'tasks'}</strong> this week.
          </p>

          <div className="pt-2 flex items-center justify-center gap-2">
            <button
              id="spartan-cheer-btn-week"
              onClick={() => {
                soundManager.playVictoryFanfare();
                onCelebrate();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white text-[#18453B] hover:bg-zinc-100 shadow-xs transition-all active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Celebrate
            </button>

            {completedThisWeek.length > 0 && (
              <button
                id="clear-completed-history-btn"
                onClick={onClearCompletedHistory}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white/10 text-emerald-100 hover:bg-white/20 transition-all"
                title="Clear only tasks completed this week"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear This Week
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Completed This Week List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            This Week ({completedThisWeek.length})
          </span>
          <span className="text-[11px] text-zinc-400">Click to restore if needed</span>
        </div>

        {completedThisWeek.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center space-y-2 shadow-sm">
            <CheckCircle2 className="w-8 h-8 text-zinc-400 mx-auto" />
            <p className="text-sm font-bold text-zinc-700">No completed tasks yet this week</p>
            <p className="text-xs text-zinc-500">
              Check off items from your Homework, Projects, or Clubs to celebrate here!
            </p>
          </div>
        ) : (
          completedThisWeek.map((task) => (
            <div
              key={task.id}
              id={`completed-item-${task.id}`}
              className="group rounded-2xl bg-white border border-zinc-200/80 p-3.5 flex items-center justify-between gap-3 hover:border-zinc-300 shadow-sm transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-7 h-7 rounded-xl bg-emerald-50 text-[#18453B] flex items-center justify-center shrink-0 border border-emerald-100">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-zinc-800 line-through truncate">
                    {task.title}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-[11px] text-zinc-500">
                    <span className="flex items-center gap-1">
                      {getCategoryIcon(task.category)}
                      <span className="capitalize font-medium">{task.category}</span>
                    </span>
                    <span>•</span>
                    <span>Completed {formatCompletionDate(task.completedAt)}</span>
                  </div>
                </div>
              </div>

              {/* Restore / Delete Actions */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  id={`restore-task-${task.id}`}
                  onClick={() => {
                    soundManager.playUncheckSound();
                    onUncheckTask(task.id);
                  }}
                  className="p-2 rounded-xl text-zinc-500 hover:text-[#18453B] hover:bg-emerald-50 text-xs font-bold transition-all flex items-center gap-1"
                  title="Uncheck / Move back to active"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Restore</span>
                </button>
                <button
                  id={`delete-archived-${task.id}`}
                  onClick={() => {
                    soundManager.playDeleteSound();
                    onDeleteTask(task.id);
                  }}
                  className="p-2 rounded-xl text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                  title="Delete permanently"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Older Archived Tasks (if any) */}
      {otherCompleted.length > 0 && (
        <div className="pt-4 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 px-1">
            Earlier Completed ({otherCompleted.length})
          </span>
          {otherCompleted.map((task) => (
            <div
              key={task.id}
              className="rounded-2xl bg-zinc-100/80 border border-zinc-200 p-3 flex items-center justify-between gap-3 opacity-70"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-zinc-600 line-through truncate">
                  {task.title}
                </div>
                <div className="text-[10px] text-zinc-400">
                  {task.dueDate} • {task.category}
                </div>
              </div>
              <button
                onClick={() => onUncheckTask(task.id)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 text-xs"
                title="Restore"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
