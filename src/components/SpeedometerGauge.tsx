import React from 'react';

interface SpeedometerGaugeProps {
  cpm: number;
  accentColor: string;
}

export const SpeedometerGauge: React.FC<SpeedometerGaugeProps> = ({ cpm, accentColor }) => {
  const maxCpm = 700;
  const ratio = Math.min(1, Math.max(0, cpm / maxCpm));
  const angleDeg = -180 + ratio * 180;
  const angleRad = (angleDeg * Math.PI) / 180;
  const cx = 34;
  const cy = 34;
  const needleLen = 22;
  const nx = cx + Math.cos(angleRad) * needleLen;
  const ny = cy + Math.sin(angleRad) * needleLen;

  const arcRadius = 26;
  const halfCircumference = Math.PI * arcRadius;
  const dashOffset = halfCircumference * (1 - ratio);

  return (
    <svg
      width="68"
      height="40"
      viewBox="0 0 68 40"
      className="speedometer-svg"
      aria-hidden="true"
    >
      {/* Track arc */}
      <path
        d="M 8 34 A 26 26 0 0 1 60 34"
        fill="none"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Active arc */}
      <path
        d="M 8 34 A 26 26 0 0 1 60 34"
        fill="none"
        stroke={accentColor}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={halfCircumference}
        strokeDashoffset={dashOffset}
        style={{ transition: 'stroke-dashoffset 160ms ease-out' }}
      />
      {/* Needle */}
      <line
        x1={cx}
        y1={cy}
        x2={nx}
        y2={ny}
        stroke="#e6eaf0"
        strokeWidth="2.5"
        strokeLinecap="round"
        style={{ transition: 'all 160ms ease-out' }}
      />
      <circle cx={cx} cy={cy} r="3.5" fill="#f5f6f8" />
    </svg>
  );
};
