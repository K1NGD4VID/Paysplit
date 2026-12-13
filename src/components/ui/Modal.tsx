"use client";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

/** Accessible modal built on <dialog> (focus trap, Esc to close, blurred backdrop, striped header band). */
export function Modal({ open, onClose, title, subtitle, children, width = "max-w-[560px]" }: { open: boolean; onClose: () => void; title: string; subtitle?: string; children: ReactNode; width?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="modal-title"
      className={`modal-shadow m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] ${width} overflow-y-auto rounded-[20px] bg-white p-0 max-md:mb-0 max-md:mt-auto max-md:w-full max-md:max-w-none max-md:rounded-b-none`}>
      {open && (
        <div className="relative">
          <div className="modal-band border-b border-ink-100 px-6 pb-7 pt-11 text-center sm:px-[52px]">
            <button type="button" onClick={onClose} aria-label="Close" className="absolute right-5 top-5 rounded-lg p-1 text-ink-700 hover:bg-ink-50"><X size={20} /></button>
            <h2 id="modal-title" className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink-850">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-ink-700">{subtitle}</p>}
          </div>
          <div className="px-6 pb-6 pt-5 sm:px-[52px]">{children}</div>
        </div>
      )}
    </dialog>
  );
}
