import {
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Download,
  FileText,
  Globe,
  MessageSquare,
  Plus,
  RotateCcw,
  Scale,
  Star,
  Upload,
  type LucideIcon,
} from 'lucide-react';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {AffectiveForm} from './components/AffectiveForm';
import {ChatDrawer} from './components/ChatDrawer';
import {ConfirmDialog} from './components/ConfirmDialog';
import {DescriptiveForm} from './components/DescriptiveForm';
import {ExportModal} from './components/ExportModal';
import {ExtrinsicForm} from './components/ExtrinsicForm';
import {KiaLogo} from './components/KiaLogo';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PhysicalForm} from './components/PhysicalForm';
import {PrintSheet} from './components/PrintSheet';
import {PWAInstallButton} from './components/PWAInstallButton';
import {SampleHeaderCard} from './components/SampleHeaderCard';
import type {CoffeeSample, ExportMode, FormTab, SessionState} from './types/sca';
import {
  STORAGE_KEY,
  calculateAffectiveScore,
  calculatePhysicalSummary,
  countSampleDescriptiveProgress,
  countSampleExtrinsicProgress,
  createEmptySample,
  createInitialSession,
  parseAndValidateSession,
  todayISO,
} from './utils/scaScoring';

function loadSavedSession(): SessionState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = parseAndValidateSession(raw);
      if (parsed) return parsed;
    }
  } catch {
    // Ignore storage access failures in private/restricted browsers
  }
  return createInitialSession();
}

