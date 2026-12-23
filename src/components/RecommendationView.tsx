import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Send,
  RefreshCw,
  PauseCircle,
  MessageSquare,
} from 'lucide-react';
import {
  Block,
  DeliveryChannel,
  Farmer,
  RecommendationLog,
  RecipientDelivery,
} from '../types';
import { formatMeters } from '../utils/format';
import { BlockStatusLabel } from './StatusLabel';

interface RecommendationViewProps {
  block: Block;
  farmers: Farmer[];
  onBackToDetail: () => void;
  onLogCreated: (log: RecommendationLog) => void;
  onLogUpdated: (log: RecommendationLog) => void;
  onGoToHistory: () => void;
  showToast: (message: string) => void;
}

export const RecommendationView: React.FC<RecommendationViewProps> = ({
  block,
  farmers,
  onBackToDetail,
  onLogCreated,
  onLogUpdated,
  onGoToHistory,
  showToast,
}) => {
  const blockFarmers = useMemo(
    () => farmers.filter((f) => f.blockId === block.id),
    [farmers, block.id]
  );
  const consentedFarmers = useMemo(
    () => blockFarmers.filter((f) => f.consent),
    [blockFarmers]
  );
  const unconsentedCount = blockFarmers.length - consentedFarmers.length;

  const predictionHeadline = block.canalDry
    ? 'Kanal kering — perlu pemeriksaan segera.'
    : block.status === 'ideal' && block.predictedStatus === 'kering'
    ? 'Kering dalam 3 hari.'
    : block.status === 'kering'
    ? 'Kering saat ini dan diperkirakan berlanjut.'
    : block.status === 'basah'
    ? 'Basah — muka air di atas batas basah.'
    : 'Ideal dalam 3 hari ke depan.';

  const [messageText, setMessageText] = useState(block.defaultMessage);
  const [channel, setChannel] = useState<DeliveryChannel>('WhatsApp');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showPostponePanel, setShowPostponePanel] = useState(false);
  const [postponeReason, setPostponeReason] = useState('');
  const [postponeError, setPostponeError] = useState('');
  const [postponedDone, setPostponedDone] = useState(false);

  // Frame 05 delivery state
  const [activeSentLog, setActiveSentLog] = useState<RecommendationLog | null>(null);

  const smsSegments = Math.max(1, Math.ceil(messageText.length / 160));

  const handleConfirmSend = () => {
    const now = new Date();
    const isoDate = '2026-12-22';
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')} WIB`;

    // Simulate realistic delivery: if there are >= 2 consented farmers, mark 1 as Gagal
    // so user can clearly test the "KIRIM ULANG" workflow from Frame 05.
    const recipients: RecipientDelivery[] = consentedFarmers.map((f, idx) => {
      const shouldFail = consentedFarmers.length >= 2 && idx === consentedFarmers.length - 1;
      return {
        farmerId: f.id,
        farmerName: f.name,
        phone: f.phone,
        channel,
        status: shouldFail ? 'gagal' : 'terkirim',
        failReason: shouldFail
          ? 'Sinyal tujuan tidak stabil (dapat dikirim ulang)'
          : undefined,
      };
    });

    const hasFailed = recipients.some((r) => r.status === 'gagal');
    const newLog: RecommendationLog = {
      id: `log-${Date.now()}`,
      date: isoDate,
      monthKey: '2026-12',
      timeLabel,
      blockId: block.id,
      predictionStatus: predictionHeadline.replace(/\.$/, ''),
      advice: block.adviceText,
      messageText: messageText.trim(),
      channel,
      deliverySummary: hasFailed ? 'gagal' : 'terkirim',
      recipients,
      predictedLevelM: block.predicted3DaysM ?? undefined,
      measuredLevelM: block.waterLevelM ?? undefined,
    };

    onLogCreated(newLog);
    setActiveSentLog(newLog);
    setShowConfirmModal(false);
    showToast(
      hasFailed
        ? `Pesan dikirim ke ${block.name}, sebagian perlu kirim ulang.`
        : `Semua pesan berhasil terkirim ke petani ${block.name}.`
    );
  };

  const handleRetryFarmer = (farmerId: string) => {
    if (!activeSentLog) return;
    const updatedRecipients: RecipientDelivery[] = activeSentLog.recipients.map((r) =>
      r.farmerId === farmerId
        ? { ...r, status: 'terkirim', failReason: undefined }
        : r
    );
    const stillFailed = updatedRecipients.some((r) => r.status === 'gagal');
    const updatedLog: RecommendationLog = {
      ...activeSentLog,
      recipients: updatedRecipients,
      deliverySummary: stillFailed ? 'gagal' : 'terkirim',
    };
    setActiveSentLog(updatedLog);
    onLogUpdated(updatedLog);
    showToast('Pesan berhasil dikirim ulang.');
  };

  const handlePostponeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postponeReason.trim()) {
      setPostponeError('Alasan penundaan wajib diisi.');
      return;
    }
    setPostponeError('');
    const now = new Date();
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')} WIB`;

    const newLog: RecommendationLog = {
      id: `log-${Date.now()}`,
      date: '2026-12-22',
      monthKey: '2026-12',
      timeLabel,
      blockId: block.id,
      predictionStatus: predictionHeadline.replace(/\.$/, ''),
      advice: block.adviceText,
      messageText: messageText.trim(),
      channel,
      deliverySummary: 'ditunda',
      recipients: [],
      postponeReason: postponeReason.trim(),
      executed: 'Tidak',
      predictedLevelM: block.predicted3DaysM ?? undefined,
    };
    onLogCreated(newLog);
    setPostponedDone(true);
    setShowPostponePanel(false);
    showToast(`Rekomendasi ${block.name} ditunda dan dicatat di Riwayat.`);
  };

  // FRAME 05: Status Terkirim / Gagal view after sending
  if (activeSentLog) {
    const sentCount = activeSentLog.recipients.filter((r) => r.status === 'terkirim').length;
    const failedCount = activeSentLog.recipients.filter((r) => r.status === 'gagal').length;

    return (
      <div className="space-y-6 max-w-3xl">
        <button
          type="button"
          onClick={onBackToDetail}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline underline-offset-4 cursor-pointer min-h-[40px]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Kembali ke {block.name}</span>
        </button>

        <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-ink tracking-tight">
              Status Pengiriman Pesan — {block.name}
            </h1>
            <p className="mt-1 text-sm text-neutral-600 tabular-nums">
              Kanal: <span className="font-semibold text-ink">{activeSentLog.channel}</span>
              <span aria-hidden="true"> · </span>
              <span>{activeSentLog.timeLabel}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-semibold text-ideal-fg">{sentCount} Terkirim</span>
              {failedCount > 0 && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="font-semibold text-dry-fg">{failedCount} Gagal</span>
                </>
              )}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-sm text-ink leading-relaxed">
            <p className="text-xs font-semibold text-neutral-500 mb-1">Isi pesan yang dikirim</p>
            <p>{activeSentLog.messageText}</p>
          </div>

          <div>
            <h2 className="text-base font-bold text-ink mb-3">Daftar Penerima</h2>
            <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-xl overflow-hidden">
              {activeSentLog.recipients.map((rec) => {
                const isSent = rec.status === 'terkirim';
                return (
                  <div
                    key={rec.farmerId}
                    className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-ink text-sm sm:text-base">
                        {rec.farmerName}
                      </p>
                      <p className="text-xs sm:text-sm font-mono tabular-nums text-neutral-600">
                        {rec.phone} · {rec.channel}
                      </p>
                      {!isSent && rec.failReason && (
                        <p className="mt-1 text-xs text-dry-fg">{rec.failReason}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-bold whitespace-nowrap ${
                          isSent
                            ? 'bg-ideal-bg border-ideal-border text-ideal-fg'
                            : 'bg-dry-bg border-dry-border text-dry-fg'
                        }`}
                      >
                        {isSent ? (
                          <CheckCircle2 size={14} aria-hidden="true" />
                        ) : (
                          <XCircle size={14} aria-hidden="true" />
                        )}
                        <span>{isSent ? 'Terkirim' : 'Gagal'}</span>
                      </span>

                      {!isSent && (
                        <button
                          type="button"
                          onClick={() => handleRetryFarmer(rec.farmerId)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-forest hover:bg-forest-hover text-white text-xs font-bold cursor-pointer whitespace-nowrap transition-colors min-h-[40px]"
                        >
                          <RefreshCw size={14} aria-hidden="true" />
                          <span>KIRIM ULANG</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onGoToHistory}
              className="px-5 py-3 rounded-xl bg-forest hover:bg-forest-hover text-white font-bold text-sm cursor-pointer transition-colors"
            >
              Lihat Riwayat dan Evaluasi
            </button>
            <button
              type="button"
              onClick={onBackToDetail}
              className="px-5 py-3 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-ink font-semibold text-sm cursor-pointer transition-colors"
            >
              Kembali ke Detail {block.name}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <button
          type="button"
          onClick={onBackToDetail}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline underline-offset-4 cursor-pointer min-h-[40px]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Kembali ke {block.name}</span>
        </button>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Rekomendasi — {block.name}
          </h1>
          <BlockStatusLabel status={block.status} />
        </div>
        <p className="mt-1 text-sm text-neutral-600 tabular-nums">
          Komoditas: {block.commodity}
          <span aria-hidden="true"> · </span>
          <span>Muka air saat ini: {formatMeters(block.waterLevelM)}</span>
        </p>
      </div>

      {block.canalDry && (
        <div
          role="alert"
          className="rounded-2xl border border-warn-border bg-warn-bg p-4 sm:p-5 flex gap-3 text-warn-fg"
        >
          <AlertTriangle size={22} className="shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold">
              Kanal kering — Tidak ada saran buka tutup sekat
            </h2>
            <p className="mt-1 text-sm leading-relaxed">
              Periksa lahan, waspada kebakaran, dan hubungi penyuluh. Draf pesan di
              bawah telah disesuaikan untuk peringatan kewaspadaan kebakaran.
            </p>
          </div>
        </div>
      )}

      {postponedDone && (
        <div
          role="status"
          className="rounded-2xl border border-warn-border bg-warn-bg p-4 text-warn-fg flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex gap-2.5">
            <PauseCircle size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-bold">Pengiriman rekomendasi ditunda</p>
              <p className="mt-0.5">Alasan: {postponeReason}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToHistory}
            className="px-4 py-2 rounded-lg bg-white border border-warn-border text-warn-fg text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            Lihat di Riwayat
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Summary + Message Editor */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 space-y-5">
          <div className="space-y-4">
            <div className="pb-4 border-b border-neutral-200">
              <p className="text-xs font-semibold text-neutral-500">Status prediksi</p>
              <p
                className={`mt-1 text-xl font-bold ${
                  block.canalDry
                    ? 'text-warn-fg'
                    : block.predictedStatus === 'kering'
                    ? 'text-dry-fg'
                    : block.status === 'basah'
                    ? 'text-wet-fg'
                    : 'text-ideal-fg'
                }`}
              >
                {predictionHeadline}
              </p>
            </div>

            <div className="pb-4 border-b border-neutral-200">
              <p className="text-xs font-semibold text-neutral-500">Saran</p>
              <p className="mt-1 text-base sm:text-lg font-semibold text-ink">
                “{block.adviceText}”
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-neutral-500">Alasan</p>
              <p className="mt-1 text-sm sm:text-base text-neutral-700">
                {block.adviceReason}
              </p>
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <label
                htmlFor="message-draft"
                className="text-sm font-bold text-ink"
              >
                Pratinjau pesan (dapat diedit)
              </label>
              <span className="text-xs font-mono tabular-nums text-neutral-500">
                {messageText.length} karakter
                {channel === 'SMS' ? ` · ${smsSegments} SMS` : ''}
              </span>
            </div>
            <textarea
              id="message-draft"
              rows={4}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-neutral-300 text-sm sm:text-base text-ink bg-white leading-relaxed hover:border-neutral-400 transition-colors"
            />
          </div>

          {/* Kanal selector: WhatsApp atau SMS */}
          <div>
            <p className="text-sm font-bold text-ink mb-2">Kanal pengiriman</p>
            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Pilih kanal pengiriman">
              {(['WhatsApp', 'SMS'] as DeliveryChannel[]).map((option) => {
                const selected = channel === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setChannel(option)}
                    className={`min-h-[48px] px-4 py-2.5 rounded-xl border-2 text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'border-forest bg-ideal-bg/60 text-forest'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    <MessageSquare size={17} aria-hidden="true" />
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={!messageText.trim() || consentedFarmers.length === 0}
              onClick={() => setShowConfirmModal(true)}
              className={`flex-1 min-h-[50px] px-6 py-3 rounded-xl font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-colors ${
                !messageText.trim() || consentedFarmers.length === 0
                  ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                  : 'bg-forest hover:bg-forest-hover text-white cursor-pointer'
              }`}
            >
              <Send size={18} aria-hidden="true" />
              <span>SETUJUI DAN KIRIM</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowPostponePanel((prev) => !prev);
                setPostponeError('');
              }}
              className="sm:w-44 min-h-[50px] px-5 py-3 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-ink font-bold text-sm sm:text-base cursor-pointer transition-colors"
            >
              TUNDA
            </button>
          </div>

          {/* Inline Tunda panel (wajib isi alasan) */}
          {showPostponePanel && (
            <form
              onSubmit={handlePostponeSubmit}
              className="p-4 rounded-xl bg-warn-bg border border-warn-border space-y-3 animate-card-enter"
            >
              <label
                htmlFor="postpone-reason"
                className="block text-sm font-bold text-warn-fg"
              >
                Alasan menunda pengiriman (wajib diisi)
              </label>
              <textarea
                id="postpone-reason"
                rows={2}
                value={postponeReason}
                onChange={(e) => {
                  setPostponeReason(e.target.value);
                  if (e.target.value.trim()) setPostponeError('');
                }}
                placeholder="Contoh: Menunggu konfirmasi hujan sore atau cek sekat langsung."
                className="w-full p-3 rounded-xl border border-warn-border bg-white text-sm text-ink"
              />
              {postponeError && (
                <p role="alert" className="text-xs font-bold text-dry-fg">
                  {postponeError}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-forest text-white text-sm font-bold hover:bg-forest-hover cursor-pointer"
                >
                  Simpan Penundaan
                </button>
                <button
                  type="button"
                  onClick={() => setShowPostponePanel(false)}
                  className="px-4 py-2 rounded-lg border border-warn-border bg-white text-warn-fg text-sm font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Right: Penerima */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6">
          <h2 className="text-lg font-bold text-ink">
            Penerima: Petani {block.name}
          </h2>
          <p className="mt-1 text-sm text-neutral-600 tabular-nums">
            {consentedFarmers.length} petani menyetujui menerima pesan via {channel}.
            {unconsentedCount > 0 ? ` (${unconsentedCount} belum setuju)` : ''}
          </p>

          {blockFarmers.length === 0 ? (
            <div className="mt-4 p-5 rounded-xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-600 text-center">
              Belum ada petani terdaftar di {block.name}. Tambahkan melalui menu Data.
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-neutral-200">
              {blockFarmers.map((farmer) => (
                <li
                  key={farmer.id}
                  className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-ink text-sm sm:text-base truncate">
                      {farmer.name}
                    </p>
                    <p className="text-xs sm:text-sm font-mono tabular-nums text-neutral-600">
                      {farmer.phone}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-lg border whitespace-nowrap shrink-0 ${
                      farmer.consent
                        ? 'bg-ideal-bg border-ideal-border text-ideal-fg'
                        : 'bg-nodata-bg border-nodata-border text-nodata-fg'
                    }`}
                  >
                    {farmer.consent ? 'Setuju' : 'Tidak ikut'}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 pt-4 border-t border-neutral-200 text-xs text-neutral-500 leading-relaxed">
            Persetujuan petani dikelola pada halaman <strong className="text-ink">Data → Tab Petani</strong>.
          </p>
        </section>
      </div>

      {/* FRAME 05: Dialog Konfirmasi Kirim */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px] animate-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-send-title"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-neutral-200 p-6 shadow-xl space-y-4 animate-modal-panel">
            <h2
              id="confirm-send-title"
              className="text-xl font-bold text-ink"
            >
              Kirim ke petani {block.name}?
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Pesan akan dikirim melalui <strong className="text-ink">{channel}</strong>{' '}
              kepada <strong className="text-ink tabular-nums">{consentedFarmers.length}</strong>{' '}
              petani yang telah menyetujui.
            </p>
            <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 text-sm text-ink leading-relaxed">
              {messageText}
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleConfirmSend}
                className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-hover text-white font-bold text-sm cursor-pointer transition-colors"
              >
                YA, KIRIM
              </button>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-ink font-bold text-sm cursor-pointer transition-colors"
              >
                BATAL
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
