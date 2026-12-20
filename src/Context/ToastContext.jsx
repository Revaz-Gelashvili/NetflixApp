import React, { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ToastContext } from "./contexts";
import { CheckIcon, CloseIcon, InfoIcon } from "../Components/Icons/Icons";

const TONES = {
  success: { icon: CheckIcon, color: "text-emerald-400" },
  error: { icon: InfoIcon, color: "text-red-400" },
  info: { icon: InfoIcon, color: "text-neutral-300" },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback(
    (id) => setToasts((list) => list.filter((t) => t.id !== id)),
    [],
  );

  const show = useCallback(
    (message, { type = "info", action, duration = 4000 } = {}) => {
      const id = ++nextId.current;
      setToasts((list) => [...list.slice(-2), { id, message, type, action }]);
      setTimeout(() => dismiss(id), duration);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ show, dismiss }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-100 flex flex-col items-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-end sm:p-6"
      >
        {toasts.map((toast) => {
          const { icon: Icon, color } = TONES[toast.type] ?? TONES.info;
          return (
            <div
              key={toast.id}
              role="status"
              className="toast-in pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border border-white/10 bg-neutral-900/95 px-4 py-3 text-sm text-white shadow-2xl shadow-black/60 backdrop-blur"
            >
              <Icon className={`size-5 shrink-0 ${color}`} />
              <p className="flex-1 leading-snug">{toast.message}</p>
              {toast.action &&
                (toast.action.to ? (
                  <Link
                    to={toast.action.to}
                    state={toast.action.state}
                    onClick={() => dismiss(toast.id)}
                    className="shrink-0 font-semibold text-red-400 hover:text-red-300"
                  >
                    {toast.action.label}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      toast.action.onClick();
                      dismiss(toast.id);
                    }}
                    className="shrink-0 font-semibold text-red-400 hover:text-red-300"
                  >
                    {toast.action.label}
                  </button>
                ))}
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss"
                className="-mr-1 shrink-0 rounded p-1 text-neutral-500 hover:text-white"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