export default function App() {
  const [session, setSession] = useState<SessionState>(loadSavedSession);
  const [metaExpanded, setMetaExpanded] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );
  const [exportOpen, setExportOpen] = useState(false);
  const [exportMode, setExportMode] = useState<ExportMode>('all');
  const [chatOpen, setChatOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'delete' | 'reset' | null>(
    null,
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const notify = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore quota errors
    }
  }, [session]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const activeSampleIndex = Math.min(
    session.activeSampleIndex,
    Math.max(0, session.samples.length - 1),
  );
  const activeSample = session.samples[activeSampleIndex];
  const activePhysSummary = calculatePhysicalSummary(activeSample.physical);
  const activeDescProgress = countSampleDescriptiveProgress(activeSample);
  const activeAffScore = calculateAffectiveScore(activeSample.affective);
  const activeExtProgress = countSampleExtrinsicProgress(activeSample.extrinsic);

  const updateActiveSample = useCallback(
    (updater: (prev: CoffeeSample) => CoffeeSample) => {
      setSession((prev) => {
        const idx = Math.min(
          prev.activeSampleIndex,
          Math.max(0, prev.samples.length - 1),
        );
        const nextSamples = prev.samples.map((s, i) =>
          i === idx ? updater(s) : s,
        );
        return {...prev, samples: nextSamples};
      });
    },
    [],
  );

  const switchTab = (tab: FormTab) => {
    setSession((prev) => ({...prev, activeTab: tab}));
  };

  const selectSample = (index: number) => {
    setSession((prev) => ({...prev, activeSampleIndex: index}));
  };

  const addSample = () => {
    setSession((prev) => {
      const nextNum = prev.samples.length + 1;
      const nextSamples = [...prev.samples, createEmptySample(nextNum)];
      return {
        ...prev,
        samples: nextSamples,
        activeSampleIndex: nextSamples.length - 1,
      };
    });
    notify('Added new coffee sample');
  };

  const duplicateSample = () => {
    setSession((prev) => {
      const idx = Math.min(
        prev.activeSampleIndex,
        Math.max(0, prev.samples.length - 1),
      );
      const source = prev.samples[idx];
      const clone: CoffeeSample = JSON.parse(JSON.stringify(source));
      clone.id = `sample-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      clone.sampleNo = `${source.sampleNo || `S-${idx + 1}`}-Copy`;
      const nextSamples = [...prev.samples, clone];
      return {
        ...prev,
        samples: nextSamples,
        activeSampleIndex: nextSamples.length - 1,
      };
    });
    notify('Sample duplicated');
  };

  const executeDeleteSample = () => {
    setSession((prev) => {
      if (prev.samples.length <= 1) return prev;
      const idx = Math.min(
        prev.activeSampleIndex,
        Math.max(0, prev.samples.length - 1),
      );
      const nextSamples = prev.samples.filter((_, i) => i !== idx);
      return {
        ...prev,
        samples: nextSamples,
        activeSampleIndex: Math.max(0, idx - 1),
      };
    });
    setConfirmAction(null);
    notify('Sample deleted');
  };

  const executeResetSession = () => {
    setSession((prev) => ({
      assessorName: prev.assessorName,
      date: todayISO(),
      purpose: '',
      activeTab: prev.activeTab,
      activeSampleIndex: 0,
      samples: [createEmptySample(1)],
    }));
    setConfirmAction(null);
    notify('Started a new cupping session');
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(session, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `KIA-Academy-SCA-CVA-${session.date || 'session'}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify('Session backup downloaded (JSON)');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = typeof ev.target?.result === 'string' ? ev.target.result : '';
      const restored = parseAndValidateSession(content);
      if (restored) {
        setSession(restored);
        notify(`Restored ${restored.samples.length} sample(s) from backup`);
      } else {
        notify('Invalid session backup file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePrintPDF = (mode: ExportMode) => {
    setExportMode(mode);
    setExportOpen(false);
    window.setTimeout(() => {
      window.print();
    }, 120);
  };

  const navTabs: Array<{
    key: FormTab;
    label: string;
    meta: string;
    icon: LucideIcon;
  }> = [
    {
      key: 'physical',
      label: 'Physical',
      meta: `${activePhysSummary.totalGreenDefects.toFixed(1)} def`,
      icon: Scale,
    },
    {
      key: 'descriptive',
      label: 'Descriptive',
      meta: `${activeDescProgress}/7`,
      icon: ClipboardList,
    },
    {
      key: 'affective',
      label: 'Affective',
      meta:
        activeAffScore.complete && activeAffScore.score !== null
          ? activeAffScore.score.toFixed(2)
          : `${activeAffScore.ratedCount}/8`,
      icon: Star,
    },
    {
      key: 'extrinsic',
      label: 'Extrinsic',
      meta: `${activeExtProgress}/5`,
      icon: Globe,
    },
  ];

  return (
    <>
      <div className="no-print min-h-screen bg-[#F4F5F6] pb-24 lg:pb-12">
        {/* Top Navigation Bar (Compact 56px — Strictly 3 Zones) */}
        <header className="sticky top-0 z-40 h-14 border-b-2 border-[#FFCC00] bg-[#3D3E40] text-white">
          <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
            {/* Zone 1: Brand Mark */}
            <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
              <KiaLogo variant="dark" className="h-8 w-auto" />
              <span className="hidden text-sm font-bold tracking-tight text-white sm:inline">
                SCA Coffee Value Assessment
              </span>
            </div>

            {/* Zone 2: Clean 4-Form Desktop Tabs */}
            <nav
              aria-label="Assessment Forms"
              role="tablist"
              className="hidden items-center gap-5 text-sm font-medium lg:flex"
            >
              {navTabs.map((tab) => {
                const active = session.activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchTab(tab.key)}
                    className={`min-h-[40px] border-b-2 px-1 py-1.5 transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      active
                        ? 'border-[#FFCC00] font-bold text-[#FFCC00]'
                        : 'border-transparent text-[#D1D3D4] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Single Primary Action */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => setExportOpen(true)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#FFCC00] px-4 py-2 text-xs font-bold text-[#2B2C2E] transition-colors hover:bg-[#FFE26A] whitespace-nowrap shrink-0"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Export PDF
              </button>
            </div>
          </div>
        </header>

        {/* Main Responsive Workspace */}
        <main className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* LEFT SIDEBAR (Desktop Sticky) / TOP CONTROLS (Mobile) */}
            <aside className="space-y-4 lg:sticky lg:top-20 lg:col-span-4 xl:col-span-3">
              {/* Session Info Card */}
              <section className="rounded-2xl border border-[#E0E2E4] bg-white p-4 sm:p-5">
                <button
                  type="button"
                  onClick={() => setMetaExpanded((v) => !v)}
                  aria-expanded={metaExpanded}
                  className="flex w-full items-center justify-between text-left"
                >
                  <div>
                    <h1 className="text-sm font-bold text-[#2B2C2E]">
                      Session Details
                    </h1>
                    <p className="text-xs text-[#808285] tabular-nums">
                      {session.assessorName.trim()
                        ? `${session.assessorName.trim()} · ${session.date || 'SCA CVA'}`
                        : 'All 4 Official SCA CVA Forms'}
                    </p>
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg text-[#808285] hover:bg-[#F4F5F6]">
                    {metaExpanded ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {metaExpanded && (
                  <div className="mt-4 space-y-3 border-t border-[#EFEFEF] pt-4">
                    <div>
                      <label
                        htmlFor="assessor-name"
                        className="mb-1 block text-xs font-bold uppercase tracking-wide text-[#808285]"
                      >
                        Assessor Name
                      </label>
                      <input
                        id="assessor-name"
                        type="text"
                        value={session.assessorName}
                        onChange={(e) =>
                          setSession((p) => ({...p, assessorName: e.target.value}))
                        }
                        placeholder="Full name"
                        className="min-h-[44px] w-full rounded-xl border border-[#D5D8DC] bg-white px-3 py-2 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="assessment-date"
                        className="mb-1 block text-xs font-bold uppercase tracking-wide text-[#808285]"
                      >
                        Date
                      </label>
                      <input
                        id="assessment-date"
                        type="date"
                        value={session.date}
                        onChange={(e) =>
                          setSession((p) => ({...p, date: e.target.value}))
                        }
                        className="min-h-[44px] w-full rounded-xl border border-[#D5D8DC] bg-white px-3 py-2 text-sm text-[#2B2C2E] tabular-nums focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="assessment-purpose"
                        className="mb-1 block text-xs font-bold uppercase tracking-wide text-[#808285]"
                      >
                        Purpose
                      </label>
                      <input
                        id="assessment-purpose"
                        type="text"
                        value={session.purpose}
                        onChange={(e) =>
                          setSession((p) => ({...p, purpose: e.target.value}))
                        }
                        placeholder="Green Buying, Roast QC, KIA Training..."
                        className="min-h-[44px] w-full rounded-xl border border-[#D5D8DC] bg-white px-3 py-2 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* Sample Roster */}
              <section className="rounded-2xl border border-[#E0E2E4] bg-white p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#2B2C2E]">
                    Samples ({session.samples.length})
                  </h2>
                  <button
                    type="button"
                    onClick={addSample}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#FFF8D6] px-3 py-1.5 text-xs font-bold text-[#2B2C2E] transition-colors hover:bg-[#FFCC00] whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Sample
                  </button>
                </div>

                <div
                  className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible"
                  role="tablist"
                  aria-label="Coffee Samples"
                >
                  {session.samples.map((s, idx) => {
                    const isActive = idx === activeSampleIndex;
                    const affRes = calculateAffectiveScore(s.affective);
                    const descCount = countSampleDescriptiveProgress(s);
                    const label = s.sampleNo.trim() || `Sample ${idx + 1}`;

                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => selectSample(idx)}
                        className={`flex min-h-[44px] shrink-0 items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left transition-colors lg:w-full ${
                          isActive
                            ? 'border-[#3D3E40] bg-[#3D3E40] text-white'
                            : 'border-[#E0E2E4] bg-[#FAFAFB] text-[#2B2C2E] hover:border-[#808285] hover:bg-white'
                        }`}
                      >
                        <span className="truncate text-xs font-bold">
                          {label}
                        </span>
                        <span
                          className={`text-[11px] font-semibold tabular-nums whitespace-nowrap ${
                            isActive ? 'text-[#FFCC00]' : 'text-[#808285]'
                          }`}
                        >
                          {affRes.complete && affRes.score !== null
                            ? affRes.score.toFixed(2)
                            : `${descCount}/7 desc`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Session Tools & Assistant (Desktop Sidebar) */}
              <section className="hidden rounded-2xl border border-[#E0E2E4] bg-white p-4 lg:block">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setChatOpen(true)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#3D3E40] px-3 py-2 text-xs font-bold text-[#FFCC00] transition-colors hover:bg-[#2B2C2E] whitespace-nowrap"
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    App Help &amp; CVA Chat
                  </button>

                  <button
                    type="button"
                    onClick={handleExportJSON}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D5D8DC] bg-white px-3 py-2 text-xs font-semibold text-[#3D3E40] transition-colors hover:bg-[#F4F5F6] whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Backup JSON
                  </button>

                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D5D8DC] bg-white px-3 py-2 text-xs font-semibold text-[#3D3E40] transition-colors hover:bg-[#F4F5F6] whitespace-nowrap"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Restore JSON
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmAction('reset')}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#FFCDD2] bg-[#FFF5F5] px-3 py-2 text-xs font-semibold text-[#C62828] transition-colors hover:bg-[#FFEBEE] whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    New Session
                  </button>

                  <div className="w-full pt-1 empty:hidden">
                    <PWAInstallButton />
                  </div>
                </div>
              </section>
            </aside>

            {/* RIGHT MAIN EVALUATION WORKSPACE */}
            <div className="space-y-5 lg:col-span-8 xl:col-span-9">
              {/* 4-Form Mode Switcher (Mobile / Tablet Only — Desktop uses Top Bar) */}
              <div
                className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#E0E2E4] bg-white p-1.5 sm:grid-cols-4 lg:hidden"
                role="tablist"
                aria-label="SCA CVA Form Mode"
              >
                {navTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = session.activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => switchTab(tab.key)}
                      className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition-colors duration-100 whitespace-nowrap ${
                        active
                          ? 'bg-[#FFCC00] text-[#2B2C2E]'
                          : 'bg-transparent text-[#6E7073] hover:bg-[#F4F5F6] hover:text-[#2B2C2E]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Sample Header (Shared across all 4 CVA Forms) */}
              <SampleHeaderCard
                sample={activeSample}
                sampleIndex={activeSampleIndex}
                totalSamples={session.samples.length}
                onChange={updateActiveSample}
                onDuplicate={duplicateSample}
                onRequestDelete={() => setConfirmAction('delete')}
              />

              {/* Active Evaluation Form */}
              {session.activeTab === 'physical' && (
                <PhysicalForm
                  sample={activeSample}
                  onChange={updateActiveSample}
                />
              )}
              {session.activeTab === 'descriptive' && (
                <DescriptiveForm
                  sample={activeSample}
                  onChange={updateActiveSample}
                  onNotify={notify}
                />
              )}
              {session.activeTab === 'affective' && (
                <AffectiveForm
                  sample={activeSample}
                  onChange={updateActiveSample}
                  onNotify={notify}
                />
              )}
              {session.activeTab === 'extrinsic' && (
                <ExtrinsicForm
                  sample={activeSample}
                  onChange={updateActiveSample}
                  onNotify={notify}
                />
              )}

              {/* Session Tools & PWA Install (Mobile Footer Section) */}
              <section className="rounded-2xl border border-[#E0E2E4] bg-white p-4 lg:hidden">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportJSON}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D5D8DC] bg-white px-3 py-2 text-xs font-semibold text-[#3D3E40] transition-colors hover:bg-[#F4F5F6] whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Backup JSON
                  </button>

                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D5D8DC] bg-white px-3 py-2 text-xs font-semibold text-[#3D3E40] transition-colors hover:bg-[#F4F5F6] whitespace-nowrap"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Restore JSON
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmAction('reset')}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#FFCDD2] bg-[#FFF5F5] px-3 py-2 text-xs font-semibold text-[#C62828] transition-colors hover:bg-[#FFEBEE] whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    New Session
                  </button>

                  <div className="w-full pt-1 empty:hidden">
                    <PWAInstallButton />
                  </div>
                </div>
              </section>

              <input
                ref={importInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportJSON}
                aria-label="Restore session from JSON file"
                className="hidden"
              />
            </div>
          </div>
        </main>

        {/* Floating App Help & CVA Chatbot Button */}
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          aria-label="Open CVA Sensory Assistant"
          className="fixed right-4 bottom-16 z-40 inline-flex h-12 items-center gap-2 rounded-2xl border border-[#FFCC00] bg-[#3D3E40] px-4 text-xs font-bold text-[#FFCC00] shadow-lg transition-transform hover:scale-[1.02] hover:bg-[#2B2C2E] lg:right-5 lg:bottom-5"
        >
          <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">Help &amp; Chat</span>
        </button>

        {/* Mobile Compact 4-Tab Bottom Bar (56px height — total sticky height 112px < 15% of 844px) */}
        <nav
          aria-label="Quick Mobile Navigation"
          className="fixed right-0 bottom-0 left-0 z-40 h-14 border-t border-[#E0E2E4] bg-white/95 backdrop-blur-md lg:hidden"
        >
          <div className="mx-auto grid h-full max-w-lg grid-cols-4 items-center px-1">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const active = session.activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => switchTab(tab.key)}
                  className={`flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
                    active ? 'text-[#2B2C2E]' : 'text-[#808285]'
                  }`}
                >
                  <Icon
                    className={`h-4.5 w-4.5 ${active ? 'text-[#7A5E00]' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Toast Feedback */}
        {toastMsg && (
          <div
            role="status"
            aria-live="polite"
            className="fixed top-16 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[#FFCC00] bg-[#2B2C2E] px-4 py-2 text-xs font-semibold text-[#FFCC00] shadow-lg whitespace-nowrap"
          >
            {toastMsg}
          </div>
        )}

        <OfflineIndicator />

        {/* Multi-Turn Gemini In-App Help & CVA Assistant Drawer */}
        <ChatDrawer
          open={chatOpen}
          activeTab={session.activeTab}
          activeSample={activeSample}
          onClose={() => setChatOpen(false)}
        />

        {/* PDF Export Modal */}
        <ExportModal
          open={exportOpen}
          session={session}
          exportMode={exportMode}
          onSelectMode={setExportMode}
          onPrint={handlePrintPDF}
          onClose={() => setExportOpen(false)}
        />

        {/* Safe Confirmation Dialog */}
        <ConfirmDialog
          open={confirmAction === 'delete'}
          title="Delete this sample?"
          message={`Remove "${activeSample.sampleNo || `Sample ${activeSampleIndex + 1}`}" and all of its CVA data across all 4 forms?`}
          confirmLabel="Delete Sample"
          onConfirm={executeDeleteSample}
          onCancel={() => setConfirmAction(null)}
        />

        <ConfirmDialog
          open={confirmAction === 'reset'}
          title="Start a new session?"
          message="This clears all current samples and scores from this device while keeping your assessor name."
          confirmLabel="Reset Session"
          onConfirm={executeResetSession}
          onCancel={() => setConfirmAction(null)}
        />
      </div>

      {/* Dedicated A4 Print / PDF Sheet */}
      <div id="sca-print-root">
        <PrintSheet session={session} mode={exportMode} />
      </div>
    </>
  );
}
