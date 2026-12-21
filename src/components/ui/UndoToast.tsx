import { useEffect } from "react";

const UNDO_TIMEOUT_MS = 5000;

interface UndoToastProps {
  message: string;
  onDismiss: () => void;
  onUndo: () => void;
}

// Remount (via key) to restart the timer for a new message.
export function UndoToast({ message, onDismiss, onUndo }: UndoToastProps) {
  useEffect(() => {
    const timeoutId = setTimeout(onDismiss, UNDO_TIMEOUT_MS);
    return () => clearTimeout(timeoutId);
  }, [onDismiss]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
      <div
        role="status"
        className="m3-elevated-high pointer-events-auto flex items-center gap-4 rounded-[22px] border border-outline-variant/40 bg-inverse-surface py-2 pr-2 pl-5 text-sm text-inverse-on-surface motion-safe:animate-rise-in"
      >
        <span>{message}</span>
        <button
          type="button"
          onClick={onUndo}
          className="state-layer overflow-hidden rounded-full px-4 py-2 font-bold text-inverse-primary motion-safe:transition-[background-color,border-radius] hover:bg-inverse-on-surface/10"
        >
          Undo
        </button>
      </div>
    </div>
  );
}
