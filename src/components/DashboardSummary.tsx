import React from 'react';
import { BookOpen, Rocket, Shield, AlertCircle, ArrowRight, Plus } from 'lucide-react';
import { WeeklyStats, Task, ActiveTab } from '../types';

interface DashboardSummaryProps {
  stats: WeeklyStats;
  urgentTasks: Task[];
  onSelectCategory: (tab: ActiveTab) => void;
  onOpenCreateWizard: () => void;
  onCelebrate: () => void;
}

export const DashboardSummary: React.FC<DashboardSummaryProps> = ({
  stats,
  urgentTasks,
  onSelectCategory,
  onOpenCreateWizard,
}) => {
  return (
    <div className="space-y-3.5">
      {/* Quick Action Header Bar */}
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-600 font-['Montserrat',sans-serif]">
          Overview
        </h2>
        <button
          id="dash-add-fast-btn"
          onClick={onOpenCreateWizard}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#18453B] hover:bg-[#12382f] px-3 py-1.5 rounded-xl shadow-xs transition-all active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Task
        </button>
      </div>

      {/* Category Breakdown Cards */}
      <div className="grid grid-cols-3 gap-2.5">
        {/* Homework / Classes Card */}
        <button
          id="dash-cat-homework-btn"
          onClick={() => onSelectCategory('homework')}
          className="group relative flex flex-col items-start p-3.5 rounded-2xl bg-white hover:bg-zinc-50 border border-zinc-200/80 hover:border-zinc-300 shadow-xs transition-all text-left"
        >
          <div className="flex items-center justify-between w-full mb-2">
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <BookOpen className="w-3.5 h-3.5" />
            </div>
            <span className="text-lg font-black text-zinc-900 font-['Montserrat']">
              {stats.homeworkRemaining}
            </span>
          </div>
          <span className="text-xs font-bold text-zinc-800 leading-tight">Homework</span>
          <span className="text-[10px] text-zinc-400 font-medium mt-0.5">Classes & Labs</span>
        </button>

        {/* Projects Card */}
        <button
          id="dash-cat-project-btn"
          onClick={() => onSelectCategory('project')}
          className="group relative flex flex-col items-start p-3.5 rounded-2xl bg-white hover:bg-zinc-50 border border-zinc-200/80 hover:border-zinc-300 shadow-xs transition-all text-left"
        >
          <div className="flex items-center justify-between w-full mb-2">
            <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Rocket className="w-3.5 h-3.5" />
            </div>
            <span className="text-lg font-black text-zinc-900 font-['Montserrat']">
              {stats.projectsRemaining}
            </span>
          </div>
          <span className="text-xs font-bold text-zinc-800 leading-tight">Projects</span>
          <span className="text-[10px] text-zinc-400 font-medium mt-0.5">Teams & Builds</span>
        </button>

        {/* Clubs Card */}
        <button
          id="dash-cat-club-btn"
          onClick={() => onSelectCategory('club')}
          className="group relative flex flex-col items-start p-3.5 rounded-2xl bg-white hover:bg-zinc-50 border border-zinc-200/80 hover:border-zinc-300 shadow-xs transition-all text-left"
        >
          <div className="flex items-center justify-between w-full mb-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#18453B] flex items-center justify-center">
              <Shield className="w-3.5 h-3.5" />
            </div>
            <span className="text-lg font-black text-zinc-900 font-['Montserrat']">
              {stats.clubsRemaining}
            </span>
          </div>
          <span className="text-xs font-bold text-zinc-800 leading-tight">Clubs & Orgs</span>
          <span className="text-[10px] text-zinc-400 font-medium mt-0.5">Meetings & IMs</span>
        </button>
      </div>

      {/* Priority Alert Banner if high-priority/overdue tasks exist */}
      {urgentTasks.length > 0 && (
        <div className="rounded-2xl bg-rose-50/90 border border-rose-200/80 p-3.5 flex items-start gap-3 shadow-xs">
          <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider">
                Priority Attention ({urgentTasks.length})
              </h4>
              <button
                id="view-urgent-tasks-btn"
                onClick={() => onSelectCategory('all')}
                className="text-[11px] font-bold text-rose-700 hover:text-rose-900 flex items-center gap-0.5"
              >
                View <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <p className="text-xs text-zinc-800 font-semibold truncate mt-0.5">
              {urgentTasks[0].title}
            </p>
            <span className="text-[10px] text-rose-600 font-medium">
              {urgentTasks[0].dueDate
                ? `Due ${urgentTasks[0].dueDate === new Date().toISOString().split('T')[0] ? 'Today' : urgentTasks[0].dueDate}`
                : 'High Priority Task'}
              {urgentTasks[0].dueTime ? ` at ${urgentTasks[0].dueTime}` : ''}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

