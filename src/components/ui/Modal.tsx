"use client";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

/** Accessible modal built on <dialog> (focus trap, Esc to close, backdrop). */
export function Modal({ open, onClose, title, subtitle, children, width = "max-w-[560px]" }: { open: boolean; onClose: () => void; title: string; subtitle?: string; children: ReactNode; width?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="modal-title"
      className={`m-auto w-[calc(100%-2rem)] ${width} rounded-3xl bg-white p-0 shadow-2xl`}>
      {open && (
        <div className="relative">
          <div className="bg-gradient-to-b from-ink-50 to-white px-6 pb-2 pt-8 text-center sm:px-8">
            <button type="button" onClick={onClose} aria-label="Close" className="absolute right-5 top-5 rounded-lg p-1 text-ink-700 hover:bg-ink-50"><X size={20} /></button>
            <h2 id="modal-title" className="text-2xl font-medium text-ink-850">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-ink-700">{subtitle}</p>}
          </div>
          <div className="px-6 pb-6 pt-4 sm:px-8">{children}</div>
        </div>
      )}
    </dialog>
  );
}
