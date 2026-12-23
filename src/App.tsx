import React, { useEffect, useMemo, useState } from 'react';
import {
  Map,
  ClipboardList,
  Radio,
  History,
  Database,
  User,
  CheckCircle2,
} from 'lucide-react';
import {
  AppState,
  AppView,
  Block,
  Farmer,
  FieldReport,
  ManualReading,
  RecommendationLog,
  UserAccount,
  UserRole,
} from './types';
import { createInitialState, STORAGE_KEY } from './data/seedData';
import { computeBlockStatus } from './utils/format';
import { PeatwiseLogo } from './components/PeatwiseLogo';
import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { BlockDetailView } from './components/BlockDetailView';
import { RecommendationView } from './components/RecommendationView';
import { FieldReportView } from './components/FieldReportView';
import { SensorView } from './components/SensorView';
import { HistoryView } from './components/HistoryView';
import { ManageDataView } from './components/ManageDataView';
import { ProfileView } from './components/ProfileView';

function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.blocks) || parsed.blocks.length === 0) {
      return createInitialState();
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

const NAV_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean }>;
}> = [
  { id: 'beranda', label: 'Beranda', icon: Map },
  { id: 'laporan', label: 'Laporan', icon: ClipboardList },
  { id: 'sensor', label: 'Sensor', icon: Radio },
  { id: 'riwayat', label: 'Riwayat', icon: History },
  { id: 'data', label: 'Data', icon: Database },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [view, setView] = useState<AppView>('beranda');
  const [selectedBlockId, setSelectedBlockId] = useState<string>('B');
  const [manualInputBlockId, setManualInputBlockId] = useState<string | null>(null);
  const [reportDefaultBlockId, setReportDefaultBlockId] = useState<string>('B');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [state]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3600);
  };

  const selectedBlock = useMemo(
    () => state.blocks.find((b) => b.id === selectedBlockId) ?? state.blocks[0],
    [state.blocks, selectedBlockId]
  );

  const navigateTo = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleLogin = (account: UserAccount) => {
    setState((prev) => ({
      ...prev,
      isLoggedIn: true,
      currentUser: account,
    }));
    navigateTo('beranda');
  };

  const handleLogout = () => {
    setState((prev) => ({ ...prev, isLoggedIn: false }));
    setView('beranda');
  };

  const handleResetDemoData = () => {
    const fresh = createInitialState();
    fresh.isLoggedIn = true;
    setState(fresh);
    setSelectedBlockId('B');
    setManualInputBlockId(null);
    navigateTo('beranda');
    showToast('Data contoh berhasil dikembalikan ke awal.');
  };

  const handleSelectBlock = (blockId: string) => {
    setSelectedBlockId(blockId);
    navigateTo('detail_blok');
  };

  const handleOpenManualInput = (blockId: string) => {
    setManualInputBlockId(blockId);
    navigateTo('sensor');
  };

  const handleOpenFieldReport = (blockId: string) => {
    setReportDefaultBlockId(blockId);
    navigateTo('laporan');
  };

  const handleLogCreated = (log: RecommendationLog) => {
    setState((prev) => ({
      ...prev,
      logs: [log, ...prev.logs],
    }));
  };

  const handleLogUpdated = (updated: RecommendationLog) => {
    setState((prev) => ({
      ...prev,
      logs: prev.logs.map((l) => (l.id === updated.id ? updated : l)),
    }));
  };

  const handleSaveReport = (report: FieldReport) => {
    setState((prev) => {
      // Also attach execution result & measured level to the latest matching recommendation log
      let updatedOne = false;
      const nextLogs = prev.logs.map((log) => {
        if (!updatedOne && log.blockId === report.blockId) {
          updatedOne = true;
          return {
            ...log,
            executed: report.executed,
            measuredLevelM: report.manualWaterLevelM,
          };
        }
        return log;
      });

      return {
        ...prev,
        reports: [report, ...prev.reports],
        logs: nextLogs,
      };
    });
  };

  const handleAddManualReading = (reading: ManualReading) => {
    setState((prev) => {
      const nextBlocks = prev.blocks.map((block) => {
        if (block.id !== reading.blockId) return block;
        const newStatus = computeBlockStatus(
          reading.waterLevelM,
          block.wetLimitM,
          block.dryLimitM
        );
        return {
          ...block,
          waterLevelM: reading.waterLevelM,
          status: newStatus,
          lastUpdated: `${reading.recordedAt} (Manual)`,
          history14Days: [
            ...block.history14Days.slice(-13),
            { dateLabel: 'Manual', depth: reading.waterLevelM },
          ],
        };
      });

      return {
        ...prev,
        manualReadings: [reading, ...prev.manualReadings],
        blocks: nextBlocks,
      };
    });
  };

  const handleAddFarmer = (farmer: Farmer) => {
    setState((prev) => ({
      ...prev,
      farmers: [farmer, ...prev.farmers],
    }));
  };

  const handleToggleFarmerConsent = (farmerId: string) => {
    setState((prev) => ({
      ...prev,
      farmers: prev.farmers.map((f) =>
        f.id === farmerId ? { ...f, consent: !f.consent } : f
      ),
    }));
  };

  const handleDeleteFarmer = (farmerId: string) => {
    setState((prev) => ({
      ...prev,
      farmers: prev.farmers.filter((f) => f.id !== farmerId),
    }));
  };

  const handleUpdateBlock = (updated: Block) => {
    setState((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => {
        if (b.id !== updated.id) return b;
        const recomputedStatus = computeBlockStatus(
          updated.waterLevelM,
          updated.wetLimitM,
          updated.dryLimitM
        );
        const adviceText = updated.canalDry
          ? 'Periksa lahan, waspada kebakaran, hubungi penyuluh.'
          : b.adviceText;
        return {
          ...updated,
          status: recomputedStatus,
          adviceText,
        };
      }),
    }));
  };

  const handleAddAccount = (account: UserAccount) => {
    setState((prev) => ({
      ...prev,
      accounts: [...prev.accounts, account],
    }));
  };

  const handleUpdateAccountRole = (accountId: string, role: UserRole) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) =>
        a.id === accountId ? { ...a, role } : a
      ),
      currentUser:
        prev.currentUser.id === accountId
          ? { ...prev.currentUser, role }
          : prev.currentUser,
    }));
  };

  // FRAME 01: Login
  if (!state.isLoggedIn) {
    return <LoginView accounts={state.accounts} onLogin={handleLogin} />;
  }

  const isNavActive = (navId: AppView) => {
    if (navId === 'beranda') {
      return view === 'beranda' || view === 'detail_blok' || view === 'rekomendasi';
    }
    return view === navId;
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 xl:w-64 lg:shrink-0 bg-forest text-white lg:sticky lg:top-0 lg:h-screen">
        <div className="px-6 py-6 border-b border-white/10">
          <button
            type="button"
            onClick={() => navigateTo('beranda')}
            className="cursor-pointer text-left"
          >
            <PeatwiseLogo variant="light" size="md" />
          </button>
          <p className="mt-2 text-xs text-white/70 truncate">
            {state.villageName}
          </p>
        </div>

        <nav aria-label="Navigasi utama" className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-all duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-forest shadow-sm'
                    : 'text-white/85 hover:bg-white/10 hover:text-white hover:translate-x-0.5'
                }`}
              >
                <Icon size={19} aria-hidden={true} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            type="button"
            onClick={() => navigateTo('profil')}
            className={`w-full min-h-[54px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-left transition-colors cursor-pointer ${
              view === 'profil'
                ? 'bg-white text-forest'
                : 'text-white/90 hover:bg-white/10'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                view === 'profil' ? 'bg-forest text-white' : 'bg-white/15 text-white'
              }`}
            >
              <User size={18} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold truncate">{state.currentUser.name}</div>
              <div
                className={`text-xs truncate ${
                  view === 'profil' ? 'text-forest/80' : 'text-white/70'
                }`}
              >
                {state.currentUser.role}
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Top Header (52px) */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] px-4 bg-forest text-white flex items-center justify-between gap-4 border-b border-forest-dark">
        <button
          type="button"
          onClick={() => navigateTo('beranda')}
          className="cursor-pointer shrink-0"
        >
          <PeatwiseLogo variant="light" size="sm" />
        </button>

        <button
          type="button"
          onClick={() => navigateTo('profil')}
          aria-label="Buka profil"
          className={`min-h-[40px] px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
            view === 'profil'
              ? 'bg-white text-forest'
              : 'bg-white/10 text-white hover:bg-white/20'
          }`}
        >
          <User size={15} aria-hidden="true" />
          <span>Profil</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-3.5 py-5 sm:px-6 sm:py-7 lg:px-8 xl:px-10 lg:py-8 pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-10">
        <div
          key={`${view}-${view === 'detail_blok' || view === 'rekomendasi' ? selectedBlockId : 'page'}`}
          className="w-full max-w-7xl mx-auto animate-page-enter"
        >
          {view === 'beranda' && (
            <DashboardView
              villageName={state.villageName}
              lastSyncLabel={state.lastSyncLabel}
              blocks={state.blocks}
              onSelectBlock={handleSelectBlock}
              onOpenManualInput={handleOpenManualInput}
            />
          )}

          {view === 'detail_blok' && selectedBlock && (
            <BlockDetailView
              block={selectedBlock}
              onBack={() => navigateTo('beranda')}
              onViewRecommendation={(id) => {
                setSelectedBlockId(id);
                navigateTo('rekomendasi');
              }}
              onOpenManualInput={handleOpenManualInput}
              onOpenFieldReport={handleOpenFieldReport}
            />
          )}

          {view === 'rekomendasi' && selectedBlock && (
            <RecommendationView
              key={selectedBlock.id}
              block={selectedBlock}
              farmers={state.farmers}
              onBackToDetail={() => navigateTo('detail_blok')}
              onLogCreated={handleLogCreated}
              onLogUpdated={handleLogUpdated}
              onGoToHistory={() => navigateTo('riwayat')}
              showToast={showToast}
            />
          )}

          {view === 'laporan' && (
            <FieldReportView
              key={reportDefaultBlockId}
              blocks={state.blocks}
              reports={state.reports}
              defaultBlockId={reportDefaultBlockId}
              reporterName={state.currentUser.name}
              onSaveReport={handleSaveReport}
              showToast={showToast}
            />
          )}

          {view === 'sensor' && (
            <SensorView
              key={manualInputBlockId ?? 'default'}
              sensors={state.sensors}
              blocks={state.blocks}
              manualReadings={state.manualReadings}
              initialManualBlockId={manualInputBlockId}
              defaultRecorderName={state.currentUser.name}
              onAddManualReading={handleAddManualReading}
              onClearInitialManualBlock={() => setManualInputBlockId(null)}
              showToast={showToast}
            />
          )}

          {view === 'riwayat' && (
            <HistoryView blocks={state.blocks} logs={state.logs} />
          )}

          {view === 'data' && (
            <ManageDataView
              farmers={state.farmers}
              blocks={state.blocks}
              accounts={state.accounts}
              onAddFarmer={handleAddFarmer}
              onToggleFarmerConsent={handleToggleFarmerConsent}
              onDeleteFarmer={handleDeleteFarmer}
              onUpdateBlock={handleUpdateBlock}
              onAddAccount={handleAddAccount}
              onUpdateAccountRole={handleUpdateAccountRole}
              showToast={showToast}
            />
          )}

          {view === 'profil' && (
            <ProfileView
              user={state.currentUser}
              onLogout={handleLogout}
              onResetDemoData={handleResetDemoData}
              showToast={showToast}
            />
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        aria-label="Navigasi bawah"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 min-h-16 pb-[env(safe-area-inset-bottom)] bg-white border-t border-neutral-200 grid grid-cols-5"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2 text-[10px] sm:text-[11px] font-semibold transition-all duration-150 active:scale-95 cursor-pointer min-h-[56px] ${
                active ? 'text-forest' : 'text-neutral-500 hover:text-ink'
              }`}
            >
              <Icon
                size={19}
                aria-hidden={true}
                className={`transition-transform duration-150 ${active ? '-translate-y-0.5 scale-110' : ''}`}
              />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto z-50 max-w-sm bg-ink text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm font-medium animate-toast-in"
        >
          <CheckCircle2 size={18} className="text-[#86efac] shrink-0" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
