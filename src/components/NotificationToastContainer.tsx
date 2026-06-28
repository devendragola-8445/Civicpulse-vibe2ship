import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, Bell, AlertCircle, Sparkles, X, ArrowRight, MessageSquare, ThumbsUp, MapPin
} from 'lucide-react';
import { ToastMessage } from '../types';

interface NotificationToastContainerProps {
  toasts: ToastMessage[];
  onClose: (id: string) => void;
  onActionClick?: (reportId: string) => void;
}

export default function NotificationToastContainer({
  toasts,
  onClose,
  onActionClick
}: NotificationToastContainerProps) {
  return (
    <div 
      id="toast-container"
      className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem 
            key={toast.id} 
            toast={toast} 
            onClose={onClose} 
            onActionClick={onActionClick} 
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

interface ToastItemProps {
  key?: string;
  toast: ToastMessage;
  onClose: (id: string) => void;
  onActionClick?: (reportId: string) => void;
}

function ToastItem({ toast, onClose, onActionClick }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(toast.id);
    }, 6000); // Clear after 6 seconds

    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  // Style configurations based on type
  const config = {
    success: {
      bg: 'bg-emerald-950/95 border-emerald-500/30 text-emerald-200',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
      progressBg: 'bg-emerald-500',
      badge: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    },
    info: {
      bg: 'bg-slate-900/95 border-indigo-500/30 text-slate-200',
      icon: <Bell className="w-5 h-5 text-indigo-400 shrink-0 animate-bounce-slow" />,
      progressBg: 'bg-indigo-500',
      badge: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
    },
    warning: {
      bg: 'bg-amber-950/95 border-amber-500/30 text-amber-200',
      icon: <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />,
      progressBg: 'bg-amber-500',
      badge: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
    },
    celebrate: {
      bg: 'bg-gradient-to-r from-purple-950/95 to-slate-900/95 border-purple-500/40 text-purple-100 shadow-purple-500/10 shadow-lg',
      icon: <Sparkles className="w-5 h-5 text-purple-400 shrink-0 animate-pulse" />,
      progressBg: 'bg-gradient-to-r from-purple-500 to-indigo-500',
      badge: 'text-purple-300 bg-purple-500/15 border-purple-500/20'
    }
  }[toast.type];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 50, scale: 0.93 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
      className={`pointer-events-auto relative w-full flex flex-col rounded-2xl border p-4 shadow-xl backdrop-blur-md overflow-hidden ${config.bg}`}
    >
      {/* Toast Content */}
      <div className="flex gap-3">
        {config.icon}
        <div className="flex-1 min-w-0 pr-4">
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <span className="text-xs font-bold font-sans tracking-tight">{toast.title}</span>
            <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border capitalize ${config.badge}`}>
              {toast.type === 'celebrate' ? 'Level Reward' : toast.type}
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">{toast.message}</p>
          
          {toast.reportId && onActionClick && (
            <button
              onClick={() => onActionClick(toast.reportId!)}
              className="mt-2.5 flex items-center gap-1 text-[10px] text-indigo-400 hover:text-indigo-300 font-bold font-mono group transition-all"
            >
              <span>Inspect Incident Node</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </button>
          )}
        </div>

        {/* Close Button */}
        <button
          onClick={() => onClose(toast.id)}
          className="absolute top-3 right-3 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 p-1 rounded-lg transition-all"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Progress Animation Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-slate-800/40">
        <motion.div 
          initial={{ width: '100%' }}
          animate={{ width: 0 }}
          transition={{ duration: 6, ease: 'linear' }}
          className={`h-full ${config.progressBg}`}
        />
      </div>
    </motion.div>
  );
}
