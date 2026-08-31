import React from 'react';
import { LayoutDashboard, CheckSquare, Plus, CheckCheck, BookOpen, Rocket, Shield } from 'lucide-react';
import { ActiveTab } from '../types';

interface BottomNavigationProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenCreateWizard: () => void;
  totalActiveCount: number;
  completedWeekCount: number;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  onTabChange,
  onOpenCreateWizard,
  totalActiveCount,
  completedWeekCount,
}) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-zinc-200/80 px-4 py-2 text-zinc-500">
      <div className="max-w-xl mx-auto flex items-center justify-around relative">
        {/* Dashboard Tab */}
        <button
          id="nav-tab-dashboard"
          onClick={() => onTabChange('dashboard')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all ${
            activeTab === 'dashboard' ? 'text-[#18453B] font-extrabold scale-105' : 'hover:text-zinc-800'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">Overview</span>
        </button>

        {/* All Tasks Tab */}
        <button
          id="nav-tab-all"
          onClick={() => onTabChange('all')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl relative transition-all ${
            activeTab === 'all' || activeTab === 'homework' || activeTab === 'project' || activeTab === 'club'
              ? 'text-[#18453B] font-extrabold scale-105'
              : 'hover:text-zinc-800'
          }`}
        >
          <CheckSquare className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">Tasks</span>
          {totalActiveCount > 0 && (
            <span className="absolute -top-1 right-2 bg-[#18453B] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
              {totalActiveCount}
            </span>
          )}
        </button>

        {/* Center Prominent Floating Add Task Button */}
        <div className="-mt-7">
          <button
            id="nav-add-task-wizard-btn"
            onClick={onOpenCreateWizard}
            aria-label="Add new task wizard"
            className="w-14 h-14 rounded-full bg-[#18453B] hover:bg-[#12382f] text-white flex items-center justify-center shadow-lg border-4 border-white active:scale-90 transition-all"
          >
            <Plus className="w-7 h-7 stroke-[2.5]" />
          </button>
        </div>

        {/* Completed This Week Tab */}
        <button
          id="nav-tab-completed"
          onClick={() => onTabChange('completed_week')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl relative transition-all ${
            activeTab === 'completed_week' ? 'text-[#18453B] font-extrabold scale-105' : 'hover:text-zinc-800'
          }`}
        >
          <CheckCheck className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">This Week</span>
          {completedWeekCount > 0 && (
            <span className="absolute -top-1 right-2 bg-amber-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
              {completedWeekCount}
            </span>
          )}
        </button>

        {/* Quick Homework / Club Shortcut */}
        <button
          id="nav-tab-homework"
          onClick={() => onTabChange('homework')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all ${
            activeTab === 'homework' ? 'text-[#18453B] font-extrabold scale-105' : 'hover:text-zinc-800'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">HW</span>
        </button>
      </div>
    </nav>
  );
};
