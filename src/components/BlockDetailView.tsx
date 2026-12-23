import React from 'react';
import {
  ArrowLeft,
  AlertTriangle,
  WifiOff,
  Clock,
  ArrowRight,
  ClipboardPlus,
} from 'lucide-react';
import { Block } from '../types';
import { formatMeters, getBlockStatusMeta } from '../utils/format';
import { BlockStatusLabel } from './StatusLabel';
import { WaterLevelChart } from './WaterLevelChart';

interface BlockDetailViewProps {
  block: Block;
  onBack: () => void;
  onViewRecommendation: (blockId: string) => void;
  onOpenManualInput: (blockId: string) => void;
  onOpenFieldReport: (blockId: string) => void;
}

export const BlockDetailView: React.FC<BlockDetailViewProps> = ({
  block,
  onBack,
  onViewRecommendation,
  onOpenManualInput,
  onOpenFieldReport,
}) => {
  const predictedMeta = block.predictedStatus
    ? getBlockStatusMeta(block.predictedStatus)
    : null;

  return (
    <div className="space-y-6">
      {/* Back + Header */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline underline-offset-4 cursor-pointer min-h-[40px]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </button>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                {block.name}
              </h1>
              <BlockStatusLabel status={block.status} />
            </div>
            <p className="mt-1 text-sm sm:text-base text-neutral-600">
              Komoditas: <span className="font-semibold text-ink">{block.commodity}</span>
              <span aria-hidden="true"> · </span>
              <span>Luas {block.areaHa} ha</span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">Data terakhir: {block.lastUpdated}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Special Condition Banners (Section 4 of PDF) */}
      {block.canalDry && (
        <div
          role="alert"
          className="rounded-2xl border border-warn-border bg-warn-bg p-4 sm:p-5 flex gap-3 text-warn-fg"
        >
          <AlertTriangle size={22} className="shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold">Peringatan: Kanal kering</h2>
            <p className="mt-1 text-sm leading-relaxed">
              Tidak ada saran buka tutup sekat saat kanal kering. Periksa lahan,
              waspada kebakaran, dan hubungi penyuluh segera.
            </p>
          </div>
        </div>
      )}

      {block.sensorDead && (
        <div
          role="alert"
          className="rounded-2xl border border-nodata-border bg-nodata-bg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-nodata-fg"
        >
          <div className="flex gap-3">
            <WifiOff size={22} className="shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-ink">Sensor mati</h2>
              <p className="mt-1 text-sm leading-relaxed">
                Prediksi dan tombol kirim pesan dinonaktifkan sementara hingga data
                baru tersedia. Silakan lakukan pengukuran dan input manual.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenManualInput(block.id)}
            className="px-4 py-2.5 rounded-xl bg-forest hover:bg-forest-hover text-white text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            INPUT MANUAL
          </button>
        </div>
      )}

      {block.weakSignal && !block.sensorDead && (
        <div
          role="status"
          className="rounded-2xl border border-warn-border bg-warn-bg p-4 sm:p-5 flex gap-3 text-warn-fg"
        >
          <Clock size={22} className="shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold">Sinyal lemah</h2>
            <p className="mt-1 text-sm leading-relaxed">
              Data tersimpan di perangkat sensor dan akan dikirim kemudian saat sinyal
              membaik. Waktu data terakhir:{' '}
              <span className="font-mono font-semibold tabular-nums">
                {block.lastUpdated}
              </span>
              .
            </p>
          </div>
        </div>
      )}

      {/* Condition card + Chart split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kartu kondisi */}
        <section
          aria-label="Kartu kondisi blok"
          style={{ animationDelay: '40ms' }}
          className="lg:col-span-5 xl:col-span-4 bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 animate-card-enter"
        >
          <h2 className="text-lg font-bold text-ink mb-4">Kondisi Saat Ini</h2>

          <dl className="divide-y divide-neutral-200 text-sm sm:text-base">
            <div className="py-3 first:pt-0">
              <dt className="text-neutral-600 text-sm">Muka air</dt>
              <dd className="mt-1 font-bold text-ink text-lg font-mono tabular-nums">
                {block.waterLevelM !== null ? (
                  <>
                    {formatMeters(block.waterLevelM)}{' '}
                    <span className="font-sans text-sm font-medium text-neutral-700">
                      di bawah permukaan ({getBlockStatusMeta(block.status).label})
                    </span>
                  </>
                ) : (
                  <span className="font-sans text-base text-nodata-fg">
                    Belum ada data (Tanpa data)
                  </span>
                )}
              </dd>
            </div>

            <div className="py-3">
              <dt className="text-neutral-600 text-sm">Prediksi 3 hari</dt>
              <dd className="mt-1 font-bold text-ink font-mono tabular-nums">
                {block.sensorDead || block.predicted3DaysM === null ? (
                  <span className="font-sans text-sm font-semibold text-neutral-500">
                    Nonaktif (sensor mati)
                  </span>
                ) : (
                  <>
                    <span className="text-lg">{formatMeters(block.predicted3DaysM)}</span>{' '}
                    {predictedMeta && (
                      <span
                        className={`font-sans text-sm font-bold ${
                          block.predictedStatus === 'kering'
                            ? 'text-dry-fg'
                            : block.predictedStatus === 'basah'
                            ? 'text-wet-fg'
                            : 'text-ideal-fg'
                        }`}
                      >
                        ({predictedMeta.label})
                      </span>
                    )}
                  </>
                )}
              </dd>
            </div>

            <div className="py-3 flex items-baseline justify-between gap-4">
              <dt className="text-neutral-600 text-sm">Hujan</dt>
              <dd className="font-semibold text-ink font-mono tabular-nums text-right">
                {block.rainTodayMm} mm{' '}
                <span className="font-sans font-normal text-neutral-600 text-sm">
                  hari ini
                </span>
              </dd>
            </div>

            <div className="py-3 flex items-baseline justify-between gap-4">
              <dt className="text-neutral-600 text-sm">Prakiraan BMKG</dt>
              <dd className="font-semibold text-ink capitalize text-right">
                {block.bmkgForecast}
              </dd>
            </div>

            <div className="py-3 last:pb-0 flex items-baseline justify-between gap-4">
              <dt className="text-neutral-600 text-sm">Indikasi satelit</dt>
              <dd className="font-semibold text-ink text-right">
                {block.satelliteTrend}
              </dd>
            </div>
          </dl>

          {/* Catatan wajib sesuai PDF */}
          <div className="mt-5 p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 text-xs sm:text-sm text-neutral-700 leading-relaxed">
            <span className="font-semibold text-ink">Catatan: </span>
            Prediksi adalah perkiraan. Periksa lapangan sebelum bertindak.
          </div>

          {/* Primary Actions */}
          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              disabled={block.sensorDead}
              onClick={() => onViewRecommendation(block.id)}
              className={`w-full min-h-[48px] px-5 py-3 rounded-xl font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-colors ${
                block.sensorDead
                  ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                  : 'bg-forest hover:bg-forest-hover text-white cursor-pointer'
              }`}
            >
              <span>LIHAT REKOMENDASI</span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onOpenFieldReport(block.id)}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-ink font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ClipboardPlus size={16} aria-hidden="true" />
              <span>Catat Laporan Lapangan</span>
            </button>
          </div>
        </section>

        {/* Grafik 14 hari + prediksi + batas 0,4 m */}
        <section
          aria-label="Grafik muka air"
          style={{ animationDelay: '110ms' }}
          className="lg:col-span-7 xl:col-span-8 bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 animate-card-enter"
        >
          <div className="mb-4">
            <h2 className="text-lg font-bold text-ink">
              Grafik Muka Air {block.name}
            </h2>
            <p className="text-sm text-neutral-600">
              Perbandingan 14 hari terakhir, prediksi 3 hari ke depan, dan batas kering{' '}
              <span className="font-mono tabular-nums">{formatMeters(block.dryLimitM, 1)}</span>.
            </p>
          </div>

          <WaterLevelChart
            history={block.history14Days}
            prediction={block.prediction3DaysSeries}
            dryLimitM={block.dryLimitM}
            wetLimitM={block.wetLimitM}
            sensorDead={block.sensorDead}
          />
        </section>
      </div>
    </div>
  );
};
