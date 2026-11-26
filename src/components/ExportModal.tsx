import {Eye, FileText, Printer, X} from 'lucide-react';
import React, {useState} from 'react';
import type {ExportMode, SessionState} from '../types/sca';
import {PrintSheet} from './PrintSheet';

interface ExportModalProps {
  open: boolean;
  session: SessionState;
  exportMode: ExportMode;
  onSelectMode: (mode: ExportMode) => void;
  onPrint: (mode: ExportMode) => void;
  onClose: () => void;
}

const EXPORT_OPTIONS: Array<{
  mode: ExportMode;
  title: string;
  description: string;
}> = [
  {
    mode: 'all',
    title: 'All 4 CVA Forms (Complete Packet)',
    description: 'Physical, Descriptive, Affective, and Extrinsic sheets',
  },
  {
    mode: 'combined',
    title: 'Combined Form (Descriptive + Affective)',
    description: 'Official side-by-side 1-page cupping sheet per sample',
  },
  {
    mode: 'physical',
    title: 'Physical Form Only',
    description: 'Green color, moisture %, Cat 1 & 2 defects, and screen sizes',
  },
  {
    mode: 'descriptive',
    title: 'Descriptive Form Only',
    description: '0–15 intensity scales, CATA checkboxes, lexicon, and notes',
  },
  {
    mode: 'affective',
    title: 'Affective Form Only',
    description: '1–9 hedonic scores, cup defects, and final CVA score',
  },
  {
    mode: 'extrinsic',
    title: 'Extrinsic Form Only',
    description: 'Farming, Processing, Trading, Certifications, and Awards',
  },
];

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  session,
  exportMode,
  onSelectMode,
  onPrint,
  onClose,
}) => {
  const [showPreview, setShowPreview] = useState(false);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-[#E0E2E4] bg-white shadow-2xl sm:rounded-2xl ${
          showPreview ? 'max-w-4xl' : 'max-w-lg'
        }`}
      >
        {/* Drag handle on mobile */}
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-[#D1D3D4] sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EFEFEF] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-[#7A5E00]" aria-hidden="true" />
            <div>
              <h2
                id="export-modal-title"
                className="text-base font-bold text-[#2B2C2E]"
              >
                Export Official SCA PDF
              </h2>
              <p className="text-xs text-[#808285] tabular-nums">
                {session.samples.length}{' '}
                {session.samples.length === 1 ? 'sample' : 'samples'} · A4
                Portrait
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#808285] hover:bg-[#F4F5F6] hover:text-[#2B2C2E]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="space-y-2.5" role="radiogroup" aria-label="PDF Export Mode">
            {EXPORT_OPTIONS.map((opt) => {
              const active = exportMode === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectMode(opt.mode)}
                  className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-[#3D3E40] bg-[#FFF8D6]'
                      : 'border-[#E0E2E4] bg-white hover:border-[#808285]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-[#2B2C2E]">
                      {opt.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[#6E7073]">
                      {opt.description}
                    </div>
                  </div>
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      active
                        ? 'border-[#3D3E40] bg-[#FFCC00]'
                        : 'border-[#C5C7C9] bg-white'
                    }`}
                    aria-hidden="true"
                  >
                    {active && (
                      <span className="h-2 w-2 rounded-full bg-[#3D3E40]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#EFEFEF] pt-3">
            <p className="text-xs text-[#6E7073]">
              Enable Background Graphics in your browser print dialog to preserve intensity bars.
            </p>
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="ml-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D5D8DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#2B2C2E] hover:bg-[#F4F5F6] whitespace-nowrap shrink-0"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              {showPreview ? 'Hide Preview' : 'Preview Sheet'}
            </button>
          </div>

          {showPreview && (
            <div className="mt-4 overflow-x-auto rounded-xl border border-[#E0E2E4] bg-[#F4F5F6] p-3">
              <div className="min-w-[640px]">
                <PrintSheet session={session} mode={exportMode} preview />
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="flex items-center justify-end gap-2.5 border-t border-[#EFEFEF] bg-[#FAFAFB] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-[#D5D8DC] bg-white px-4 py-2 text-sm font-semibold text-[#3D3E40] hover:bg-[#F4F5F6]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onPrint(exportMode)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#3D3E40] px-5 py-2 text-sm font-bold text-[#FFCC00] transition-colors hover:bg-[#2B2C2E]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Save as PDF / Print
          </button>
        </div>
      </div>
    </div>
  );
};
