import { createPortal } from "react-dom";
import type {
  Toast as ToastData,
  ToastIcon,
} from "../../../context/toastState";
import { useToast } from "../../../hooks/useToast";
import AlertIcon from "../../icons/states/AlertIcon";
import ErrorIcon from "../../icons/feedback/ErrorIcon";
import InfoIcon from "../../icons/feedback/InfoIcon";
import SuccessIcon from "../../icons/feedback/SuccessIcon";
import XIcon from "../../icons/actions/XIcon";
import type { IconProps } from "../../icons/types";
import type { ComponentType } from "react";
import { useEffect, useRef } from "react";

const toastIcons: Record<
  ToastIcon,
  { Icon: ComponentType<IconProps>; color: string }
> = {
  alert: { Icon: AlertIcon, color: "text-yellow-600" },
  error: { Icon: ErrorIcon, color: "text-red-600" },
  info: { Icon: InfoIcon, color: "text-blue-600" },
  success: { Icon: SuccessIcon, color: "text-green-500" },
};

function ToastItem({
  toast,
  onClose,
}: {
  toast: ToastData;
  onClose: (id: string) => void;
}) {
  const { Icon, color } = toastIcons[toast.icon];

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onClose(toast.id);
    }, 10000);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [toast.id, onClose]);

  return (
    <div
      role="status"
      className="bg-white border border-neutral-200 dark:bg-neutral-900 dark:border-neutral-800 shadow-md rounded-xl p-3"
    >
      <div className="flex items-center gap-2">
        <Icon className={`size-4 ${color}`} fill={true} />
        <p className="m-0 flex-1 text-sm font-medium text-neutral-700 dark:text-neutral-300">
          {toast.title}
        </p>
        <button
          type="button"
          onClick={() => onClose(toast.id)}
          className="text-neutral-500 dark:text-neutral-400 cursor-pointer"
        >
          <XIcon className="size-4" />
        </button>
      </div>
      {toast.message && (
        <p className="m-0 mt-1 pl-6 text-sm text-neutral-500 dark:text-neutral-400">
          {toast.message}
        </p>
      )}
    </div>
  );
}

export function Toast() {
  const { removeToast, toasts } = useToast();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (toasts.length === 0) {
      element.hidePopover();
      return;
    }
    if (element.matches(":popover-open")) element.hidePopover();
    element.showPopover();
  }, [toasts]);

  return createPortal(
    <div
      ref={ref}
      popover="manual"
      className="fixed inset-auto bottom-6 right-6 m-0 flex w-80 flex-col gap-2 border-0 bg-transparent p-0"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={removeToast} />
      ))}
    </div>,
    document.body,
  );
}
