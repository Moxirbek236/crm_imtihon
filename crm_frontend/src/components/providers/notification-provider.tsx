// NotificationContext.tsx
import React, { createContext, useContext, useState } from 'react';
import { X, Info, AlertCircle, AlertTriangle, CheckCircle } from 'lucide-react';

type NotificationType = 'info' | 'success' | 'warning' | 'error';

interface NotificationConfig {
  type: NotificationType;
  title: string;
  message: string;
  action?: { label: string; onClick: () => void };
  duration?: number;
}

interface Notification extends NotificationConfig {
  id: number;
}

const NotificationContext = createContext<{
  notify: (config: NotificationConfig) => void;
} | null>(null);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotification must be used within NotificationProvider');
  return context;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const notify = (config: NotificationConfig) => {
    const id = Date.now() + Math.random();
    const notification = { id, ...config };
    setNotifications(prev => [...prev, notification]);

    if (config.duration !== 0) {
      setTimeout(() => {
        removeNotification(id);
      }, config.duration || 5000);
    }
  };

  const removeNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getIcon = (type: NotificationType) => {
    const iconProps = { className: "w-5 h-5 flex-shrink-0" };
    switch (type) {
      case 'success':
        return <CheckCircle {...iconProps} className="w-5 h-5 flex-shrink-0 text-green-600" />;
      case 'error':
        return <AlertCircle {...iconProps} className="w-5 h-5 flex-shrink-0 text-red-600" />;
      case 'warning':
        return <AlertTriangle {...iconProps} className="w-5 h-5 flex-shrink-0 text-amber-600" />;
      default:
        return <Info {...iconProps} className="w-5 h-5 flex-shrink-0 text-blue-600" />;
    }
  };

  const getStyles = (type: NotificationType) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-amber-50 border-amber-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      
      <div className="fixed top-4 right-4 left-4 md:left-auto md:w-[600px] z-50 space-y-3">
        {notifications.map(notif => (
          <div
            key={notif.id}
            className={`${getStyles(notif.type)} border rounded-lg shadow-sm p-4 flex items-start gap-3 animate-slideIn`}
          >
            {getIcon(notif.type)}
            
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-gray-900 mb-1">
                {notif.title}
              </h3>
              <p className="text-sm text-gray-600 mb-2">
                {notif.message}
              </p>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => removeNotification(notif.id)}
                  className="text-sm font-medium text-gray-700 hover:text-gray-900"
                >
                  Yopish
                </button>
                {notif.action && (
                  <button
                    onClick={notif.action.onClick}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    {notif.action.label}
                  </button>
                )}
              </div>
            </div>

            <button
              onClick={() => removeNotification(notif.id)}
              className="text-gray-400 hover:text-gray-600 flex-shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>
      
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>
    </NotificationContext.Provider>
  );
};