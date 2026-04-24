import React, { createContext, useContext, useState, useCallback } from "react";
import ReactDOM from "react-dom";

const ToastContext = createContext(null);

let toastId = 0;

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastSystem or ToastProvider");
  return ctx;
}

function borderClass(type) {
  switch (type) {
    case "success": return "border-l-4 border-success";
    case "error":   return "border-l-4 border-danger";
    case "info":
    default:        return "border-l-4 border-gold";
  }
}

function iconFor(type) {
  switch (type) {
    case "success": return "✅";
    case "error":   return "❌";
    case "info":
    default:        return "ℹ️";
  }
}

function ToastItem({ toast }) {
  return (
    <div
      className={`flex items-start gap-3 bg-card text-cream rounded-xl px-4 py-3 shadow-2xl min-w-[280px] max-w-sm ${borderClass(toast.type)}`}
      style={{ animation: "toastSlideIn 0.3s ease forwards" }}
    >
      <span className="text-lg flex-shrink-0 mt-0.5">{iconFor(toast.type)}</span>
      <p className="text-sm leading-snug">{toast.message}</p>
    </div>
  );
}

// All-in-one provider + toast renderer
export function ToastSystem({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info") => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {ReactDOM.createPortal(
        <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-3 pointer-events-none">
          {toasts.map((t) => (
            <ToastItem key={t.id} toast={t} />
          ))}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
}

// Standalone provider (without renderer) — for use with ToastContainer
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info") => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, _toasts: toasts }}>
      {children}
    </ToastContext.Provider>
  );
}
