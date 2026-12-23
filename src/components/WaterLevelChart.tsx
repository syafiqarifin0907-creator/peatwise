import React, { useMemo, useState } from 'react';
import { HistoryPoint } from '../types';
import { formatMeters } from '../utils/format';

interface WaterLevelChartProps {
  history: HistoryPoint[];
  prediction: HistoryPoint[];
  dryLimitM: number;
  wetLimitM: number;
  sensorDead?: boolean;
}

export const WaterLevelChart: React.FC<WaterLevelChartProps> = ({
  history,
  prediction,
  dryLimitM,
  wetLimitM,
  sensorDead = false,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 760;
  const height = 280;
  const padLeft = 58;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 46;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allPoints = useMemo(() => {
    const combined: Array<{
      dateLabel: string;
      depth: number;
      isPrediction: boolean;
    }> = [
      ...history.map((p) => ({
        dateLabel: p.dateLabel,
        depth: p.depth,
        isPrediction: false,
      })),
      ...(sensorDead
        ? []
        : prediction.map((p) => ({
            dateLabel: p.dateLabel,
            depth: p.depth,
            isPrediction: true,
          }))),
    ];
    return combined;
  }, [history, prediction, sensorDead]);

  const maxDepth = useMemo(() => {
    const maxVal = Math.max(
      dryLimitM + 0.12,
      ...allPoints.map((p) => p.depth),
      0.55
    );
    return Math.ceil(maxVal * 10) / 10;
  }, [allPoints, dryLimitM]);

  const minDepth = 0;

  const xForIndex = (idx: number) => {
    if (allPoints.length <= 1) return padLeft + plotW / 2;
    return padLeft + (idx / (allPoints.length - 1)) * plotW;
  };

  // Depth 0.0 m is at the top (surface), deeper values move downward
  const yForDepth = (depth: number) => {
    const ratio = (depth - minDepth) / (maxDepth - minDepth);
    return padTop + ratio * plotH;
  };

  const historyPath = useMemo(() => {
    if (history.length === 0) return '';
    return history
      .map((p, i) => {
        const x = xForIndex(i);
        const y = yForDepth(p.depth);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [history, allPoints.length, maxDepth]);

  const predictionPath = useMemo(() => {
    if (sensorDead || prediction.length === 0 || history.length === 0) return '';
    const startIdx = history.length - 1;
    const pts = [history[startIdx], ...prediction];
    return pts
      .map((p, offset) => {
        const x = xForIndex(startIdx + offset);
        const y = yForDepth(p.depth);
        return `${offset === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [history, prediction, sensorDead, allPoints.length, maxDepth]);

  const yTicks = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6].filter((t) => t <= maxDepth + 0.001);
  const dryY = yForDepth(dryLimitM);
  const wetY = yForDepth(wetLimitM);

  const labelStep = allPoints.length > 12 ? 3 : 2;
  const activePoint = hoveredIdx !== null ? allPoints[hoveredIdx] : null;

  if (allPoints.length === 0) {
    return (
      <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-8 text-center text-sm text-neutral-600">
        Belum ada data grafik muka air untuk blok ini.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-700">
        <span className="inline-flex items-center gap-2">
          <svg width="24" height="8" aria-hidden="true">
            <line x1="0" y1="4" x2="24" y2="4" stroke="#1b4332" strokeWidth="2.5" />
          </svg>
          <span className="font-medium">Muka air 14 hari (garis penuh)</span>
        </span>
        {!sensorDead && prediction.length > 0 && (
          <span className="inline-flex items-center gap-2">
            <svg width="24" height="8" aria-hidden="true">
              <line
                x1="0"
                y1="4"
                x2="24"
                y2="4"
                stroke="#1b4332"
                strokeWidth="2.5"
                strokeDasharray="5 4"
              />
            </svg>
            <span className="font-medium">Prediksi 3 hari (garis putus)</span>
          </span>
        )}
        <span className="inline-flex items-center gap-2">
          <svg width="24" height="8" aria-hidden="true">
            <line x1="0" y1="4" x2="24" y2="4" stroke="#dc2626" strokeWidth="2" />
          </svg>
          <span className="font-medium text-dry-fg">
            Batas kering {formatMeters(dryLimitM)} (garis merah)
          </span>
        </span>
      </div>

      {/* Responsive SVG wrapper */}
      <div className="relative w-full overflow-x-auto">
        <div className="min-w-[340px]">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Grafik muka air 14 hari, prediksi 3 hari, dan batas kering 0,40 m"
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {/* Ideal zone subtle tint between wetLimit and dryLimit */}
            <rect
              x={padLeft}
              y={wetY}
              width={plotW}
              height={Math.max(0, dryY - wetY)}
              fill="#dcfce7"
              fillOpacity="0.45"
            />

            {/* Dry zone subtle tint below dryLimit */}
            <rect
              x={padLeft}
              y={dryY}
              width={plotW}
              height={Math.max(0, padTop + plotH - dryY)}
              fill="#fee2e2"
              fillOpacity="0.38"
            />

            {/* Horizontal grid lines & Y axis labels */}
            {yTicks.map((tick) => {
              const y = yForDepth(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={padLeft + plotW}
                    y2={y}
                    stroke="#e5e7eb"
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#4b5563"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {tick.toFixed(1).replace('.', ',')} m
                  </text>
                </g>
              );
            })}

            {/* Surface line 0,0 m */}
            <line
              x1={padLeft}
              y1={padTop}
              x2={padLeft + plotW}
              y2={padTop}
              stroke="#9ca3af"
              strokeWidth="1"
            />
            <text
              x={padLeft + 6}
              y={padTop - 8}
              fontSize="10"
              fill="#4b5563"
              fontWeight="600"
            >
              Permukaan tanah gambut (0,0 m)
            </text>

            {/* Prediction area divider */}
            {!sensorDead && prediction.length > 0 && history.length > 0 && (
              <line
                x1={xForIndex(history.length - 1)}
                y1={padTop}
                x2={xForIndex(history.length - 1)}
                y2={padTop + plotH}
                stroke="#9ca3af"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            )}

            {/* Batas 0,4 m red line */}
            <line
              x1={padLeft}
              y1={dryY}
              x2={padLeft + plotW}
              y2={dryY}
              stroke="#dc2626"
              strokeWidth="2"
            />
            <text
              x={padLeft + plotW - 6}
              y={dryY - 6}
              textAnchor="end"
              fontSize="11"
              fill="#b91c1c"
              fontWeight="700"
            >
              Batas {formatMeters(dryLimitM, 1)}
            </text>

            {/* Solid 14-day history line */}
            {historyPath && (
              <path
                d={historyPath}
                fill="none"
                stroke="#1b4332"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-line-draw"
              />
            )}

            {/* Dashed 3-day prediction line */}
            {predictionPath && (
              <path
                d={predictionPath}
                fill="none"
                stroke="#1b4332"
                strokeWidth="2.8"
                strokeDasharray="7 5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-pred-fade"
              />
            )}

            {/* Data points & X labels */}
            {allPoints.map((pt, idx) => {
              const x = xForIndex(idx);
              const y = yForDepth(pt.depth);
              const showLabel =
                idx === 0 ||
                idx === history.length - 1 ||
                idx === allPoints.length - 1 ||
                idx % labelStep === 0;
              const isHovered = hoveredIdx === idx;
              const isAboveDry = pt.depth > dryLimitM;

              return (
                <g key={`${pt.dateLabel}-${idx}`}>
                  {showLabel && (
                    <text
                      x={x}
                      y={height - 16}
                      textAnchor="middle"
                      fontSize="11"
                      fill={pt.isPrediction ? '#1b4332' : '#4b5563'}
                      fontWeight={pt.isPrediction || idx === history.length - 1 ? '600' : '400'}
                    >
                      {pt.dateLabel}
                    </text>
                  )}

                  {/* Point circle */}
                  <circle
                    cx={x}
                    cy={y}
                    r={isHovered ? 6 : pt.isPrediction ? 4 : 3.2}
                    fill={
                      isAboveDry
                        ? '#b91c1c'
                        : pt.isPrediction
                        ? '#ffffff'
                        : '#1b4332'
                    }
                    stroke={isAboveDry ? '#b91c1c' : '#1b4332'}
                    strokeWidth={pt.isPrediction || isHovered ? 2.2 : 1.5}
                    className={pt.isPrediction ? 'animate-pred-fade' : ''}
                    style={{ transition: 'r 140ms ease-out' }}
                  />

                  {/* Invisible generous hit target */}
                  <rect
                    x={x - plotW / Math.max(allPoints.length * 2, 12)}
                    y={padTop}
                    width={(plotW / Math.max(allPoints.length, 6))}
                    height={plotH + 20}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onClick={() => setHoveredIdx(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    tabIndex={0}
                    aria-label={`${pt.dateLabel}: ${formatMeters(pt.depth)}${pt.isPrediction ? ' (Prediksi)' : ''}`}
                  />
                </g>
              );
            })}

            {/* Hover vertical guide & readout inside SVG */}
            {hoveredIdx !== null && activePoint && (() => {
              const hx = xForIndex(hoveredIdx);
              const hy = yForDepth(activePoint.depth);
              const boxW = 148;
              const boxX = hx + 12 + boxW > width - 8 ? hx - boxW - 12 : hx + 12;
              const boxY = Math.max(padTop + 4, Math.min(hy - 26, padTop + plotH - 54));
              return (
                <g pointerEvents="none">
                  <line
                    x1={hx}
                    y1={padTop}
                    x2={hx}
                    y2={padTop + plotH}
                    stroke="#1b4332"
                    strokeWidth="1"
                    strokeOpacity="0.3"
                  />
                  <rect
                    x={boxX}
                    y={boxY}
                    width={boxW}
                    height={46}
                    rx="8"
                    fill="#111827"
                    fillOpacity="0.94"
                  />
                  <text
                    x={boxX + 10}
                    y={boxY + 18}
                    fontSize="11"
                    fill="#d1d5db"
                    fontWeight="500"
                  >
                    {activePoint.dateLabel} · {activePoint.isPrediction ? 'Prediksi' : 'Terukur'}
                  </text>
                  <text
                    x={boxX + 10}
                    y={boxY + 36}
                    fontSize="13"
                    fill="#ffffff"
                    fontWeight="700"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {formatMeters(activePoint.depth)} bawah tanah
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>
      </div>

      <p className="text-xs text-neutral-500">
        Angka lebih besar berarti muka air turun lebih dalam di bawah permukaan tanah gambut.
        {sensorDead ? ' Garis prediksi disembunyikan karena sensor sedang mati.' : ''}
      </p>
    </div>
  );
};
