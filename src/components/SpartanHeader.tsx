import React from 'react';
import { Volume2, VolumeX, Bell, BellRing, Settings, Sparkles } from 'lucide-react';
import { SpartanHelmet } from './SpartanHelmet';

interface SpartanHeaderProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  notificationsEnabled: boolean;
  onRequestNotifications: () => void;
  onOpenSettings: () => void;
  overdueCount: number;
}

export const SpartanHeader: React.FC<SpartanHeaderProps> = ({
  soundEnabled,
  onToggleSound,
  notificationsEnabled,
  onRequestNotifications,
  onOpenSettings,
  overdueCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#18453B] text-white shadow-sm border-b border-[#13362E] px-4 py-3 sm:px-6">
      <div className="max-w-xl mx-auto flex items-center justify-between">
        {/* Brand & Helmet */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 border border-white/15">
            <SpartanHelmet className="w-6 h-6" />
            <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 border border-white"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-extrabold tracking-tight text-lg leading-none text-white font-['Montserrat',sans-serif]">
                SPARTAN<span className="text-emerald-300 font-bold ml-1">TASKS</span>
              </h1>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[11px] font-semibold text-emerald-100/80 tracking-wide uppercase">
                Go Green • Go White
              </span>
              {overdueCount > 0 && (
                <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full shadow-sm">
                  {overdueCount} due
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1">
          {/* Sound Toggle */}
          <button
            id="header-sound-btn"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className={`p-2 rounded-xl text-sm font-medium transition-all ${
              soundEnabled
                ? 'bg-white/15 text-emerald-200 hover:bg-white/20'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
            title={soundEnabled ? 'Sound Effects On' : 'Sound Effects Muted'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Notifications Toggle */}
          <button
            id="header-notifications-btn"
            onClick={onRequestNotifications}
            aria-label="Notification settings"
            className={`p-2 rounded-xl text-sm font-medium transition-all ${
              notificationsEnabled
                ? 'bg-white/15 text-emerald-200 hover:bg-white/20'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
            title={notificationsEnabled ? 'Deadline Notifications Active' : 'Enable Deadline Reminders'}
          >
            {notificationsEnabled ? <BellRing className="w-4 h-4 text-emerald-300" /> : <Bell className="w-4 h-4" />}
          </button>

          {/* Settings / Info Modal Button */}
          <button
            id="header-settings-btn"
            onClick={onOpenSettings}
            aria-label="App settings and stats"
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-all"
            title="Settings & Spartan Stats"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
