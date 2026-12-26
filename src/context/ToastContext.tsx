import { useCallback, useMemo, useState, type ReactNode } from "react";
import { ToastContext } from "./toastState";
import type { Toast, ToastContextValue, ToastIcon } from "./toastTypes";

export type { Toast, ToastContextValue, ToastIcon };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    setToasts((current) => {
      const exists = current.some(
        (t) =>
          t.icon === toast.icon &&
          t.title === toast.title &&
          t.message === toast.message,
      );
      if (exists) return current;
      return [...current, { ...toast, id: crypto.randomUUID() }];
    });
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      toasts,
      addToast,
      removeToast,
    }),
    [toasts, addToast, removeToast],
  );

  return (
    <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
  );
}
