import React, { useMemo, useState } from 'react';
import { Plus, X, AlertTriangle } from 'lucide-react';
import {
  Block,
  ManualReading,
  SensorDevice,
  SensorStatus,
} from '../types';
import { formatMeters, parseIndonesianDecimal } from '../utils/format';
import { SensorStatusLabel } from './StatusLabel';

interface SensorViewProps {
  sensors: SensorDevice[];
  blocks: Block[];
  manualReadings: ManualReading[];
  initialManualBlockId?: string | null;
  defaultRecorderName: string;
  onAddManualReading: (reading: ManualReading) => void;
  onClearInitialManualBlock?: () => void;
  showToast: (message: string) => void;
}

type SensorFilter = 'semua' | SensorStatus;

export const SensorView: React.FC<SensorViewProps> = ({
  sensors,
  blocks,
  manualReadings,
  initialManualBlockId,
  defaultRecorderName,
  onAddManualReading,
  onClearInitialManualBlock,
  showToast,
}) => {
  const [filter, setFilter] = useState<SensorFilter>('semua');
  const [isModalOpen, setIsModalOpen] = useState(Boolean(initialManualBlockId));
  const [blockId, setBlockId] = useState(initialManualBlockId || 'H');
  const [recordedAt, setRecordedAt] = useState('2026-12-22T09:00');
  const [waterLevelInput, setWaterLevelInput] = useState('0,37');
  const [recorderName, setRecorderName] = useState(defaultRecorderName);
  const [error, setError] = useState('');

  const filteredSensors = useMemo(() => {
    if (filter === 'semua') return sensors;
    return sensors.filter((s) => s.status === filter);
  }, [sensors, filter]);

  const counts = useMemo(() => {
    const res = { aktif: 0, terlambat: 0, mati: 0 };
    sensors.forEach((s) => {
      res[s.status] += 1;
    });
    return res;
  }, [sensors]);

  const openModalFor = (targetBlockId?: string) => {
    setBlockId(targetBlockId || 'H');
    setError('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setError('');
    if (onClearInitialManualBlock) onClearInitialManualBlock();
  };

  const formatRecordedAt = (value: string) => {
    if (!value.includes('T')) return value;
    const [d, t] = value.split('T');
    const [y, m, day] = d.split('-');
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
      'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
    ];
    const mIdx = Number.parseInt(m, 10) - 1;
    return `${Number.parseInt(day, 10)} ${months[mIdx] ?? m} ${y}, ${t} WIB`;
  };

  const handleSubmitManual = (e: React.FormEvent) => {
    e.preventDefault();
    const depth = parseIndonesianDecimal(waterLevelInput);
    if (Number.isNaN(depth) || depth < 0 || depth > 2) {
      setError('Masukkan nilai muka air yang valid (contoh: 0,37 m).');
      return;
    }
    if (!recorderName.trim()) {
      setError('Nama pencatat wajib diisi.');
      return;
    }
    const newReading: ManualReading = {
      id: `man-${Date.now()}`,
      blockId,
      recordedAt: formatRecordedAt(recordedAt),
      waterLevelM: depth,
      recorderName: recorderName.trim(),
      sourceLabel: 'Manual',
    };
    onAddManualReading(newReading);
    closeModal();
    showToast(`Data Manual Blok ${blockId} (${formatMeters(depth)}) tersimpan.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Sensor
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Pantau kondisi perangkat sensor muka air dan catat pengukuran manual bila diperlukan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModalFor()}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-hover text-white font-bold text-sm cursor-pointer whitespace-nowrap shrink-0 transition-colors"
        >
          <Plus size={18} aria-hidden="true" />
          <span>INPUT MANUAL</span>
        </button>
      </div>

      {/* Special condition hint for weak signal & dead sensor */}
      {(counts.terlambat > 0 || counts.mati > 0) && (
        <div className="rounded-2xl border border-warn-border bg-warn-bg p-4 flex gap-3 text-warn-fg text-sm">
          <AlertTriangle size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            {counts.terlambat > 0 && (
              <p>
                <strong>Sinyal lemah ({counts.terlambat} sensor Terlambat):</strong> Data
                tersimpan di perangkat sensor dan dikirim kemudian. Periksa waktu data terakhir.
              </p>
            )}
            {counts.mati > 0 && (
              <p>
                <strong>Sensor mati ({counts.mati} sensor):</strong> Gunakan tombol{' '}
                <strong>INPUT MANUAL</strong> agar data blok tetap terpantau.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Filter bar */}
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-ink">Daftar Perangkat Sensor</h2>
          <div
            role="group"
            aria-label="Saring status sensor"
            className="flex flex-wrap gap-1.5 p-1 bg-neutral-100 rounded-xl"
          >
            {(
              [
                { id: 'semua', label: `Semua (${sensors.length})` },
                { id: 'aktif', label: `Aktif (${counts.aktif})` },
                { id: 'terlambat', label: `Terlambat (${counts.terlambat})` },
                { id: 'mati', label: `Mati (${counts.mati})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-forest shadow-sm'
                    : 'text-neutral-600 hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-neutral-200">
          {filteredSensors.map((sensor) => (
            <div key={sensor.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-ink text-base tabular-nums">
                    {sensor.id} · Blok {sensor.blockId}
                  </div>
                  <div className="text-xs text-neutral-600 tabular-nums mt-0.5">
                    Data terakhir: {sensor.lastDataAt}
                  </div>
                </div>
                <SensorStatusLabel status={sensor.status} />
              </div>

              {sensor.note && (
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {sensor.note}
                </p>
              )}

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-xs text-neutral-600">
                  Kalibrasi: <strong className="text-ink">{sensor.nextCalibration}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => openModalFor(sensor.blockId)}
                  className="px-3.5 py-2 rounded-lg border border-neutral-300 bg-white hover:border-forest hover:text-forest text-xs font-bold text-ink transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
                >
                  Input Manual
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-600">
                <th className="py-3 px-5">ID Sensor</th>
                <th className="py-3 px-4">Blok</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Data Terakhir</th>
                <th className="py-3 px-4">Kalibrasi Berikutnya</th>
                <th className="py-3 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 text-sm">
              {filteredSensors.map((sensor) => (
                <tr key={sensor.id} className="hover:bg-neutral-50 transition-colors">
                  <td className="py-3.5 px-5 font-mono font-semibold text-ink tabular-nums">
                    {sensor.id}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-ink">
                    Blok {sensor.blockId}
                  </td>
                  <td className="py-3.5 px-4">
                    <SensorStatusLabel status={sensor.status} />
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs sm:text-sm text-neutral-700 tabular-nums">
                    <div>{sensor.lastDataAt}</div>
                    {sensor.note && (
                      <div className="font-sans text-xs text-neutral-500 mt-0.5 max-w-xs">
                        {sensor.note}
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-neutral-700 whitespace-nowrap">
                    {sensor.nextCalibration}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => openModalFor(sensor.blockId)}
                      className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white hover:border-forest hover:text-forest text-xs font-bold text-ink transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Input Manual
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Data Manual log (berlabel "Manual") */}
      <section className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-neutral-200">
          <h2 className="text-lg font-bold text-ink">Riwayat Data Manual</h2>
          <p className="text-sm text-neutral-600">
            Setiap pencatatan langsung di lapangan diberi label “Manual”.
          </p>
        </div>

        {manualReadings.length === 0 ? (
          <div className="p-6 text-center text-sm text-neutral-600">
            Belum ada input data manual.
          </div>
        ) : (
          <>
            {/* Mobile Manual Reading Cards */}
            <div className="md:hidden divide-y divide-neutral-200">
              {manualReadings.map((item) => (
                <div key={item.id} className="p-4 flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="font-bold text-ink text-sm">
                      Blok {item.blockId}
                    </div>
                    <div className="text-xs text-neutral-600 tabular-nums">
                      {item.recordedAt} · {item.recorderName}
                    </div>
                    <span className="inline-flex px-2 py-0.5 rounded-lg border border-warn-border bg-warn-bg text-warn-fg text-xs font-bold">
                      {item.sourceLabel}
                    </span>
                  </div>
                  <div className="font-bold text-base text-ink tabular-nums shrink-0">
                    {formatMeters(item.waterLevelM)}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Manual Reading Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-600">
                  <th className="py-3 px-5">Blok</th>
                  <th className="py-3 px-4">Waktu</th>
                  <th className="py-3 px-4 text-right">Muka Air</th>
                  <th className="py-3 px-4">Nama Pencatat</th>
                  <th className="py-3 px-5">Sumber</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 text-sm">
                {manualReadings.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3.5 px-5 font-semibold text-ink">
                      Blok {item.blockId}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs sm:text-sm text-neutral-700 tabular-nums">
                      {item.recordedAt}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-ink tabular-nums">
                      {formatMeters(item.waterLevelM)}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-700">{item.recorderName}</td>
                    <td className="py-3.5 px-5">
                      <span className="inline-flex px-2.5 py-0.5 rounded-lg border border-warn-border bg-warn-bg text-warn-fg text-xs font-bold">
                        {item.sourceLabel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>

      {/* Modal Input Manual */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px] animate-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="manual-input-title"
        >
          <form
            onSubmit={handleSubmitManual}
            className="w-full max-w-md bg-white rounded-2xl border border-neutral-200 p-6 shadow-xl space-y-4 animate-modal-panel"
            noValidate
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="manual-input-title" className="text-xl font-bold text-ink">
                  Input Manual Muka Air
                </h2>
                <p className="mt-0.5 text-xs text-neutral-600">
                  Data yang disimpan akan diberi label <strong>Manual</strong> dan memperbarui status blok.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup dialog"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div>
              <label htmlFor="manual-block" className="block text-sm font-bold text-ink mb-1.5">
                Blok
              </label>
              <select
                id="manual-block"
                value={blockId}
                onChange={(e) => setBlockId(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-neutral-300 bg-white text-sm font-medium text-ink"
              >
                {blocks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} — {b.commodity}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="manual-time" className="block text-sm font-bold text-ink mb-1.5">
                Waktu pengukuran
              </label>
              <input
                id="manual-time"
                type="datetime-local"
                value={recordedAt}
                onChange={(e) => setRecordedAt(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-neutral-300 bg-white text-sm font-mono tabular-nums text-ink"
              />
            </div>

            <div>
              <label htmlFor="manual-level" className="block text-sm font-bold text-ink mb-1.5">
                Muka air (meter di bawah permukaan)
              </label>
              <input
                id="manual-level"
                type="text"
                inputMode="decimal"
                value={waterLevelInput}
                onChange={(e) => setWaterLevelInput(e.target.value)}
                placeholder="0,37"
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-neutral-300 bg-white text-base font-mono tabular-nums text-ink"
              />
            </div>

            <div>
              <label htmlFor="manual-recorder" className="block text-sm font-bold text-ink mb-1.5">
                Nama pencatat
              </label>
              <input
                id="manual-recorder"
                type="text"
                value={recorderName}
                onChange={(e) => setRecorderName(e.target.value)}
                placeholder="Masukkan nama petugas"
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-neutral-300 bg-white text-sm text-ink"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-bold text-dry-fg">
                {error}
              </p>
            )}

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-forest hover:bg-forest-hover text-white font-bold text-sm cursor-pointer transition-colors"
              >
                Simpan Data Manual
              </button>
              <button
                type="button"
                onClick={closeModal}
                className="px-4 min-h-[46px] rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-ink font-semibold text-sm cursor-pointer"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
