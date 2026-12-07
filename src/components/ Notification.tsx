import React, { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { X, Bell, CheckCircle, AlertTriangle, Info } from 'lucide-react';

interface NotificationItem {
  id: string;
  type: 'success' | 'warning' | 'info' | 'error';
  title: string;
  message: string;
  timestamp: Date;
}

const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: '1',
    type: 'success',
    title: 'Airdrop Claimed',
    message: 'You successfully claimed 500 TOKEN from Project X',
    timestamp: new Date()
  },
  {
    id: '2',
    type: 'warning',
    title: 'Claim Deadline',
    message: 'Project Y claim ends in 24 hours',
    timestamp: new Date(Date.now() - 3600000)
  },
  {
    id: '3',
    type: 'info',
    title: 'New Project Added',
    message: 'LayerZero airdrop added to tracker',
    timestamp: new Date(Date.now() - 7200000)
  }
];

export const Notification: React.FC = () => {
  const { theme } = useTheme();
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => MOCK_NOTIFICATIONS);
  const [isOpen, setIsOpen] = useState(false);

  const isDark = theme !== 'cream';

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-[var(--accent)]" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-[var(--warning)]" />;
      case 'error':
        return <X className="w-5 h-5 text-[var(--danger)]" />;
      default:
        return <Info className="w-5 h-5 text-[var(--accent)]" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'success':
        return isDark ? 'bg-[var(--accent-soft)] border-[var(--border-strong)]' : 'bg-[var(--accent-soft)] border-[var(--border-strong)]';
      case 'warning':
        return isDark ? 'bg-[color-mix(in_srgb,_var(--warning)_12%,_transparent)] border-[color-mix(in_srgb,_var(--warning)_40%,_var(--border)_60%)]' : 'bg-[color-mix(in_srgb,_var(--warning)_12%,_transparent)] border-[color-mix(in_srgb,_var(--warning)_40%,_var(--border)_60%)]';
      case 'error':
        return isDark ? 'bg-[color-mix(in_srgb,_var(--danger)_12%,_transparent)] border-[color-mix(in_srgb,_var(--danger)_40%,_var(--border)_60%)]' : 'bg-[color-mix(in_srgb,_var(--danger)_12%,_transparent)] border-[color-mix(in_srgb,_var(--danger)_40%,_var(--border)_60%)]';
      default:
        return isDark ? 'bg-[var(--accent-soft)] border-[var(--border-strong)]' : 'bg-[var(--accent-soft)] border-[var(--border-strong)]';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 rounded border transition-colors ${
          isDark 
            ? 'text-[var(--muted)] border-[var(--border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]' 
            : 'text-[var(--muted)] border-[var(--border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]'
        }`}
      >
        <Bell className="w-5 h-5" />
        {notifications.length > 0 && (
          <span className={`absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs flex items-center justify-center ${
            isDark ? 'bg-[var(--accent)] text-[var(--on-accent)]' : 'bg-[var(--accent)] text-[var(--on-accent)]'
          }`}>
            {notifications.length}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className={`absolute right-0 top-full mt-2 w-80 rounded-lg border shadow-[var(--shadow-sm)] z-50 ${
            isDark 
              ? 'bg-[var(--surface)] border-[var(--border)]' 
              : 'bg-[var(--surface)] border-[var(--border)]'
          }`}>
            <div className={`flex items-center justify-between p-3 border-b ${
              isDark ? 'border-[var(--border)]' : 'border-[var(--border)]'
            }`}>
              <h3 className={`font-mono font-bold ${
                isDark ? 'text-[var(--text)]' : 'text-[var(--text)]'
              }`}>
                NOTIFICATIONS
              </h3>
              <button
                onClick={() => setNotifications([])}
                className={`text-xs font-mono ${
                  isDark ? 'text-[var(--muted)] hover:text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                CLEAR_ALL
              </button>
            </div>

            <div className="max-h-64 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className={`p-4 text-center font-mono text-sm ${
                  isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'
                }`}>
                  No notifications
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-3 border-b last:border-b-0 ${getBgColor(notification.type)}`}
                  >
                    <div className="flex items-start gap-3">
                      {getIcon(notification.type)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className={`font-mono text-sm font-bold ${
                            isDark ? 'text-[var(--text)]' : 'text-[var(--text)]'
                          }`}>
                            {notification.title}
                          </p>
                          <button
                            onClick={() => removeNotification(notification.id)}
                            className={`p-1 rounded ${
                              isDark ? 'text-[var(--muted)] hover:bg-[var(--surface-2)]' : 'text-[var(--muted)] hover:bg-[var(--surface-2)]'
                            }`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                        <p className={`font-mono text-xs mt-1 ${
                          isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'
                        }`}>
                          {notification.message}
                        </p>
                        <p className={`font-mono text-[10px] mt-1 ${
                          isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'
                        }`}>
                          {notification.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
