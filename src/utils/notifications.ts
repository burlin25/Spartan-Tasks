import { Task } from '../types';

export class NotificationManager {
  private static STORAGE_KEY = 'spartan_notifications_enabled';

  public static isSupported(): boolean {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  public static getPermission(): NotificationPermission {
    if (!this.isSupported()) return 'denied';
    return Notification.permission;
  }

  public static async requestPermission(): Promise<boolean> {
    if (!this.isSupported()) return false;
    try {
      const perm = await Notification.requestPermission();
      localStorage.setItem(this.STORAGE_KEY, perm === 'granted' ? 'true' : 'false');
      return perm === 'granted';
    } catch {
      return false;
    }
  }

  public static isEnabled(): boolean {
    if (!this.isSupported()) return false;
    return Notification.permission === 'granted' && localStorage.getItem(this.STORAGE_KEY) === 'true';
  }

  public static setEnabled(enabled: boolean) {
    localStorage.setItem(this.STORAGE_KEY, enabled ? 'true' : 'false');
  }

  // Send an immediate push notification
  public static sendNotification(title: string, options?: NotificationOptions) {
    if (!this.isEnabled()) return;
    try {
      new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options,
      });
    } catch {
      // Ignore background restrictions
    }
  }

  // Check tasks for impending deadlines (due today, overdue, or due in next 4 hours)
  public static checkDeadlines(tasks: Task[]): { overdue: Task[]; dueToday: Task[] } {
    const todayStr = new Date().toISOString().split('T')[0];
    const uncompleted = tasks.filter(t => !t.completed);

    const overdue: Task[] = [];
    const dueToday: Task[] = [];

    uncompleted.forEach(task => {
      if (!task.dueDate) return;
      if (task.dueDate < todayStr) {
        overdue.push(task);
      } else if (task.dueDate === todayStr) {
        dueToday.push(task);
      }
    });

    return { overdue, dueToday };
  }

  public static notifyUrgentDeadlines(tasks: Task[]) {
    if (!this.isEnabled()) return;
    const { overdue, dueToday } = this.checkDeadlines(tasks);

    if (overdue.length > 0) {
      this.sendNotification(`⚔️ Spartan Alert: ${overdue.length} Overdue Task${overdue.length > 1 ? 's' : ''}!`, {
        body: `Don't fall behind: "${overdue[0].title}" ${overdue.length > 1 ? `and ${overdue.length - 1} more` : ''}.`,
      });
    } else if (dueToday.length > 0) {
      this.sendNotification(`💚 Spartan Reminder: ${dueToday.length} Task${dueToday.length > 1 ? 's' : ''} Due Today!`, {
        body: `Keep the Spartan momentum going: "${dueToday[0].title}".`,
      });
    }
  }
}
