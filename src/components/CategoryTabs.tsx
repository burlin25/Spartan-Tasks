import React from 'react';
import { BookOpen, Rocket, Shield, CheckCheck, List, Search, ArrowUpDown, Filter, Sparkles } from 'lucide-react';
import { ActiveTab, TaskPriority } from '../types';

interface CategoryTabsProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  priorityFilter: 'all' | TaskPriority;
  onPriorityFilterChange: (p: 'all' | TaskPriority) => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  sortBy: 'custom' | 'dueDate' | 'priority' | 'title';
  onSortByChange: (s: 'custom' | 'dueDate' | 'priority' | 'title') => void;
  counts: {
    all: number;
    homework: number;
    project: number;
    club: number;
    completed_week: number;
  };
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  activeTab,
  onTabChange,
  priorityFilter,
  onPriorityFilterChange,
  searchQuery,
  onSearchQueryChange,
  sortBy,
  onSortByChange,
  counts,
}) => {
  const tabs = [
    { id: 'all' as ActiveTab, label: 'All Tasks', icon: List, count: counts.all },
    { id: 'homework' as ActiveTab, label: 'Homework', icon: BookOpen, count: counts.homework },
    { id: 'project' as ActiveTab, label: 'Projects', icon: Rocket, count: counts.project },
    { id: 'club' as ActiveTab, label: 'Clubs', icon: Shield, count: counts.club },
    { id: 'completed_week' as ActiveTab, label: 'Completed Week', icon: CheckCheck, count: counts.completed_week },
  ];

  return (
    <div className="space-y-3">
      {/* Category Pills Slider */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar scroll-smooth">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-btn-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all select-none shrink-0 ${
                isActive
                  ? 'bg-[#18453B] text-white shadow-sm ring-2 ring-[#18453B]/20'
                  : 'bg-white text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 border border-zinc-200/80 shadow-sm'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-zinc-500'}`} />
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  isActive ? 'bg-white/20 text-white' : 'bg-zinc-100 text-zinc-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            id="task-search-input"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Search tasks, classes, tags..."
            className="w-full bg-white border border-zinc-200/80 text-zinc-800 text-xs rounded-xl pl-9 pr-8 py-2 focus:outline-none focus:ring-2 focus:ring-[#18453B]/20 focus:border-[#18453B] placeholder:text-zinc-400 shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchQueryChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 text-xs font-bold px-1"
            >
              ✕
            </button>
          )}
        </div>

        {/* Priority & Sort Filters */}
        <div className="flex items-center gap-2">
          {/* Priority Quick Filter */}
          <div className="flex items-center bg-white border border-zinc-200/80 rounded-xl p-0.5 text-[11px] font-bold shadow-sm">
            <button
              id="filter-pri-all"
              onClick={() => onPriorityFilterChange('all')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                priorityFilter === 'all' ? 'bg-[#18453B] text-white' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              All
            </button>
            <button
              id="filter-pri-high"
              onClick={() => onPriorityFilterChange('high')}
              className={`px-2 py-1 rounded-lg transition-all flex items-center gap-1 ${
                priorityFilter === 'high' ? 'bg-rose-600 text-white' : 'text-rose-600 hover:bg-rose-50'
              }`}
              title="Urgent / High Priority"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              High
            </button>
            <button
              id="filter-pri-med"
              onClick={() => onPriorityFilterChange('medium')}
              className={`px-2 py-1 rounded-lg transition-all ${
                priorityFilter === 'medium' ? 'bg-amber-600 text-white' : 'text-amber-600 hover:bg-amber-50'
              }`}
            >
              Med
            </button>
            <button
              id="filter-pri-low"
              onClick={() => onPriorityFilterChange('low')}
              className={`px-2 py-1 rounded-lg transition-all ${
                priorityFilter === 'low' ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:bg-zinc-50'
              }`}
            >
              Low
            </button>
          </div>

          {/* Sort By Select */}
          <div className="relative">
            <select
              id="sort-tasks-select"
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value as 'custom' | 'dueDate' | 'priority' | 'title')}
              className="bg-white border border-zinc-200/80 text-zinc-700 text-[11px] font-bold rounded-xl px-2.5 py-2 appearance-none pr-7 focus:outline-none focus:ring-2 focus:ring-[#18453B]/20 focus:border-[#18453B] cursor-pointer shadow-sm"
            >
              <option value="custom">Sort: Custom Order</option>
              <option value="dueDate">Sort: Due Date</option>
              <option value="priority">Sort: Priority</option>
              <option value="title">Sort: Title (A-Z)</option>
            </select>
            <ArrowUpDown className="w-3 h-3 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  );
};
