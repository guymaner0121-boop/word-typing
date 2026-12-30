import React from 'react';
import { LINE_COLOR_MAP } from '../data/seoulLines';

interface RouteBadgeProps {
  badgeText: string;
  color?: string;
  size?: number;
  isRandom?: boolean;
  className?: string;
}

export const RouteBadge: React.FC<RouteBadgeProps> = ({
  badgeText,
  color,
  size = 28,
  isRandom = false,
  className = '',
}) => {
  const fill = color ?? LINE_COLOR_MAP[badgeText] ?? '#657181';

  if (isRandom) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className={`route-badge ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="random-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00a84f" />
            <stop offset="28%" stopColor="#00a5de" />
            <stop offset="56%" stopColor="#996cac" />
            <stop offset="80%" stopColor="#e6186c" />
            <stop offset="100%" stopColor="#ef7c1c" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill="#5e6a7a" stroke="url(#random-ring-grad)" strokeWidth="8" />
        <text
          x="50"
          y="53"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#ffffff"
          fontSize="56"
          fontWeight="700"
          fontFamily="Pretendard Variable, system-ui, sans-serif"
        >
          ?
        </text>
      </svg>
    );
  }

  const fontSize = badgeText.length > 1 ? 42 : 58;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`route-badge ${className}`}
      aria-hidden="true"
    >
      <circle cx="50" cy="50" r="49" fill={fill} />
      <text
        x="50"
        y="52"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#ffffff"
        fontSize={fontSize}
        fontWeight="700"
        fontFamily="Pretendard Variable, system-ui, sans-serif"
      >
        {badgeText}
      </text>
    </svg>
  );
};
