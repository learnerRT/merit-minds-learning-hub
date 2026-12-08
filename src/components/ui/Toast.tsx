import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Bell, X } from 'lucide-react';

type ToastTone = 'success' | 'error' | 'alert';

interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  success: (message: string) => void;
  error: (message: string) => void;
  alert: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const push = useCallback((message: string, tone: ToastTone) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setItems((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 5200);
  }, []);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const value: ToastContextValue = {
    success: (m) => push(m, 'success'),
    error: (m) => push(m, 'error'),
    alert: (m) => push(m, 'alert'),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-[0_20px_40px_-20px_rgba(9,20,49,0.5)] ${
              item.tone === 'error'
                ? 'bg-red-50 border-red-200 text-red-900'
                : item.tone === 'alert'
                  ? 'bg-[var(--navy)] border-[var(--gold)] text-[var(--cream)]'
                  : 'bg-[var(--cream)] border-[var(--line)] text-[var(--ink)]'
            }`}
          >
            {item.tone === 'error' ? (
              <AlertCircle size={18} className="text-red-600 shrink-0 mt-0.5" />
            ) : item.tone === 'alert' ? (
              <Bell size={18} className="text-[var(--gold)] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 size={18} className="text-emerald-700 shrink-0 mt-0.5" />
            )}
            <p className="text-sm font-medium leading-snug flex-1">{item.message}</p>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Close notification"
              className="opacity-60 hover:opacity-100 p-0.5 shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
