import React, { useState, useEffect, useMemo } from 'react';
import { Task, TaskCategory, TaskPriority, ActiveTab, UserSettings } from './types';
import {
  loadTasksFromStorage,
  saveTasksToStorage,
  loadSettingsFromStorage,
  saveSettingsToStorage,
  calculateWeeklyStats,
  isCompletedThisWeek,
  clearCompletedThisWeek,
  INITIAL_SPARTAN_TASKS,
} from './utils/storage';
import { soundManager } from './utils/sound';
import { NotificationManager } from './utils/notifications';
import { SpartanHeader } from './components/SpartanHeader';
import { DashboardSummary } from './components/DashboardSummary';
import { CategoryTabs } from './components/CategoryTabs';
import { TaskItem } from './components/TaskItem';
import { FullscreenTaskCreator } from './components/FullscreenTaskCreator';
import { CompletedWeekView } from './components/CompletedWeekView';
import { CalendarView } from './components/CalendarView';
import { SettingsModal } from './components/SettingsModal';
import { EditTaskModal } from './components/EditTaskModal';
import { BottomNavigation } from './components/BottomNavigation';
import { Plus, CheckCircle2, RotateCcw, AlertTriangle, Sparkles, BookOpen, Rocket, Shield } from 'lucide-react';
import confetti from 'canvas-confetti';

// Safe date comparator: items with due dates appear in order, items without due dates follow
function compareDueDates(a: Task, b: Task): number {
  if (a.dueDate && b.dueDate) {
    const dueDiff = a.dueDate.localeCompare(b.dueDate);
    if (dueDiff !== 0) return dueDiff;
    if (a.dueTime && b.dueTime) return a.dueTime.localeCompare(b.dueTime);
    if (a.dueTime && !b.dueTime) return -1;
    if (!a.dueTime && b.dueTime) return 1;
    return 0;
  }
  if (a.dueDate && !b.dueDate) return -1;
  if (!a.dueDate && b.dueDate) return 1;
  return 0;
}

