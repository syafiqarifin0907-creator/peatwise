import React, { useMemo, useState } from 'react';
import { Block, RecommendationLog } from '../types';
import {
  formatDateId,
  formatMeters,
  getMonthLabelId,
} from '../utils/format';

interface HistoryViewProps {
  blocks: Block[];
  logs: RecommendationLog[];
}

export const HistoryView: React.FC<HistoryViewProps> = ({ blocks, logs }) => {
  const [blockFilter, setBlockFilter] = useState<string>('semua');
  const [monthFilter, setMonthFilter] = useState<string>('semua');

  const monthOptions = useMemo(() => {
    const keys = Array.from(new Set(logs.map((l) => l.monthKey))).sort().reverse();
    return keys;
  }, [logs]);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchBlock = blockFilter === 'semua' || log.blockId === blockFilter;
      const matchMonth = monthFilter === 'semua' || log.monthKey === monthFilter;
      return matchBlock && matchMonth;
    });
  }, [logs, blockFilter, monthFilter]);

  // Evaluation metrics
  const avgDiffM = useMemo(() => {
    const pairs = filteredLogs.filter(
      (l) =>
        typeof l.predictedLevelM === 'number' &&
        typeof l.measuredLevelM === 'number'
    );
    if (pairs.length === 0) return null;
    const sum = pairs.reduce(
      (acc, l) => acc + Math.abs((l.predictedLevelM ?? 0) - (l.measuredLevelM ?? 0)),
      0
    );
    return sum / pairs.length;
  }, [filteredLogs]);

  const idealDaysStats = useMemo(() => {
    const targetBlocks =
      blockFilter === 'semua'
        ? blocks
        : blocks.filter((b) => b.id === blockFilter);

    let ideal = 0;
    let dry = 0;
    let wet = 0;
    let total = 0;

    targetBlocks.forEach((b) => {
      b.history14Days.forEach((pt) => {
        total += 1;
        if (pt.depth > b.dryLimitM) dry += 1;
        else if (pt.depth < b.wetLimitM) wet += 1;
        else ideal += 1;
      });
    });

    if (blockFilter === 'semua' && total > 0) {
      // Scale to equivalent out of 14 days for intuitive village reading
      const idealDaysAvg = Math.round((ideal / total) * 14);
      const dryDaysAvg = Math.round((dry / total) * 14);
      const wetDaysAvg = Math.max(0, 14 - idealDaysAvg - dryDaysAvg);
      return {
        idealDays: idealDaysAvg,
        dryDays: dryDaysAvg,
        wetDays: wetDaysAvg,
        totalDays: 14,
        idealPct: Math.round((ideal / total) * 100),
        dryPct: Math.round((dry / total) * 100),
        wetPct: Math.round((wet / total) * 100),
        subtitle: 'Rata-rata seluruh blok (14 hari terakhir)',
      };
    }

    return {
      idealDays: ideal,
      dryDays: dry,
      wetDays: wet,
      totalDays: total || 14,
      idealPct: total ? Math.round((ideal / total) * 100) : 0,
      dryPct: total ? Math.round((dry / total) * 100) : 0,
      wetPct: total ? Math.round((wet / total) * 100) : 0,
      subtitle:
        blockFilter === 'semua'
          ? '14 hari terakhir'
          : `Blok ${blockFilter} (${total} hari tercatat)`,
    };
  }, [blocks, blockFilter]);

  const executionPct = useMemo(() => {
    const evaluated = filteredLogs.filter((l) => l.executed);
    if (evaluated.length === 0) return null;
    const score = evaluated.reduce((acc, l) => {
      if (l.executed === 'Ya') return acc + 1;
      if (l.executed === 'Sebagian') return acc + 0.5;
      return acc;
    }, 0);
    return Math.round((score / evaluated.length) * 100);
  }, [filteredLogs]);

  const getDeliveryBadge = (summary: RecommendationLog['deliverySummary']) => {
    switch (summary) {
      case 'terkirim':
        return {
          label: 'Terkirim',
          cls: 'bg-ideal-bg border-ideal-border text-ideal-fg',
        };
      case 'gagal':
        return {
          label: 'Sebagian gagal',
          cls: 'bg-dry-bg border-dry-border text-dry-fg',
        };
      case 'ditunda':
      default:
        return {
          label: 'Ditunda',
          cls: 'bg-warn-bg border-warn-border text-warn-fg',
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Riwayat dan Evaluasi
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Bandingkan prediksi model dengan pengukuran lapangan serta tindak lanjut saran.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div>
            <label htmlFor="filter-block" className="block text-xs font-semibold text-neutral-600 mb-1">
              Filter Blok
            </label>
            <select
              id="filter-block"
              value={blockFilter}
              onChange={(e) => setBlockFilter(e.target.value)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-neutral-300 bg-white text-sm font-semibold text-ink"
            >
              <option value="semua">Semua Blok</option>
              {blocks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-month" className="block text-xs font-semibold text-neutral-600 mb-1">
              Filter Bulan
            </label>
            <select
              id="filter-month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-neutral-300 bg-white text-sm font-semibold text-ink"
            >
              <option value="semua">Semua Bulan</option>
              {monthOptions.map((m) => (
                <option key={m} value={m}>
                  {getMonthLabelId(m)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Evaluation Metric Cards */}
      <section aria-label="Ringkasan evaluasi model" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className="bg-white rounded-2xl border border-neutral-200 p-5 animate-card-enter hover-lift"
          style={{ animationDelay: '0ms' }}
        >
          <p className="text-sm font-semibold text-neutral-600">
            Selisih prediksi dengan pengukuran
          </p>
          <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-ink">
            {avgDiffM !== null ? formatMeters(avgDiffM) : '—'}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Rata-rata selisih absolut dari data berpasangan
          </p>
        </div>

        <div
          className="bg-white rounded-2xl border border-neutral-200 p-5 animate-card-enter hover-lift"
          style={{ animationDelay: '60ms' }}
        >
          <p className="text-sm font-semibold text-neutral-600">
            Hari muka air rentang ideal
          </p>
          <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-ideal-fg">
            {idealDaysStats.idealDays} dari {idealDaysStats.totalDays} hari
          </p>
          <p className="mt-1 text-xs text-neutral-500">{idealDaysStats.subtitle}</p>
        </div>

        <div
          className="bg-white rounded-2xl border border-neutral-200 p-5 animate-card-enter hover-lift"
          style={{ animationDelay: '120ms' }}
        >
          <p className="text-sm font-semibold text-neutral-600">
            Persentase saran dijalankan
          </p>
          <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-forest">
            {executionPct !== null ? `${executionPct}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Dihitung dari saran yang telah ditindaklanjuti
          </p>
        </div>
      </section>

      {/* Visual distribution bar */}
      <section
        className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 animate-card-enter"
        style={{ animationDelay: '160ms' }}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="text-base font-bold text-ink">
            Proporsi Kondisi Muka Air ({idealDaysStats.subtitle})
          </h2>
          <div className="flex flex-wrap gap-4 text-xs font-semibold tabular-nums">
            <span className="text-ideal-fg">Ideal: {idealDaysStats.idealPct}%</span>
            <span className="text-dry-fg">Kering: {idealDaysStats.dryPct}%</span>
            <span className="text-wet-fg">Basah: {idealDaysStats.wetPct}%</span>
          </div>
        </div>
        <div className="w-full h-5 rounded-xl overflow-hidden flex bg-neutral-100 border border-neutral-200">
          <div
            style={{ width: `${idealDaysStats.idealPct}%` }}
            className="bg-[#22c55e] h-full animate-bar-grow"
            title={`Ideal ${idealDaysStats.idealPct}%`}
          />
          <div
            style={{ width: `${idealDaysStats.dryPct}%`, animationDelay: '100ms' }}
            className="bg-[#ef4444] h-full animate-bar-grow"
            title={`Kering ${idealDaysStats.dryPct}%`}
          />
          <div
            style={{ width: `${idealDaysStats.wetPct}%`, animationDelay: '180ms' }}
            className="bg-[#3b82f6] h-full animate-bar-grow"
            title={`Basah ${idealDaysStats.wetPct}%`}
          />
        </div>
      </section>

      {/* Daftar saran dan hasilnya */}
      <section className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-neutral-200">
          <h2 className="text-lg font-bold text-ink">Daftar Saran dan Hasilnya</h2>
          <p className="text-sm text-neutral-600 tabular-nums">
            Menampilkan {filteredLogs.length} catatan rekomendasi.
          </p>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-ink">
              Tidak ada data untuk filter ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setBlockFilter('semua');
                setMonthFilter('semua');
              }}
              className="px-4 py-2 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-bold text-ink cursor-pointer"
            >
              Tampilkan Semua Data
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-neutral-200">
              {filteredLogs.map((log) => {
                const badge = getDeliveryBadge(log.deliverySummary);
                const diff =
                  typeof log.predictedLevelM === 'number' &&
                  typeof log.measuredLevelM === 'number'
                    ? Math.abs(log.predictedLevelM - log.measuredLevelM)
                    : null;

                return (
                  <article key={log.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-ink text-base">
                          Blok {log.blockId}
                        </div>
                        <div className="text-xs text-neutral-500 tabular-nums">
                          {formatDateId(log.date)} · {log.timeLabel} · {log.channel}
                        </div>
                      </div>
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-lg border text-xs font-bold whitespace-nowrap shrink-0 ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    <div>
                      <div className="text-sm font-semibold text-ink">
                        {log.predictionStatus}
                      </div>
                      <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed">
                        {log.advice}
                      </p>
                      {log.postponeReason && (
                        <p className="text-xs text-warn-fg mt-1">
                          Alasan tunda: {log.postponeReason}
                        </p>
                      )}
                    </div>

                    <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-neutral-700">
                        Dijalankan: <strong className="text-ink">{log.executed ?? 'Belum dilaporkan'}</strong>
                      </span>
                      <span className="text-neutral-700 tabular-nums">
                        {diff !== null ? (
                          <>
                            Selisih: <strong className="text-ink">{formatMeters(diff)}</strong> ({formatMeters(log.predictedLevelM)} / {formatMeters(log.measuredLevelM)})
                          </>
                        ) : (
                          'Menunggu pengukuran'
                        )}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-600">
                  <th className="py-3 px-5">Tanggal & Blok</th>
                  <th className="py-3 px-4">Prediksi & Saran</th>
                  <th className="py-3 px-4">Kanal</th>
                  <th className="py-3 px-4">Status Kirim</th>
                  <th className="py-3 px-4">Dijalankan</th>
                  <th className="py-3 px-5 text-right">Selisih (Pred. vs Ukur)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 text-sm">
                {filteredLogs.map((log) => {
                  const badge = getDeliveryBadge(log.deliverySummary);
                  const diff =
                    typeof log.predictedLevelM === 'number' &&
                    typeof log.measuredLevelM === 'number'
                      ? Math.abs(log.predictedLevelM - log.measuredLevelM)
                      : null;

                  return (
                    <tr key={log.id} className="align-top hover:bg-neutral-50">
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="font-bold text-ink">Blok {log.blockId}</div>
                        <div className="text-xs font-mono tabular-nums text-neutral-500">
                          {formatDateId(log.date)} · {log.timeLabel}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-semibold text-ink">
                          {log.predictionStatus}
                        </div>
                        <div className="text-xs text-neutral-600 mt-0.5 leading-relaxed">
                          {log.advice}
                        </div>
                        {log.postponeReason && (
                          <div className="text-xs text-warn-fg mt-1">
                            Alasan tunda: {log.postponeReason}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-neutral-700 whitespace-nowrap">
                        {log.channel}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-lg border text-xs font-bold whitespace-nowrap ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-ink whitespace-nowrap">
                        {log.executed ?? 'Belum dilaporkan'}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono tabular-nums whitespace-nowrap">
                        {diff !== null ? (
                          <div>
                            <div className="font-bold text-ink">
                              {formatMeters(diff)}
                            </div>
                            <div className="text-xs text-neutral-500">
                              {formatMeters(log.predictedLevelM)} / {formatMeters(log.measuredLevelM)}
                            </div>
                          </div>
                        ) : (
                          <span className="text-neutral-400 font-sans text-xs">
                            Menunggu pengukuran
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>
    </div>
  );
};
