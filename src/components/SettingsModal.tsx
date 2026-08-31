import React, { useState } from 'react';
import { X, Volume2, VolumeX, Bell, BellRing, Download, Upload, RotateCcw, Shield, Check, Sparkles, WifiOff } from 'lucide-react';
import { UserSettings, Task } from '../types';
import { soundManager } from '../utils/sound';
import { INITIAL_SPARTAN_TASKS } from '../utils/storage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  tasks: Task[];
  onImportTasks: (tasks: Task[]) => void;
  onResetTasks: () => void;
  onRequestNotifications: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  tasks,
  onImportTasks,
  onResetTasks,
  onRequestNotifications,
}) => {
  const [copiedNotification, setCopiedNotification] = useState(false);

  if (!isOpen) return null;

  // Export JSON backup
  const handleExportData = () => {
    soundManager.playStepSound();
    const dataStr = JSON.stringify(tasks, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `spartan-tasks-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON backup
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          onImportTasks(parsed);
          soundManager.playCreateSound();
          alert('Tasks imported successfully!');
        }
      } catch {
        alert('Invalid JSON file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      id="settings-modal-overlay"
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div className="bg-white border border-zinc-200 rounded-3xl max-w-md w-full p-6 text-zinc-800 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#18453B] flex items-center justify-center font-black">
              ⚔️
            </div>
            <h3 className="text-lg font-black font-['Montserrat',sans-serif] text-zinc-900">
              Settings
            </h3>
          </div>
          <button
            id="close-settings-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-500 hover:text-zinc-800 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Offline Badge */}
        <div className="rounded-2xl bg-emerald-50/80 border border-emerald-100 p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#18453B] flex items-center justify-center shrink-0">
            <WifiOff className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#18453B] uppercase tracking-wider">
              100% Offline Ready
            </div>
            <p className="text-[11px] text-zinc-600 leading-snug">
              Your tasks are saved securely on your device for instant on-the-go organization.
            </p>
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-3">
          {/* Sound Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/80">
            <div className="flex items-center gap-3">
              {settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-[#18453B]" />
              ) : (
                <VolumeX className="w-5 h-5 text-zinc-400" />
              )}
              <div>
                <div className="text-sm font-bold text-zinc-900">Satisfying Sound Effects</div>
                <div className="text-[11px] text-zinc-500">Audio chimes when completing and adding tasks</div>
              </div>
            </div>
            <button
              id="settings-toggle-sound"
              onClick={() => {
                const next = !settings.soundEnabled;
                soundManager.setSoundEnabled(next);
                onUpdateSettings({ soundEnabled: next });
                if (next) soundManager.playCompleteSound();
              }}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${
                settings.soundEnabled ? 'bg-[#18453B]' : 'bg-zinc-300'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform duration-200 ease-in-out ${
                  settings.soundEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Notifications Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/80">
            <div className="flex items-center gap-3">
              {settings.notificationsEnabled ? (
                <BellRing className="w-5 h-5 text-[#18453B]" />
              ) : (
                <Bell className="w-5 h-5 text-zinc-400" />
              )}
              <div>
                <div className="text-sm font-bold text-zinc-900">Deadline Push Alerts</div>
                <div className="text-[11px] text-zinc-500">Reminders for assignments due today and overdue</div>
              </div>
            </div>
            <button
              id="settings-toggle-notifications"
              onClick={onRequestNotifications}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${
                settings.notificationsEnabled ? 'bg-[#18453B]' : 'bg-zinc-300'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform duration-200 ease-in-out ${
                  settings.notificationsEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Data & Backup Management */}
        <div className="space-y-2 pt-2 border-t border-zinc-100">
          <div className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            Data Backup & Restore
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              id="export-data-btn"
              onClick={handleExportData}
              className="flex items-center justify-center gap-2 p-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 text-xs font-bold text-zinc-700 border border-zinc-200 transition-all active:scale-95 shadow-xs"
            >
              <Download className="w-3.5 h-3.5 text-[#18453B]" />
              Export JSON
            </button>

            <label
              htmlFor="import-backup-file"
              className="flex items-center justify-center gap-2 p-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 text-xs font-bold text-zinc-700 border border-zinc-200 transition-all cursor-pointer active:scale-95 shadow-xs"
            >
              <Upload className="w-3.5 h-3.5 text-[#18453B]" />
              Import JSON
              <input
                id="import-backup-file"
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>
          </div>

          <button
            id="reset-sample-data-btn"
            onClick={() => {
              if (confirm('Clear all tasks from your dashboard?')) {
                onResetTasks();
                soundManager.playStepSound();
              }
            }}
            className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl bg-zinc-50 hover:bg-zinc-100 text-xs font-bold text-zinc-600 hover:text-zinc-900 transition-all mt-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear All Tasks
          </button>
        </div>

        {/* MSU Spartan Pride Banner */}
        <div className="pt-2 text-center text-[11px] text-[#18453B] font-bold tracking-wider uppercase">
          Michigan State University • Go Green!
        </div>
      </div>
    </div>
  );
};