export default function App() {
  // Core application state
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());
  const [settings, setSettings] = useState<UserSettings>(() => loadSettingsFromStorage());
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'custom' | 'dueDate' | 'priority' | 'title'>('priority');

  // Drag and drop state
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragTargetId, setDragTargetId] = useState<string | null>(null);

  // Modal & Wizard views
  const [isWizardOpen, setIsWizardOpen] = useState<boolean>(false);
  const [wizardInitialCategory, setWizardInitialCategory] = useState<TaskCategory>('homework');
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Undo Toast state
  const [undoToast, setUndoToast] = useState<{ task: Task; timeoutId: number } | null>(null);

  // Sync tasks to local storage
  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  // Sync settings and sound manager
  useEffect(() => {
    saveSettingsToStorage(settings);
    soundManager.setSoundEnabled(settings.soundEnabled);
  }, [settings]);

  // Initialize notification check
  useEffect(() => {
    if (settings.notificationsEnabled) {
      NotificationManager.notifyUrgentDeadlines(tasks);
    }
  }, [settings.notificationsEnabled]);

  // Keyboard shortcut listener ('n' or '+' to quickly open wizard)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === 'n' || e.key === 'N' || e.key === '+') &&
        !isWizardOpen &&
        !(document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        openCreateWizard();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isWizardOpen, activeTab]);

  // Stats calculation
  const stats = useMemo(() => calculateWeeklyStats(tasks), [tasks]);

  // Deadlines
  const { overdue, dueToday } = useMemo(() => NotificationManager.checkDeadlines(tasks), [tasks]);
  const urgentTasks = useMemo(() => {
    const highPriActive = tasks.filter(t => !t.completed && t.priority === 'high');
    const combined = [...overdue, ...highPriActive.filter(t => !overdue.some(o => o.id === t.id))];
    return combined.sort((a, b) => {
      const priOrder = { high: 0, medium: 1, low: 2 };
      const priDiff = priOrder[a.priority] - priOrder[b.priority];
      if (priDiff !== 0) return priDiff;
      const dueDiff = compareDueDates(a, b);
      if (dueDiff !== 0) return dueDiff;
      return a.title.localeCompare(b.title);
    });
  }, [tasks, overdue]);

  // Filtered & Sorted Tasks
  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    // Filter by Active Tab
    if (activeTab === 'homework') {
      result = result.filter(t => t.category === 'homework' && !t.completed);
    } else if (activeTab === 'project') {
      result = result.filter(t => t.category === 'project' && !t.completed);
    } else if (activeTab === 'club') {
      result = result.filter(t => t.category === 'club' && !t.completed);
    } else if (activeTab === 'all' || activeTab === 'dashboard') {
      result = result.filter(t => !t.completed);
    } else if (activeTab === 'completed_week') {
      result = result.filter(t => t.completed && isCompletedThisWeek(t.completedAt));
    }

    // Filter by Priority
    if (priorityFilter !== 'all') {
      result = result.filter(t => t.priority === priorityFilter);
    }

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        t =>
          t.title.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.courseOrClubTag && t.courseOrClubTag.toLowerCase().includes(q))
      );
    }

    // Sort order
    if (sortBy !== 'custom') {
      result.sort((a, b) => {
        // Pinned items always on top (if not completed)
        if (!a.completed && !b.completed) {
          if (a.pinned && !b.pinned) return -1;
          if (!a.pinned && b.pinned) return 1;
        }

        if (sortBy === 'priority') {
          const priOrder = { high: 0, medium: 1, low: 2 };
          const priDiff = priOrder[a.priority] - priOrder[b.priority];
          if (priDiff !== 0) return priDiff;
          
          // Same priority level: sooner due date on top
          const dueDiff = compareDueDates(a, b);
          if (dueDiff !== 0) return dueDiff;
          return a.title.localeCompare(b.title);
        } else if (sortBy === 'dueDate') {
          const dueDiff = compareDueDates(a, b);
          if (dueDiff !== 0) return dueDiff;
          const priOrder = { high: 0, medium: 1, low: 2 };
          return priOrder[a.priority] - priOrder[b.priority];
        } else if (sortBy === 'title') {
          return a.title.localeCompare(b.title);
        }
        return 0;
      });
    } else {
      // In custom order mode: pinned items still bubble to the top if any
      result.sort((a, b) => {
        if (!a.completed && !b.completed) {
          if (a.pinned && !b.pinned) return -1;
          if (!a.pinned && b.pinned) return 1;
        }
        return 0;
      });
    }

    return result;
  }, [tasks, activeTab, priorityFilter, searchQuery, sortBy]);

  // Tab counts
  const tabCounts = useMemo(() => {
    const active = tasks.filter(t => !t.completed);
    return {
      all: active.length,
      homework: active.filter(t => t.category === 'homework').length,
      project: active.filter(t => t.category === 'project').length,
      club: active.filter(t => t.category === 'club').length,
      completed_week: tasks.filter(t => t.completed && isCompletedThisWeek(t.completedAt)).length,
    };
  }, [tasks]);

  // Actions
  const handleToggleComplete = (id: string) => {
    setTasks(prev =>
      prev.map(task => {
        if (task.id === id) {
          const nextCompleted = !task.completed;
          return {
            ...task,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : undefined,
          };
        }
        return task;
      })
    );
  };

  const handleUncheckTask = (id: string) => {
    setTasks(prev =>
      prev.map(task => {
        if (task.id === id) {
          return {
            ...task,
            completed: false,
            completedAt: undefined,
          };
        }
        return task;
      })
    );
  };

  const handleDeleteTask = (id: string) => {
    const taskToDelete = tasks.find(t => t.id === id);
    if (!taskToDelete) return;

    // Remove task
    setTasks(prev => prev.filter(t => t.id !== id));

    // Offer undo toast
    if (undoToast) {
      clearTimeout(undoToast.timeoutId);
    }
    const timeoutId = window.setTimeout(() => {
      setUndoToast(null);
    }, 4500);

    setUndoToast({ task: taskToDelete, timeoutId });
  };

  const handleUndoDelete = () => {
    if (!undoToast) return;
    clearTimeout(undoToast.timeoutId);
    setTasks(prev => [undoToast.task, ...prev]);
    soundManager.playStepSound();
    setUndoToast(null);
  };

  const handleTogglePin = (id: string) => {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, pinned: !t.pinned } : t))
    );
  };

  const handleChangePriority = (id: string, priority: TaskPriority) => {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, priority } : t))
    );
  };

  const handleReorderTasks = (sourceId: string, targetId: string) => {
    setTasks(prev => {
      const sourceIndex = prev.findIndex(t => t.id === sourceId);
      const targetIndex = prev.findIndex(t => t.id === targetId);
      if (sourceIndex === -1 || targetIndex === -1 || sourceIndex === targetIndex) return prev;
      const updated = [...prev];
      const [moved] = updated.splice(sourceIndex, 1);
      updated.splice(targetIndex, 0, moved);
      return updated;
    });
    setSortBy('custom');
    setDraggedTaskId(null);
    setDragTargetId(null);
  };

  const handleMoveTask = (taskId: string, direction: 'up' | 'down') => {
    setTasks(prev => {
      const index = prev.findIndex(t => t.id === taskId);
      if (index === -1) return prev;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const updated = [...prev];
      const [moved] = updated.splice(index, 1);
      updated.splice(targetIndex, 0, moved);
      return updated;
    });
    setSortBy('custom');
    soundManager.playStepSound();
  };

  const handleAddTask = (newTaskData: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: 'spartan-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      createdAt: new Date().toISOString(),
      completed: false,
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const handleOpenEditTask = (task: Task) => {
    setEditingTask(task);
  };

  const handleSaveEditedTask = (updatedTask: Task) => {
    setTasks(prev => prev.map(t => (t.id === updatedTask.id ? updatedTask : t)));
    setEditingTask(null);
  };

  const openCreateWizard = (category?: TaskCategory) => {
    soundManager.playStepSound();
    if (category) {
      setWizardInitialCategory(category);
    } else if (activeTab === 'homework' || activeTab === 'project' || activeTab === 'club') {
      setWizardInitialCategory(activeTab as TaskCategory);
    } else {
      setWizardInitialCategory('homework');
    }
    setIsWizardOpen(true);
  };

  const handleClearCompletedHistory = () => {
    if (confirm('Clear only tasks completed this week? Older history and unfinished tasks will be kept.')) {
      soundManager.playDeleteSound();
      setTasks(prev => clearCompletedThisWeek(prev));
    }
  };

  const handleResetTasks = () => {
    setTasks([]);
    setIsSettingsOpen(false);
  };

  const handleRequestNotifications = async () => {
    soundManager.playStepSound();
    const granted = await NotificationManager.requestPermission();
    setSettings(prev => ({ ...prev, notificationsEnabled: granted }));
    if (granted) {
      NotificationManager.sendNotification('⚔️ Spartan Tasks Ready!', {
        body: 'You will receive notifications for upcoming deadlines and urgent coursework.',
      });
    }
  };

  const handleCelebrate = () => {
    confetti({
      particleCount: 80,
      spread: 90,
      origin: { y: 0.5 },
      colors: ['#18453B', '#4ADE80', '#D4AF37', '#FFFFFF'],
    });
  };

  return (
    <div className="min-h-screen bg-[#f8faf9] text-zinc-800 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Spartan MSU Top Header */}
      <SpartanHeader
        soundEnabled={settings.soundEnabled}
        onToggleSound={() => {
          const next = !settings.soundEnabled;
          soundManager.setSoundEnabled(next);
          setSettings(s => ({ ...s, soundEnabled: next }));
          if (next) soundManager.playCompleteSound();
        }}
        notificationsEnabled={settings.notificationsEnabled}
        onRequestNotifications={handleRequestNotifications}
        onOpenSettings={() => {
          soundManager.playStepSound();
          setIsSettingsOpen(true);
        }}
        overdueCount={overdue.length}
      />

      {/* Main Container - Mobile Centric Frame */}
      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-4 sm:px-6 pb-28 space-y-4">
        {/* Dashboard View */}
        {activeTab === 'dashboard' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <DashboardSummary
              stats={stats}
              urgentTasks={urgentTasks}
              onSelectCategory={(tab) => {
                soundManager.playStepSound();
                setActiveTab(tab);
              }}
              onOpenCreateWizard={() => openCreateWizard()}
              onCelebrate={handleCelebrate}
            />

            {/* Quick Active Task Feed on Dashboard */}
            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 font-['Montserrat']">
                  Top Priorities ({filteredTasks.length})
                </h3>
                <button
                  id="view-all-tasks-link"
                  onClick={() => {
                    soundManager.playStepSound();
                    setActiveTab('all');
                  }}
                  className="text-xs font-bold text-[#18453B] hover:text-[#113129] transition-colors"
                >
                  View All Tasks →
                </button>
              </div>

              {filteredTasks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-center space-y-2 shadow-xs">
                  <CheckCircle2 className="w-8 h-8 text-[#18453B] mx-auto" />
                  <p className="text-sm font-bold text-zinc-800">All caught up!</p>
                  <p className="text-xs text-zinc-500">No pending assignments right now.</p>
                  <button
                    id="empty-dash-add-btn"
                    onClick={() => openCreateWizard()}
                    className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#18453B] text-white hover:bg-[#12382f] shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add New Task
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredTasks.slice(0, 5).map((task, idx) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onToggleComplete={handleToggleComplete}
                      onEdit={handleOpenEditTask}
                      onTogglePin={handleTogglePin}
                      onChangePriority={handleChangePriority}
                      onDragStartItem={(id) => setDraggedTaskId(id)}
                      onDragOverItem={(id) => setDragTargetId(id)}
                      onDragEndItem={() => {
                        setDraggedTaskId(null);
                        setDragTargetId(null);
                      }}
                      onDropItem={handleReorderTasks}
                      onMoveUp={(id) => handleMoveTask(id, 'up')}
                      onMoveDown={(id) => handleMoveTask(id, 'down')}
                      isFirstInList={idx === 0}
                      isLastInList={idx === Math.min(filteredTasks.length, 5) - 1}
                      isBeingDragged={draggedTaskId === task.id}
                      isDragTarget={dragTargetId === task.id && draggedTaskId !== task.id}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Category Views: All, Homework, Projects, Clubs */}
        {(activeTab === 'all' || activeTab === 'homework' || activeTab === 'project' || activeTab === 'club') && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Category Filter Pills & Search */}
            <CategoryTabs
              activeTab={activeTab}
              onTabChange={(tab) => {
                soundManager.playStepSound();
                setActiveTab(tab);
              }}
              priorityFilter={priorityFilter}
              onPriorityFilterChange={setPriorityFilter}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              counts={tabCounts}
            />

            {/* Task List Header */}
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                {activeTab === 'homework' && '📚 Homework & Labs'}
                {activeTab === 'project' && '🚀 Projects & Deliverables'}
                {activeTab === 'club' && '⚔️ Clubs & Organizations'}
                {activeTab === 'all' && 'All Tasks'} ({filteredTasks.length})
              </span>

              <button
                id="tab-add-item-btn"
                onClick={() => openCreateWizard()}
                className="text-xs font-bold text-[#18453B] hover:text-[#113129] flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-xl transition-all border border-emerald-200"
              >
                <Plus className="w-3.5 h-3.5" /> Add Task
              </button>
            </div>

            {/* Tasks List */}
            {filteredTasks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center space-y-3 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#18453B] mx-auto flex items-center justify-center border border-emerald-100">
                  {activeTab === 'homework' && <BookOpen className="w-6 h-6" />}
                  {activeTab === 'project' && <Rocket className="w-6 h-6" />}
                  {activeTab === 'club' && <Shield className="w-6 h-6" />}
                  {activeTab === 'all' && <CheckCircle2 className="w-6 h-6" />}
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-zinc-800">No tasks found</h4>
                  <p className="text-xs text-zinc-500">
                    {searchQuery ? 'Try adjusting your search filter.' : 'Ready to add something new to conquer?'}
                  </p>
                </div>
                <button
                  id="empty-state-add-wizard-btn"
                  onClick={() => openCreateWizard()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#18453B] text-white hover:bg-[#12382f] shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  Add to {activeTab === 'all' ? 'Tasks' : activeTab}
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredTasks.map((task, idx) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggleComplete={handleToggleComplete}
                    onEdit={handleOpenEditTask}
                    onTogglePin={handleTogglePin}
                    onChangePriority={handleChangePriority}
                    onDragStartItem={(id) => setDraggedTaskId(id)}
                    onDragOverItem={(id) => setDragTargetId(id)}
                    onDragEndItem={() => {
                      setDraggedTaskId(null);
                      setDragTargetId(null);
                    }}
                    onDropItem={handleReorderTasks}
                    onMoveUp={(id) => handleMoveTask(id, 'up')}
                    onMoveDown={(id) => handleMoveTask(id, 'down')}
                    isFirstInList={idx === 0}
                    isLastInList={idx === filteredTasks.length - 1}
                    isBeingDragged={draggedTaskId === task.id}
                    isDragTarget={dragTargetId === task.id && draggedTaskId !== task.id}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Completed This Week View */}
        {activeTab === 'completed_week' && (
          <CompletedWeekView
            tasks={tasks}
            onUncheckTask={handleUncheckTask}
            onDeleteTask={handleDeleteTask}
            onClearCompletedHistory={handleClearCompletedHistory}
            onCelebrate={handleCelebrate}
          />
        )}

        {/* Visual Calendar View */}
        {activeTab === 'calendar' && (
          <CalendarView
            tasks={tasks}
            onToggleComplete={handleToggleComplete}
            onEdit={handleOpenEditTask}
            onTogglePin={handleTogglePin}
            onChangePriority={handleChangePriority}
            onOpenCreateWizard={openCreateWizard}
          />
        )}
      </main>

      {/* Undo Delete Toast */}
      {undoToast && (
        <div
          id="undo-delete-toast"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-zinc-900 border border-zinc-800 text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-3 animate-in slide-in-from-bottom duration-200"
        >
          <span className="text-xs font-medium text-zinc-200 truncate max-w-[200px]">
            Deleted "{undoToast.task.title}"
          </span>
          <button
            id="undo-delete-btn"
            onClick={handleUndoDelete}
            className="text-xs font-bold text-emerald-300 hover:text-white flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-xl transition-all"
          >
            <RotateCcw className="w-3 h-3" />
            Undo
          </button>
        </div>
      )}

      {/* Step-by-Step Fullscreen Questionnaire Wizard */}
      <FullscreenTaskCreator
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onAddTask={handleAddTask}
        initialCategory={wizardInitialCategory}
      />

      {/* Edit Task Modal */}
      <EditTaskModal
        isOpen={editingTask !== null}
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onSaveTask={handleSaveEditedTask}
        onDeleteTask={handleDeleteTask}
      />

      {/* Settings & Info Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={(newSettings) => setSettings(s => ({ ...s, ...newSettings }))}
        tasks={tasks}
        onImportTasks={(imported) => setTasks(imported)}
        onResetTasks={handleResetTasks}
        onRequestNotifications={handleRequestNotifications}
      />

      {/* Mobile Bottom Navigation Bar */}
      <BottomNavigation
        activeTab={activeTab}
        onTabChange={(tab) => {
          soundManager.playStepSound();
          setActiveTab(tab);
        }}
        onOpenCreateWizard={() => openCreateWizard()}
        totalActiveCount={tabCounts.all}
        completedWeekCount={tabCounts.completed_week}
      />
    </div>
  );
}
