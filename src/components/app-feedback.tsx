"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CheckCircle2, Moon, Sun, X, XCircle } from "lucide-react";

type Theme = "light" | "dark";
type Toast = {
  id: number;
  message: string;
  type: "success" | "error";
};

type AppFeedbackContextValue = {
  theme: Theme;
  toggleTheme: () => void;
  toast: {
    success: (message: string) => void;
    error: (message: string) => void;
  };
};

const AppFeedbackContext = createContext<AppFeedbackContextValue | null>(null);

export function AppFeedbackProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextToastId = useRef(0);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("clientflow-theme");
    if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const addToast = useCallback((type: Toast["type"], message: string) => {
    const id = nextToastId.current++;
    setToasts((current) => [...current, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 4500);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      window.localStorage.setItem("clientflow-theme", next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      toast: {
        success: (message: string) => addToast("success", message),
        error: (message: string) => addToast("error", message),
      },
    }),
    [addToast, theme, toggleTheme],
  );

  return (
    <AppFeedbackContext.Provider value={value}>
      {children}
      <div
        aria-atomic="false"
        aria-live="polite"
        className="fixed right-4 top-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
      >
        {toasts.map((toast) => {
          const Icon = toast.type === "success" ? CheckCircle2 : XCircle;
          return (
            <div
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-800 shadow-lg"
              key={toast.id}
              role={toast.type === "error" ? "alert" : "status"}
            >
              <Icon
                className={toast.type === "success" ? "text-emerald-600" : "text-red-600"}
                size={18}
              />
              <span className="min-w-0 flex-1">{toast.message}</span>
              <button
                aria-label="Dismiss notification"
                className="rounded p-0.5 text-slate-400 hover:text-slate-700"
                onClick={() =>
                  setToasts((current) => current.filter((item) => item.id !== toast.id))
                }
                type="button"
              >
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </AppFeedbackContext.Provider>
  );
}

export function useAppFeedback() {
  const context = useContext(AppFeedbackContext);
  if (!context) {
    throw new Error("useAppFeedback must be used within AppFeedbackProvider");
  }
  return context;
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useAppFeedback();
  const Icon = theme === "dark" ? Sun : Moon;

  return (
    <button
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
      onClick={toggleTheme}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      type="button"
    >
      <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
    </button>
  );
}
