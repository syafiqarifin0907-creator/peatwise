import { BlockStatus, SensorStatus } from '../types';

export function formatMeters(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  return `${value.toFixed(digits).replace('.', ',')} m`;
}

export function formatMetersPlain(value: number, digits = 2): string {
  return value.toFixed(digits).replace('.', ',');
}

export function parseIndonesianDecimal(input: string): number {
  const normalized = input.trim().replace(',', '.');
  return Number.parseFloat(normalized);
}

export function formatDateId(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  const year = parts[0];
  const monthIdx = Number.parseInt(parts[1], 10) - 1;
  const day = Number.parseInt(parts[2], 10);
  if (monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) return isoDate;
  return `${day} ${months[monthIdx]} ${year}`;
}

export function getMonthLabelId(monthKey: string): string {
  const parts = monthKey.split('-');
  if (parts.length !== 2) return monthKey;
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  const monthIdx = Number.parseInt(parts[1], 10) - 1;
  if (monthIdx < 0 || monthIdx > 11) return monthKey;
  return `${months[monthIdx]} ${parts[0]}`;
}

export function getBlockStatusMeta(status: BlockStatus): {
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  dotColor: string;
  mapBgClass: string;
  mapHoverClass: string;
} {
  switch (status) {
    case 'ideal':
      return {
        label: 'Ideal',
        bgClass: 'bg-ideal-bg',
        textClass: 'text-ideal-fg',
        borderClass: 'border-ideal-border',
        dotColor: '#15803d',
        mapBgClass: 'bg-ideal-bg border-ideal-border text-ideal-fg',
        mapHoverClass: 'hover:bg-[#c8f7d9]',
      };
    case 'kering':
      return {
        label: 'Kering',
        bgClass: 'bg-dry-bg',
        textClass: 'text-dry-fg',
        borderClass: 'border-dry-border',
        dotColor: '#b91c1c',
        mapBgClass: 'bg-dry-bg border-dry-border text-dry-fg',
        mapHoverClass: 'hover:bg-[#fbd0d0]',
      };
    case 'basah':
      return {
        label: 'Basah',
        bgClass: 'bg-wet-bg',
        textClass: 'text-wet-fg',
        borderClass: 'border-wet-border',
        dotColor: '#1d4ed8',
        mapBgClass: 'bg-wet-bg border-wet-border text-wet-fg',
        mapHoverClass: 'hover:bg-[#c7dffd]',
      };
    case 'tanpa_data':
    default:
      return {
        label: 'Tanpa data',
        bgClass: 'bg-nodata-bg',
        textClass: 'text-nodata-fg',
        borderClass: 'border-nodata-border',
        dotColor: '#6b7280',
        mapBgClass: 'bg-nodata-bg border-nodata-border text-nodata-fg',
        mapHoverClass: 'hover:bg-[#e5e7eb]',
      };
  }
}

export function getSensorStatusMeta(status: SensorStatus): {
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
} {
  switch (status) {
    case 'aktif':
      return {
        label: 'Aktif',
        bgClass: 'bg-ideal-bg',
        textClass: 'text-ideal-fg',
        borderClass: 'border-ideal-border',
      };
    case 'terlambat':
      return {
        label: 'Terlambat',
        bgClass: 'bg-warn-bg',
        textClass: 'text-warn-fg',
        borderClass: 'border-warn-border',
      };
    case 'mati':
    default:
      return {
        label: 'Mati',
        bgClass: 'bg-nodata-bg',
        textClass: 'text-nodata-fg',
        borderClass: 'border-nodata-border',
      };
  }
}

export function computeBlockStatus(
  waterLevelM: number | null,
  wetLimitM: number,
  dryLimitM: number
): BlockStatus {
  if (waterLevelM === null || Number.isNaN(waterLevelM)) return 'tanpa_data';
  if (waterLevelM > dryLimitM) return 'kering';
  if (waterLevelM < wetLimitM) return 'basah';
  return 'ideal';
}

export function computeBlockStatusText(status: BlockStatus): string {
  return getBlockStatusMeta(status).label;
}
