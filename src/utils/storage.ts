import { Task, WeeklyStats, UserSettings, TaskCategory } from '../types';

const TASKS_STORAGE_KEY = 'spartan_tasks_data_v1';
const SETTINGS_STORAGE_KEY = 'spartan_settings_v1';
const TAG_HISTORY_PREFIX = 'spartan_tag_history_';

// Default empty tasks - let the user start with a clean blank dashboard
export const INITIAL_SPARTAN_TASKS: Task[] = [];

export const INITIAL_SETTINGS: UserSettings = {
  soundEnabled: true,
  notificationsEnabled: false,
  vibrationEnabled: true,
  showTips: true,
};

export function loadTasksFromStorage(): Task[] {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) {
      saveTasksToStorage(INITIAL_SPARTAN_TASKS);
      return INITIAL_SPARTAN_TASKS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return INITIAL_SPARTAN_TASKS;
  } catch {
    return INITIAL_SPARTAN_TASKS;
  }
}

export function saveTasksToStorage(tasks: Task[]): void {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Storage quota exceeded or disabled
  }
}

export function loadTagHistory(category: TaskCategory): string[] {
  try {
    const raw = localStorage.getItem(`${TAG_HISTORY_PREFIX}${category}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTagToHistory(category: TaskCategory, tag: string): void {
  const trimmed = tag.trim();
  if (!trimmed) return;
  try {
    const current = loadTagHistory(category);
    const updated = [trimmed, ...current.filter(t => t.toLowerCase() !== trimmed.toLowerCase())].slice(0, 20);
    localStorage.setItem(`${TAG_HISTORY_PREFIX}${category}`, JSON.stringify(updated));
  } catch {
    // Ignore
  }
}

export function loadSettingsFromStorage(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return INITIAL_SETTINGS;
    return { ...INITIAL_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return INITIAL_SETTINGS;
  }
}

export function saveSettingsToStorage(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

// Use the local calendar week, Sunday at midnight through the next Sunday.
export function isCompletedThisWeek(completedAt?: string, now = new Date()): boolean {
  if (!completedAt) return false;
  const completedDate = new Date(completedAt);
  if (!Number.isFinite(completedDate.getTime())) return false;

  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7);

  return completedDate >= startOfWeek && completedDate < endOfWeek && completedDate <= now;
}

export function clearCompletedThisWeek(tasks: Task[], now = new Date()): Task[] {
  return tasks.filter(task => !(task.completed && isCompletedThisWeek(task.completedAt, now)));
}

export function calculateWeeklyStats(tasks: Task[]): WeeklyStats {
  const activeTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);
  const completedThisWeek = completedTasks.filter(t => isCompletedThisWeek(t.completedAt)).length;

  const homeworkRemaining = activeTasks.filter(t => t.category === 'homework').length;
  const projectsRemaining = activeTasks.filter(t => t.category === 'project').length;
  const clubsRemaining = activeTasks.filter(t => t.category === 'club').length;
  const highPriorityActive = activeTasks.filter(t => t.priority === 'high').length;

  const totalThisPeriod = completedThisWeek + activeTasks.length;
  const completionRate = totalThisPeriod > 0 ? Math.round((completedThisWeek / totalThisPeriod) * 100) : 0;

  const streakDays = completedThisWeek > 0 ? Math.min(30, completedThisWeek * 2) : 0;

  return {
    completedThisWeek,
    totalActive: activeTasks.length,
    highPriorityActive,
    homeworkRemaining,
    projectsRemaining,
    clubsRemaining,
    completionRate,
    streakDays,
  };
}
