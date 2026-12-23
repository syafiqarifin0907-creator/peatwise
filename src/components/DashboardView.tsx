import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  AlertTriangle,
  Droplets,
  WifiOff,
  Clock,
} from 'lucide-react';
import { Block, BlockStatus } from '../types';
import { formatMeters, getBlockStatusMeta } from '../utils/format';

interface DashboardViewProps {
  villageName: string;
  lastSyncLabel: string;
  blocks: Block[];
  onSelectBlock: (blockId: string) => void;
  onOpenManualInput: (blockId: string) => void;
}

type MapFilter = 'semua' | BlockStatus;

export const DashboardView: React.FC<DashboardViewProps> = ({
  villageName,
  lastSyncLabel,
  blocks,
  onSelectBlock,
  onOpenManualInput,
}) => {
  const [filter, setFilter] = useState<MapFilter>('semua');

  const counts = useMemo(() => {
    const result = { kering: 0, ideal: 0, basah: 0, tanpa_data: 0 };
    blocks.forEach((b) => {
      result[b.status] += 1;
    });
    return result;
  }, [blocks]);

  const actionItems = useMemo(() => {
    const items: Array<{
      id: string;
      blockId: string;
      title: string;
      subtitle: string;
      tone: 'kering' | 'basah' | 'warn' | 'nodata';
      isSensorDead?: boolean;
    }> = [];

    blocks.forEach((b) => {
      if (b.sensorDead && b.status === 'tanpa_data') {
        items.push({
          id: `act-${b.id}`,
          blockId: b.id,
          title: `${b.name}: sensor tidak mengirim data`,
          subtitle: `Data terakhir ${b.lastUpdated} · perlu input manual`,
          tone: 'nodata',
          isSensorDead: true,
        });
      } else if (b.canalDry) {
        items.push({
          id: `act-${b.id}`,
          blockId: b.id,
          title: `${b.name}: kanal kering`,
          subtitle: 'Waspada kebakaran, periksa lahan, hubungi penyuluh',
          tone: 'warn',
        });
      } else if (b.status === 'ideal' && b.predictedStatus === 'kering') {
        items.push({
          id: `act-${b.id}`,
          blockId: b.id,
          title: `${b.name}: diperkirakan Kering dalam 3 hari`,
          subtitle: `Saat ini ${formatMeters(b.waterLevelM)} · prediksi ${formatMeters(b.predicted3DaysM)}`,
          tone: 'kering',
        });
      } else if (b.status === 'basah') {
        items.push({
          id: `act-${b.id}`,
          blockId: b.id,
          title: `${b.name}: Basah`,
          subtitle: `Muka air ${formatMeters(b.waterLevelM)} (di atas batas basah ${formatMeters(b.wetLimitM)})`,
          tone: 'basah',
        });
      } else if (b.weakSignal) {
        items.push({
          id: `act-${b.id}`,
          blockId: b.id,
          title: `${b.name}: Kering · sinyal sensor lemah`,
          subtitle: `Muka air ${formatMeters(b.waterLevelM)} · data terakhir ${b.lastUpdated}`,
          tone: 'warn',
        });
      }
    });

    const priority: Record<string, number> = {
      B: 1,
      F: 2,
      H: 3,
      C: 4,
      D: 5,
    };
    return items.sort(
      (a, b) => (priority[a.blockId] ?? 99) - (priority[b.blockId] ?? 99)
    );
  }, [blocks]);

  const summaryCards: Array<{
    key: BlockStatus;
    label: string;
    count: number;
    bg: string;
    text: string;
    border: string;
  }> = [
    {
      key: 'kering',
      label: 'Kering',
      count: counts.kering,
      bg: 'bg-dry-bg',
      text: 'text-dry-fg',
      border: 'border-dry-border',
    },
    {
      key: 'ideal',
      label: 'Ideal',
      count: counts.ideal,
      bg: 'bg-ideal-bg',
      text: 'text-ideal-fg',
      border: 'border-ideal-border',
    },
    {
      key: 'basah',
      label: 'Basah',
      count: counts.basah,
      bg: 'bg-wet-bg',
      text: 'text-wet-fg',
      border: 'border-wet-border',
    },
    {
      key: 'tanpa_data',
      label: 'Tanpa data',
      count: counts.tanpa_data,
      bg: 'bg-nodata-bg',
      text: 'text-nodata-fg',
      border: 'border-nodata-border',
    },
  ];

  const orderedIds = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
  const mapBlocks = orderedIds
    .map((id) => blocks.find((b) => b.id === id))
    .filter((b): b is Block => Boolean(b));

  const getToneBoxClass = (tone: 'kering' | 'basah' | 'warn' | 'nodata') => {
    switch (tone) {
      case 'kering':
        return 'bg-dry-bg text-dry-fg border-dry-border';
      case 'basah':
        return 'bg-wet-bg text-wet-fg border-wet-border';
      case 'warn':
        return 'bg-warn-bg text-warn-fg border-warn-border';
      case 'nodata':
      default:
        return 'bg-nodata-bg text-nodata-fg border-nodata-border';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            {villageName}
          </h1>
          <p className="mt-1 text-sm text-neutral-600 flex items-center gap-1.5 tabular-nums">
            <Clock size={15} className="text-neutral-500 shrink-0" aria-hidden="true" />
            <span>Data terakhir: {lastSyncLabel}</span>
          </p>
        </div>
        <p className="text-xs text-neutral-500">
          Klik salah satu blok untuk melihat kondisi dan rekomendasi.
        </p>
      </div>

      {/* Summary cards: Kering 2, Ideal 5, Basah 1, Tanpa data 1 */}
      <section aria-label="Ringkasan status blok">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {summaryCards.map((card, idx) => {
            const active = filter === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() =>
                  setFilter((prev) => (prev === card.key ? 'semua' : card.key))
                }
                aria-pressed={active}
                style={{ animationDelay: `${idx * 45}ms` }}
                className={`text-left rounded-2xl border p-4 sm:p-5 cursor-pointer animate-card-enter hover-lift ${card.bg} ${card.border} ${
                  active ? 'ring-2 ring-forest ring-offset-2' : 'hover:brightness-[0.98]'
                }`}
              >
                <div className={`text-sm font-semibold ${card.text}`}>
                  {card.label}
                </div>
                <div
                  className={`mt-1 text-3xl sm:text-4xl font-bold font-mono tabular-nums ${card.text}`}
                >
                  {card.count}
                </div>
                <div className={`mt-1 text-xs opacity-80 ${card.text}`}>
                  {active ? 'Filter aktif' : 'Blok sekat'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main split: Map (A-I) + Panel Perlu Tindakan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Map of blocks A to I */}
        <section
          aria-label="Peta blok sekat A sampai I"
          className="lg:col-span-7 xl:col-span-8 bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-bold text-ink">
                Peta Blok Sekat A–I
              </h2>
              <p className="text-sm text-neutral-600">
                Status selalu ditampilkan dengan kata dan warna.
              </p>
            </div>

            <div
              role="group"
              aria-label="Saring blok berdasarkan status"
              className="flex flex-wrap gap-1.5 p-1 bg-neutral-100 rounded-xl"
            >
              {(
                [
                  { id: 'semua', label: 'Semua' },
                  { id: 'kering', label: 'Kering' },
                  { id: 'ideal', label: 'Ideal' },
                  { id: 'basah', label: 'Basah' },
                  { id: 'tanpa_data', label: 'Tanpa data' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === item.id
                      ? 'bg-white text-forest shadow-sm'
                      : 'text-neutral-600 hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Schematic Canal & Block Grid */}
          <div className="rounded-xl bg-[#eef3ef] border border-neutral-200 p-3 sm:p-4">
            <div className="flex items-center justify-between text-xs text-neutral-600 mb-3 px-1">
              <span className="font-semibold">Saluran Utama Utara</span>
              <span>Utara ↑</span>
            </div>

            <div className="grid grid-cols-2 min-[520px]:grid-cols-3 gap-2.5 sm:gap-3.5 relative">
              {mapBlocks.map((block, idx) => {
                const meta = getBlockStatusMeta(block.status);
                const dimmed = filter !== 'semua' && block.status !== filter;

                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => onSelectBlock(block.id)}
                    style={{ animationDelay: `${100 + idx * 35}ms` }}
                    className={`group relative rounded-xl border-2 p-2.5 sm:p-4 min-h-[112px] sm:min-h-[132px] text-left flex flex-col justify-between cursor-pointer animate-card-enter hover-lift ${meta.mapBgClass} ${meta.mapHoverClass} ${
                      dimmed ? 'opacity-30' : 'opacity-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-base sm:text-lg font-bold tracking-tight">
                        {block.name}
                      </span>
                      <span className="text-xs font-semibold underline decoration-current/30 underline-offset-2 whitespace-nowrap">
                        {meta.label}
                      </span>
                    </div>

                    <div className="mt-2">
                      <div className="text-lg sm:text-2xl font-bold font-mono tabular-nums leading-none">
                        {block.waterLevelM !== null
                          ? formatMeters(block.waterLevelM)
                          : '—'}
                      </div>
                      <div className="mt-1 text-xs font-medium opacity-85 truncate">
                        {block.commodity}
                      </div>
                    </div>

                    <div className="mt-2 pt-1.5 border-t border-current/15 text-[11px] font-semibold leading-tight flex items-center justify-between gap-1">
                      {block.canalDry ? (
                        <span className="truncate">Kanal kering</span>
                      ) : block.weakSignal ? (
                        <span className="truncate">Sinyal lemah</span>
                      ) : block.sensorDead ? (
                        <span className="truncate">Sensor mati</span>
                      ) : block.status === 'ideal' && block.predictedStatus === 'kering' ? (
                        <span className="truncate">3 hari: Kering</span>
                      ) : (
                        <span className="truncate opacity-75">Lihat detail</span>
                      )}
                      <ChevronRight
                        size={14}
                        className="shrink-0 opacity-60 group-hover:translate-x-0.5 transition-transform"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-neutral-600 mt-3 px-1">
              <span>Saluran Sekunder Selatan</span>
              <span>Sekat kanal di batas antarblok</span>
            </div>
          </div>

          {/* Clear text legend */}
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-neutral-700">
            <span className="inline-flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-ideal-bg border border-ideal-border inline-block" aria-hidden="true" />
              <span>Ideal (0,20–0,40 m)</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-dry-bg border border-dry-border inline-block" aria-hidden="true" />
              <span>Kering (&gt; 0,40 m)</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-wet-bg border border-wet-border inline-block" aria-hidden="true" />
              <span>Basah (&lt; 0,20 m)</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-nodata-bg border border-nodata-border inline-block" aria-hidden="true" />
              <span>Tanpa data</span>
            </span>
          </div>
        </section>

        {/* Panel Perlu Tindakan */}
        <section
          aria-label="Panel Perlu Tindakan"
          className="lg:col-span-5 xl:col-span-4 bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6"
        >
          <div className="mb-4">
            <h2 className="text-lg font-bold text-ink">Perlu Tindakan</h2>
            <p className="text-sm text-neutral-600">
              {actionItems.length} blok memerlukan pemeriksaan atau tindak lanjut.
            </p>
          </div>

          <div className="divide-y divide-neutral-200">
            {actionItems.map((item, idx) => {
              const Icon =
                item.tone === 'warn'
                  ? AlertTriangle
                  : item.tone === 'basah'
                  ? Droplets
                  : item.tone === 'nodata'
                  ? WifiOff
                  : AlertTriangle;

              return (
                <div
                  key={item.id}
                  style={{ animationDelay: `${160 + idx * 55}ms` }}
                  className="py-3.5 first:pt-1 last:pb-1 animate-card-enter"
                >
                  <button
                    type="button"
                    onClick={() => onSelectBlock(item.blockId)}
                    className="w-full text-left flex items-start gap-3 group cursor-pointer rounded-xl p-2 -mx-2 hover:bg-neutral-50 transition-colors"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${getToneBoxClass(
                        item.tone
                      )}`}
                    >
                      <Icon size={18} aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm sm:text-base font-bold text-ink leading-snug group-hover:text-forest transition-colors">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-sm text-neutral-600 leading-snug">
                        {item.subtitle}
                      </p>
                    </div>
                    <ChevronRight
                      size={18}
                      className="text-neutral-400 shrink-0 mt-2.5 group-hover:text-forest group-hover:translate-x-0.5 transition-all"
                      aria-hidden="true"
                    />
                  </button>

                  {item.isSensorDead && (
                    <div className="mt-2 pl-[52px]">
                      <button
                        type="button"
                        onClick={() => onOpenManualInput(item.blockId)}
                        className="px-3.5 py-2 text-xs font-bold rounded-lg bg-forest text-white hover:bg-forest-hover transition-colors cursor-pointer"
                      >
                        Input Manual Blok {item.blockId}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
