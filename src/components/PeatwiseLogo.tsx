import React from 'react';

interface PeatwiseLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export const PeatwiseLogo: React.FC<PeatwiseLogoProps> = ({
  variant = 'dark',
  size = 'md',
}) => {
  const iconSize = size === 'lg' ? 40 : size === 'sm' ? 28 : 34;
  const textSize =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-xl';

  const textColor = variant === 'light' ? 'text-white' : 'text-forest';
  const markBg = variant === 'light' ? '#ffffff' : '#1b4332';
  const markFg = variant === 'light' ? '#1b4332' : '#ffffff';
  const waterColor = variant === 'light' ? '#38bdf8' : '#7dd3fc';

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="10" fill={markBg} />
        <path
          d="M20 8C14.5 13 11.5 17.5 11.5 21.5C11.5 26.2 15.3 30 20 30C24.7 30 28.5 26.2 28.5 21.5C28.5 17.5 25.5 13 20 8Z"
          fill={markFg}
        />
        <path
          d="M12.2 22.8C14.6 21.2 17.3 21.2 20 22.8C22.7 24.4 25.4 24.4 27.8 22.8V23.4C27.8 27.0 24.3 30 20 30C15.7 30 12.2 27.0 12.2 23.4V22.8Z"
          fill={waterColor}
          className="animate-water-bob"
        />
        <path
          d="M20 13.5V22.5"
          stroke={markBg}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`${textSize} font-bold tracking-tight whitespace-nowrap ${textColor}`}
      >
        PEATWISE
      </span>
    </div>
  );
};
