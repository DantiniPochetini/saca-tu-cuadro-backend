import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";

const ToastContext = createContext(null);

const TONES = {
  success: {
    icon: CheckCircle2,
    accent: "text-emerald-500",
    bar: "bg-emerald-500",
  },
  error: {
    icon: XCircle,
    accent: "text-rose-500",
    bar: "bg-rose-500",
  },
  warning: {
    icon: AlertTriangle,
    accent: "text-amber-500",
    bar: "bg-amber-500",
  },
  info: {
    icon: Info,
    accent: "text-cyan-500",
    bar: "bg-cyan-500",
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (options, type = "info") => {
      const config =
        typeof options === "string" ? { message: options } : options || {};
      const id = ++counter.current;
      const toast = {
        id,
        type: config.type || type,
        title: config.title || null,
        message: config.message || config.description || "",
        duration: config.duration ?? 5000,
      };
      setToasts((prev) => [...prev.slice(-3), toast]);
      if (toast.duration > 0) {
        window.setTimeout(() => dismiss(id), toast.duration);
      }
      return id;
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      toast: push,
      success: (message, title) => push({ message, title, type: "success" }),
      error: (message, title) => push({ message, title, type: "error" }),
      warning: (message, title) => push({ message, title, type: "warning" }),
      info: (message, title) => push({ message, title, type: "info" }),
      dismiss,
    }),
    [push, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-3 top-3 z-[120] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-4 sm:top-4 sm:w-[380px]">
        {toasts.map((toast) => {
          const tone = TONES[toast.type] || TONES.info;
          const Icon = tone.icon;
          return (
            <div
              key={toast.id}
              role="status"
              className="animate-pop pointer-events-auto relative w-full overflow-hidden rounded-2xl border border-line bg-surface/95 p-3.5 pr-10 shadow-2xl backdrop-blur-xl"
            >
              <span className={`absolute inset-y-0 left-0 w-1 ${tone.bar}`} />
              <div className="flex gap-3 pl-1">
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${tone.accent}`} />
                <div className="min-w-0">
                  {toast.title && (
                    <p className="text-sm font-semibold text-ink">{toast.title}</p>
                  )}
                  <p className="text-sm leading-snug text-muted">{toast.message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="absolute right-2.5 top-2.5 rounded-lg p-1 text-muted transition hover:bg-surface-2 hover:text-ink"
                aria-label="Cerrar notificación"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast debe usarse dentro de ToastProvider");
  return context;
}
