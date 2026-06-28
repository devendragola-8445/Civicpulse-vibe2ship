import React from 'react';
import { 
  Bell, Check, MessageSquare, ThumbsUp, CheckCircle2, Sparkles, X, Eye
} from 'lucide-react';
import { CivicNotification } from '../types';

interface NotificationCenterProps {
  notifications: CivicNotification[];
  isOpen: boolean;
  onClose: () => void;
  onMarkAllRead: () => void;
  onNotificationClick: (notificationId: string, reportId?: string) => void;
}

export default function NotificationCenter({
  notifications,
  isOpen,
  onClose,
  onMarkAllRead,
  onNotificationClick
}: NotificationCenterProps) {
  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <>
      {/* Click-outside backdrop overlay */}
      <div 
        className="fixed inset-0 z-40" 
        onClick={onClose} 
      />

      {/* Dropdown Container */}
      <div 
        id="notification-center-dropdown"
        className="absolute right-0 top-12 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 animate-fade-in text-left max-h-[480px] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-2">
          <div className="flex items-center space-x-2">
            <Bell className="w-4 h-4 text-indigo-400 animate-pulse" />
            <span className="text-xs font-bold font-sans text-slate-200">Citizen Alerts</span>
            {unreadCount > 0 && (
              <span className="text-[10px] bg-indigo-500 text-white font-bold font-mono px-1.5 py-0.5 rounded-full">
                {unreadCount} NEW
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={onMarkAllRead}
                className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold font-mono flex items-center gap-1 transition-colors hover:underline"
              >
                <Check className="w-3 h-3" />
                <span>Mark all read</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-200 p-0.5 hover:bg-slate-800/60 rounded-lg transition-all"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-1.5 py-1">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
              <div className="w-10 h-10 bg-slate-950 rounded-full border border-slate-800 flex items-center justify-center text-slate-600 mb-3">
                <Bell className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-400">All quiet for now</p>
              <p className="text-[10px] text-slate-500 mt-1 max-w-[200px]">
                We will notify you here when citizens verify, comment on, or resolve your incident reports.
              </p>
            </div>
          ) : (
            notifications.map((notif) => {
              // Icon based on type
              const iconAndColor = {
                verify: {
                  icon: <ThumbsUp className="w-3.5 h-3.5 text-blue-400" />,
                  bg: 'bg-blue-500/10 border-blue-500/20'
                },
                comment: {
                  icon: <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />,
                  bg: 'bg-indigo-500/10 border-indigo-500/20'
                },
                resolve: {
                  icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />,
                  bg: 'bg-emerald-500/10 border-emerald-500/20'
                },
                general: {
                  icon: <Sparkles className="w-3.5 h-3.5 text-purple-400" />,
                  bg: 'bg-purple-500/10 border-purple-500/20'
                }
              }[notif.type];

              return (
                <div
                  key={notif.id}
                  onClick={() => onNotificationClick(notif.id, notif.reportId)}
                  className={`group relative flex items-start gap-3 p-2.5 rounded-xl border transition-all cursor-pointer text-left ${
                    notif.unread 
                      ? 'bg-slate-800/45 border-slate-700/80 hover:bg-slate-800/80' 
                      : 'bg-slate-950/40 border-slate-800/50 hover:bg-slate-900/60'
                  }`}
                >
                  {/* Indicator Dot */}
                  {notif.unread && (
                    <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
                  )}

                  {/* Avatar or Icon */}
                  {notif.authorAvatar ? (
                    <div className="relative shrink-0">
                      <img 
                        src={notif.authorAvatar} 
                        alt={notif.authorName || "Citizen Avatar"} 
                        className="w-8 h-8 rounded-full border border-indigo-500/30 object-cover"
                      />
                      <div className={`absolute -bottom-1 -right-1 p-0.5 rounded-full border ${iconAndColor.bg} bg-slate-900`}>
                        {iconAndColor.icon}
                      </div>
                    </div>
                  ) : (
                    <div className={`p-2 rounded-xl border shrink-0 ${iconAndColor.bg}`}>
                      {iconAndColor.icon}
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <p className="text-[11px] font-bold text-slate-200 truncate group-hover:text-indigo-400 transition-colors">
                        {notif.title}
                      </p>
                      <span className="text-[9px] font-mono text-slate-500 shrink-0">
                        {notif.timestamp}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                      {notif.message}
                    </p>
                    
                    {notif.reportTitle && (
                      <div className="mt-1 flex items-center gap-1">
                        <span className="text-[8px] font-mono font-semibold px-1 py-0.5 bg-slate-950/80 rounded border border-slate-800 text-indigo-400 max-w-[200px] truncate block">
                          📌 {notif.reportTitle}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
