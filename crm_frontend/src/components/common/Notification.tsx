import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Bell, X, FileText, Users } from "lucide-react";

interface Notification {
  id: string;
  user: {
    name: string;
    avatar: string;
  };
  action: string;
  target?: string;
  time: string;
  isOnline?: boolean;
  file?: {
    name: string;
    size: string;
    type: string;
  };
}

export default function Notification() {
  const [open, setOpen] = useState(false);

  const notifications: Notification[] = [
   
  ];

  return (
    <>
      <Button
        variant="outline"
        size="icon"
        className="bg-white w-9 h-9 shadow-none border-none relative"
        onClick={() => setOpen(!open)}
      >
        <Bell className="w-6 h-6 text-gray-600" />
      </Button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40"
        />
      )}

      <div
        className={`fixed top-0 right-0 h-screen w-[360px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Notifications
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className="px-6 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <div className="flex gap-3">
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <img
                      src={notification.user.avatar}
                      alt={notification.user.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    {notification.isOnline && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">
                          <span className="font-semibold">
                            {notification.user.name}
                          </span>{" "}
                          <span className="text-gray-600">
                            {notification.action}
                          </span>{" "}
                          {notification.target && (
                            <span className="text-purple-600 font-medium">
                              {notification.target}
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {notification.time}
                        </p>
                      </div>
                      <span className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0 mt-1.5"></span>
                    </div>

                    {/* File Attachment */}
                    {notification.file && (
                      <div className="mt-3 flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <div
                          className={`w-10 h-10 rounded flex items-center justify-center flex-shrink-0 ${
                            notification.file.type === "pdf"
                              ? "bg-red-100"
                              : "bg-blue-100"
                          }`}
                        >
                          <FileText
                            size={20}
                            className={
                              notification.file.type === "pdf"
                                ? "text-red-600"
                                : "text-blue-600"
                            }
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {notification.file.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {notification.file.size}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}