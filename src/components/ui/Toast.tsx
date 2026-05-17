"use client";

import { CheckCircle2, Info, XCircle } from "lucide-react";
import { classNames } from "@/utils/classNames";

export type ToastItem = {
  id: string;
  message: string;
  tone?: "info" | "success" | "error";
};

export function ToastStack({ items }: { items: ToastItem[] }) {
  if (!items.length) {
    return null;
  }

  return (
    <div className="toast-stack" aria-live="polite">
      {items.map((toast) => (
        <div className={classNames("toast glass liquid-toast", toast.tone === "error" && "feedback danger")} key={toast.id}>
          <span className="cluster">
            {toast.tone === "success" ? <CheckCircle2 size={18} /> : toast.tone === "error" ? <XCircle size={18} /> : <Info size={18} />}
            <strong>{toast.message}</strong>
          </span>
        </div>
      ))}
    </div>
  );
}
