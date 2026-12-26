'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ReaderDialogProps {
  variant?: 'note' | 'gallery';
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

export default function ReaderDialog({ variant = 'gallery', title, subtitle, onClose, children }: ReaderDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      data-reader={variant}
      aria-label={title}
      onCancel={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      className="reader m-auto max-w-none overflow-hidden bg-background text-foreground"
    >
      <div className="reader-layout flex flex-col">
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-neutral-200">
          <div className="min-w-0">
            <h2 className="font-semibold wrap-anywhere text-primary">{title}</h2>
            {subtitle && <p className="text-sm text-neutral-500">{subtitle}</p>}
          </div>
          <button type="button" className="icon-link shrink-0" onClick={onClose} aria-label="Close">
            <X size={20} aria-hidden />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
