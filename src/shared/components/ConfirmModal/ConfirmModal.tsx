import { useEffect, useId, useRef } from "react";
import Button from "../Button/Button";

interface ConfirmModalProps {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmModal({
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  busy = false,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    return () => {
      element.close();
    };
  }, []);

  return (
    <div className="bg-modal">
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-auto max-w-sm rounded-2xl bg-white p-0 text-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
        onCancel={(event) => {
          event.preventDefault();
          if (!busy) onClose();
        }}
      >
        <div className="px-6 py-5">
          <h2
            id={titleId}
            className="m-0 text-base text-neutral-800 dark:text-neutral-100"
          >
            {title}
          </h2>
          {message && (
            <p className="m-0 mt-2 text-sm text-neutral-500 dark:text-neutral-400">
              {message}
            </p>
          )}
          <div className="mt-5 flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              type="button"
              onClick={onClose}
              disabled={busy}
            >
              {cancelLabel}
            </Button>
            <Button size="sm" type="button" onClick={onConfirm} disabled={busy}>
              {confirmLabel}
            </Button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
