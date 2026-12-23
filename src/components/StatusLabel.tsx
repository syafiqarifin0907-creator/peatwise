import React from 'react';
import { BlockStatus, SensorStatus } from '../types';
import { getBlockStatusMeta, getSensorStatusMeta } from '../utils/format';

interface BlockStatusLabelProps {
  status: BlockStatus;
  size?: 'sm' | 'md';
}

export const BlockStatusLabel: React.FC<BlockStatusLabelProps> = ({
  status,
  size = 'md',
}) => {
  const meta = getBlockStatusMeta(status);
  const sizing =
    size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-lg border whitespace-nowrap shrink-0 ${sizing} ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
    >
      {meta.label}
    </span>
  );
};

interface SensorStatusLabelProps {
  status: SensorStatus;
}

export const SensorStatusLabel: React.FC<SensorStatusLabelProps> = ({
  status,
}) => {
  const meta = getSensorStatusMeta(status);
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
    >
      {meta.label}
    </span>
  );
};
