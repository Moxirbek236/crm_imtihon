

import React from "react";
import { toast } from "sonner";
import { Info, CheckCircle, AlertTriangle, AlertCircle } from "lucide-react";

type NotificationType = "info" | "success" | "warning" | "error";

interface NotificationConfig {
  title: string;
  message: string;
  action?: { label: string; onClick: () => void };
  duration?: number;
}

const icons: Record<NotificationType, React.ElementType> = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  error: AlertCircle,
};

const variantStyles: Record<NotificationType, string> = {
  info: "bg-blue-50 border-blue-200 text-blue-900",
  success: "bg-green-50 border-green-200 text-green-900",
  warning: "bg-amber-50 border-amber-200 text-amber-900",
  error: "bg-red-50 border-red-200 text-red-900",
};

// 🔔 notify factory
export const createNotify = () => {
  const show = (type: NotificationType, config: NotificationConfig) => {
    const Icon = icons[type];
    toast.custom(
      (t) => (
        <div
          className={`rounded-lg border p-4 shadow-sm flex items-start gap-3 ${variantStyles[type]} w-[360px]`}
        >
          <Icon className="w-5 h-5 mt-1 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold">{config.title}</h3>
            <p className="text-sm mt-1">{config.message}</p>
            {config.action && (
              <button
                onClick={() => {
                  config.action?.onClick();
                  toast.dismiss(t);
                }}
                className="mt-2 text-sm font-medium text-blue-600 hover:underline"
              >
                {config.action.label}
              </button>
            )}
          </div>
          <button
            onClick={() => toast.dismiss(t)}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
      ),
      {
        duration: config.duration ?? 5000,
      }
    );
  };

  return {
    info: (config: NotificationConfig) => show("info", config),
    success: (config: NotificationConfig) => show("success", config),
    warning: (config: NotificationConfig) => show("warning", config),
    error: (config: NotificationConfig) => show("error", config),
  };
};
