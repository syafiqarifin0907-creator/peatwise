import React, { useState } from 'react';
import { Camera, X, CheckCircle2 } from 'lucide-react';
import {
  AdviceExecution,
  Block,
  CanalGatePosition,
  FieldReport,
} from '../types';
import {
  formatDateId,
  formatMeters,
  parseIndonesianDecimal,
} from '../utils/format';

interface FieldReportViewProps {
  blocks: Block[];
  reports: FieldReport[];
  defaultBlockId?: string;
  reporterName: string;
  onSaveReport: (report: FieldReport) => void;
  showToast: (message: string) => void;
}

export const FieldReportView: React.FC<FieldReportViewProps> = ({
  blocks,
  reports,
  defaultBlockId,
  reporterName,
  onSaveReport,
  showToast,
}) => {
  const [blockId, setBlockId] = useState(defaultBlockId || 'B');
  const [date, setDate] = useState('2026-12-22');
  const [executed, setExecuted] = useState<AdviceExecution>('Ya');
  const [reasonIfNo, setReasonIfNo] = useState('');
  const [manualWaterLevel, setManualWaterLevel] = useState('0,38');
  const [gatePosition, setGatePosition] = useState<CanalGatePosition>('ditutup');
  const [notes, setNotes] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoName, setPhotoName] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('Ukuran foto maksimal 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
        setPhotoName(file.name);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedDepth = parseIndonesianDecimal(manualWaterLevel);
    if (Number.isNaN(parsedDepth) || parsedDepth < 0 || parsedDepth > 2) {
      setError('Masukkan angka muka air yang valid (contoh: 0,38 m, antara 0 sampai 2 m).');
      return;
    }
    if (executed === 'Tidak' && !reasonIfNo.trim()) {
      setError('Mohon isi alasan jika saran tidak dijalankan.');
      return;
    }
    setError('');

    const now = new Date();
    const createdAt = `${formatDateId(date)}, ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')} WIB`;

    const newReport: FieldReport = {
      id: `rep-${Date.now()}`,
      blockId,
      date,
      executed,
      reasonIfNo: executed === 'Tidak' ? reasonIfNo.trim() : undefined,
      manualWaterLevelM: parsedDepth,
      gatePosition,
      notes: notes.trim() || 'Pemeriksaan rutin lapangan selesai dilakukan.',
      photoDataUrl,
      photoName,
      reporterName,
      createdAt,
    };

    onSaveReport(newReport);
    setNotes('');
    setReasonIfNo('');
    setPhotoDataUrl(undefined);
    setPhotoName(undefined);
    setJustSaved(true);
    showToast(`Laporan lapangan Blok ${blockId} tersimpan.`);
    setTimeout(() => setJustSaved(false), 4000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
          Laporan Lapangan
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Catat hasil pemeriksaan fisik muka air, posisi sekat, dan tindak lanjut petani.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 space-y-5"
          noValidate
        >
          {/* Blok dan tanggal */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="report-block" className="block text-sm font-bold text-ink mb-2">
                Blok
              </label>
              <select
                id="report-block"
                value={blockId}
                onChange={(e) => setBlockId(e.target.value)}
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-white text-sm sm:text-base font-medium text-ink"
              >
                {blocks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} — {b.commodity}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="report-date" className="block text-sm font-bold text-ink mb-2">
                Tanggal
              </label>
              <input
                id="report-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-white text-sm sm:text-base font-mono tabular-nums text-ink"
              />
            </div>
          </div>

          {/* Saran dijalankan: Ya, Sebagian, Tidak */}
          <div>
            <p className="text-sm font-bold text-ink mb-2">Saran dijalankan</p>
            <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Saran dijalankan">
              {(['Ya', 'Sebagian', 'Tidak'] as AdviceExecution[]).map((option) => {
                const active = executed === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setExecuted(option)}
                    className={`min-h-[48px] px-3 py-2.5 rounded-xl border-2 text-sm sm:text-base font-bold transition-colors cursor-pointer ${
                      active
                        ? option === 'Ya'
                          ? 'border-forest bg-ideal-bg/70 text-ideal-fg'
                          : option === 'Sebagian'
                          ? 'border-warn-border bg-warn-bg text-warn-fg'
                          : 'border-dry-border bg-dry-bg text-dry-fg'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Alasan jika tidak */}
          {executed === 'Tidak' && (
            <div>
              <label htmlFor="report-reason" className="block text-sm font-bold text-ink mb-2">
                Alasan jika tidak dijalankan <span className="text-dry-fg">*</span>
              </label>
              <input
                id="report-reason"
                type="text"
                value={reasonIfNo}
                onChange={(e) => setReasonIfNo(e.target.value)}
                placeholder="Contoh: Hujan deras turun saat pengecekan atau papan sekat rusak"
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-white text-sm sm:text-base text-ink"
              />
            </div>
          )}

          {/* Muka air hasil cek manual */}
          <div>
            <label htmlFor="report-depth" className="block text-sm font-bold text-ink mb-2">
              Muka air hasil cek manual (meter di bawah permukaan)
            </label>
            <div className="relative max-w-xs">
              <input
                id="report-depth"
                type="text"
                inputMode="decimal"
                value={manualWaterLevel}
                onChange={(e) => setManualWaterLevel(e.target.value)}
                placeholder="0,38"
                className="w-full min-h-[48px] pl-3.5 pr-12 py-2.5 rounded-xl border border-neutral-300 bg-white text-base font-mono tabular-nums text-ink"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-neutral-500">
                m
              </span>
            </div>
          </div>

          {/* Posisi sekat: ditutup, dibuka sebagian, dibuka */}
          <div>
            <p className="text-sm font-bold text-ink mb-2">Posisi sekat</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="radiogroup" aria-label="Posisi sekat">
              {(
                [
                  { id: 'ditutup', label: 'Ditutup' },
                  { id: 'dibuka sebagian', label: 'Dibuka sebagian' },
                  { id: 'dibuka', label: 'Dibuka' },
                ] as const
              ).map((pos) => {
                const active = gatePosition === pos.id;
                return (
                  <button
                    key={pos.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setGatePosition(pos.id)}
                    className={`min-h-[48px] px-3 py-2.5 rounded-xl border-2 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-forest bg-ideal-bg/60 text-forest'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    {pos.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Foto */}
          <div>
            <p className="text-sm font-bold text-ink mb-2">Foto kondisi kanal atau lahan (opsional)</p>
            {photoDataUrl ? (
              <div className="relative rounded-xl border border-neutral-200 overflow-hidden bg-neutral-50">
                <img
                  src={photoDataUrl}
                  alt={photoName || 'Foto laporan lapangan'}
                  className="w-full h-52 object-cover"
                />
                <div className="p-3 flex items-center justify-between gap-3 bg-white border-t border-neutral-200">
                  <span className="text-xs text-neutral-600 truncate">{photoName}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoDataUrl(undefined);
                      setPhotoName(undefined);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs font-semibold text-ink hover:bg-neutral-100 cursor-pointer shrink-0"
                  >
                    <X size={14} aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-2 min-h-[108px] p-4 rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 hover:bg-neutral-100 hover:border-forest transition-colors cursor-pointer text-center">
                <Camera size={24} className="text-forest" aria-hidden="true" />
                <span className="text-sm font-semibold text-ink">
                  Unggah atau ambil foto
                </span>
                <span className="text-xs text-neutral-500">JPG atau PNG, maks. 4 MB</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          {/* Catatan */}
          <div>
            <label htmlFor="report-notes" className="block text-sm font-bold text-ink mb-2">
              Catatan lapangan
            </label>
            <textarea
              id="report-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tuliskan kondisi tanah, tinggi air di papan sekat, atau kendala lainnya..."
              className="w-full p-3.5 rounded-xl border border-neutral-300 bg-white text-sm sm:text-base text-ink"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-dry-bg border border-dry-border text-dry-fg text-sm font-medium"
            >
              {error}
            </div>
          )}

          {justSaved && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-ideal-bg border border-ideal-border text-ideal-fg text-sm font-semibold flex items-center gap-2"
            >
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>Laporan lapangan berhasil disimpan dan masuk ke riwayat.</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[50px] px-6 py-3 rounded-xl bg-forest hover:bg-forest-hover text-white font-bold text-base cursor-pointer transition-colors"
          >
            SIMPAN LAPORAN
          </button>
        </form>

        {/* Recent reports */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6">
          <h2 className="text-lg font-bold text-ink">Laporan Terbaru</h2>
          <p className="text-sm text-neutral-600 mb-4 tabular-nums">
            {reports.length} laporan lapangan tercatat.
          </p>

          {reports.length === 0 ? (
            <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200 text-center text-sm text-neutral-600">
              Belum ada laporan lapangan.
            </div>
          ) : (
            <div className="divide-y divide-neutral-200">
              {reports.map((rep) => (
                <article key={rep.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-ink text-sm sm:text-base">
                        Blok {rep.blockId}
                      </p>
                      <p className="text-xs text-neutral-500 tabular-nums">
                        {formatDateId(rep.date)} · {rep.reporterName}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-lg border whitespace-nowrap ${
                        rep.executed === 'Ya'
                          ? 'bg-ideal-bg border-ideal-border text-ideal-fg'
                          : rep.executed === 'Sebagian'
                          ? 'bg-warn-bg border-warn-border text-warn-fg'
                          : 'bg-dry-bg border-dry-border text-dry-fg'
                      }`}
                    >
                      Saran: {rep.executed}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-neutral-700 font-mono tabular-nums">
                    Muka air: <strong className="text-ink">{formatMeters(rep.manualWaterLevelM)}</strong>
                    <span className="font-sans"> · Sekat: {rep.gatePosition}</span>
                  </p>

                  {rep.reasonIfNo && (
                    <p className="text-xs text-dry-fg">
                      Alasan tidak dijalankan: {rep.reasonIfNo}
                    </p>
                  )}

                  {rep.photoDataUrl && (
                    <img
                      src={rep.photoDataUrl}
                      alt={`Foto laporan Blok ${rep.blockId}`}
                      className="w-full h-36 object-cover rounded-xl border border-neutral-200"
                    />
                  )}

                  <p className="text-sm text-neutral-600 leading-relaxed">{rep.notes}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
