import React from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  message,
  confirmLabel,
  destructive = true,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-sm rounded-2xl border border-[#E0E2E4] bg-white p-6 shadow-xl">
        <h3
          id="confirm-dialog-title"
          className="text-base font-bold text-[#2B2C2E]"
        >
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#6E7073]">{message}</p>
        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-xl border border-[#D5D8DC] bg-white px-4 py-2 text-sm font-semibold text-[#3D3E40] transition-colors hover:bg-[#F4F5F6]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              destructive
                ? 'bg-[#C62828] text-white hover:bg-[#A51D1D]'
                : 'bg-[#3D3E40] text-[#FFCC00] hover:bg-[#2B2C2E]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
