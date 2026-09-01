export type TaskCategory = 'homework' | 'project' | 'club' | 'other';
export type TaskPriority = 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  title: string;
  dueDate?: string; // YYYY-MM-DD (optional for no due date)
  dueTime?: string; // HH:mm
  priority: TaskPriority;
  category: TaskCategory;
  completed: boolean;
  completedAt?: string; // ISO date string
  createdAt: string; // ISO date string
  courseOrClubTag?: string; // e.g. 'CSE 331', 'MSU Racing'
  notes?: string;
  pinned?: boolean;
}

export type ActiveTab = 'dashboard' | 'all' | 'homework' | 'project' | 'club' | 'completed_week' | 'calendar';

export interface UserSettings {
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  vibrationEnabled: boolean;
  showTips: boolean;
}

export interface WeeklyStats {
  completedThisWeek: number;
  totalActive: number;
  highPriorityActive: number;
  homeworkRemaining: number;
  projectsRemaining: number;
  clubsRemaining: number;
  completionRate: number;
  streakDays: number;
}
