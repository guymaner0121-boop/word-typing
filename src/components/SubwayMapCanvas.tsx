import React, { useEffect, useRef } from 'react';
import { SEOUL_LINES } from '../data/seoulLines';
import type { MapCameraMode, MapTheme, Station, SubwayLine, TrainMotionMode } from '../types/metro';

interface SubwayMapCanvasProps {
  activeLine: SubwayLine;
  routeStations: Station[];
  currentIndex: number;
  completedCount: number;
  theme: MapTheme;
  cameraMode: MapCameraMode;
  zoomPercent: number;
  motionMode: TrainMotionMode;
  stepProgress?: number; // 0..1 intra-station progress for dynamic mode
  hideCurrentLabel?: boolean;
  rivalProgress?: number | null; // fractional station index for Chase Mode
  onZoomChange?: (zoomPercent: number) => void;
}

// Reference center of Seoul (City Hall)
const REF_LAT = 37.555;
const REF_LNG = 126.985;
const COS_LAT = Math.cos((REF_LAT * Math.PI) / 180);

// Convert lat/lng to normalized local kilometer coordinates
function projectGeo(lat: number, lng: number): [number, number] {
  const x = (lng - REF_LNG) * 111.32 * COS_LAT;
  const y = -(lat - REF_LAT) * 110.57;
  return [x, y];
}

// Stylized Han River centerline (real Seoul lat/lng curve)
const HAN_RIVER_POINTS: [number, number][] = [
  [37.595, 126.78],
  [37.575, 126.825],
  [37.561, 126.868],
  [37.547, 126.898],
  [37.535, 126.917],
  [37.529, 126.934],
  [37.519, 126.956],
  [37.515, 126.980],
  [37.516, 127.002],
  [37.526, 127.022],
  [37.533, 127.043],
  [37.525, 127.067],
  [37.522, 127.092],
  [37.536, 127.110],
  [37.555, 127.125],
  [37.576, 127.155],
  [37.588, 127.205],
];

// Tributaries (Jungnangcheon, Anyangcheon, Tancheon)
const TRIBUTARIES: [number, number][][] = [
  [
    [37.705, 127.055],
    [37.655, 127.058],
    [37.610, 127.063],
    [37.572, 127.064],
    [37.548, 127.042],
    [37.533, 127.043],
  ],
  [
    [37.410, 126.905],
    [37.465, 126.885],
    [37.508, 126.878],
    [37.542, 126.882],
    [37.552, 126.885],
  ],
  [
    [37.420, 127.115],
    [37.475, 127.105],
    [37.505, 127.078],
    [37.522, 127.070],
  ],
];

// Iconic Seoul parks & green zones (lat, lng, rx_km, ry_km, rotation)
const SEOUL_PARKS: [number, number, number, number, number][] = [
  [37.551, 126.988, 1.05, 0.72, -0.25], // Namsan
  [37.579, 126.977, 0.55, 0.45, 0.1],   // Gyeongbokgung / Bukchon
  [37.579, 126.993, 0.52, 0.44, -0.1],  // Changdeokgung / Jongmyo
  [37.567, 126.973, 0.35, 0.28, 0.2],   // Deoksugung / Jeongdong
  [37.544, 127.037, 0.65, 0.52, 0.15],  // Seoul Forest
  [37.549, 127.081, 0.55, 0.48, -0.1],  // Children's Grand Park
  [37.520, 127.122, 0.90, 0.70, 0.2],   // Olympic Park
  [37.526, 126.922, 0.55, 0.22, -0.55], // Yeouido Park
  [37.567, 126.890, 0.85, 0.60, 0.3],   // World Cup Park
  [37.493, 126.919, 0.45, 0.38, 0.0],   // Boramae Park
  [37.435, 127.015, 1.35, 0.95, 0.15],  // Seoul Grand Park
  [37.628, 126.990, 2.2, 1.5, -0.2],    // Bukhansan
  [37.460, 126.960, 2.1, 1.2, 0.1],     // Gwanaksan
  [37.510, 127.102, 0.42, 0.18, 0.05],  // Seokchon Lake Park
];

// Major arterial roads for crisp urban map look matching MetroTyping dark/light map
const MAJOR_ROADS: [number, number][][] = [
  // Sejong-daero -> Hangang-daero -> Dongjak-daero
  [[37.580, 126.977], [37.566, 126.977], [37.555, 126.971], [37.535, 126.973], [37.518, 126.968], [37.503, 126.979], [37.476, 126.982]],
  // Jong-ro / Eulji-ro East-West corridor
  [[37.566, 126.935], [37.566, 126.966], [37.566, 126.982], [37.566, 127.008], [37.565, 127.040], [37.562, 127.080]],
  [[37.571, 126.960], [37.571, 126.977], [37.571, 127.010], [37.580, 127.047], [37.590, 127.085]],
  // Teheran-ro & Gangnam-daero
  [[37.492, 126.990], [37.498, 127.028], [37.505, 127.049], [37.510, 127.074], [37.513, 127.100], [37.516, 127.131]],
  [[37.527, 127.022], [37.511, 127.021], [37.498, 127.028], [37.484, 127.035], [37.460, 127.040]],
  // Sinchon -> Mapo -> Yeouido -> Yeongdeungpo
  [[37.560, 126.915], [37.555, 126.937], [37.544, 126.952], [37.528, 126.930], [37.516, 126.908], [37.505, 126.885]],
  // Olympic-daero / Gangbyeonbuk-ro riverfront highways
  [[37.555, 126.845], [37.530, 126.910], [37.511, 126.965], [37.511, 127.015], [37.520, 127.065], [37.526, 127.120]],
  [[37.568, 126.855], [37.544, 126.915], [37.525, 126.965], [37.538, 127.020], [37.535, 127.085], [37.550, 127.128]],
  // Northern Ring & Dobong-ro
  [[37.690, 127.047], [37.653, 127.048], [37.615, 127.030], [37.588, 127.016], [37.571, 127.010]],
  // Songpa-daero
  [[37.540, 127.124], [37.513, 127.100], [37.493, 127.118], [37.470, 127.127], [37.432, 127.129]],
];

function drawTaegeukBadge(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, r * 0.22);
  ctx.strokeStyle = '#1b2230';
  ctx.stroke();

  const innerR = r * 0.68;
  // 3-part Samtaegeuk ring (authentic Seoul Metro transfer emblem)
  const colors = ['#e53935', '#1e88e5', '#fdd835'];
  for (let i = 0; i < 3; i++) {
    const start = (i * 2 * Math.PI) / 3 - Math.PI / 2;
    const end = start + (2 * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, innerR, start, end);
    ctx.closePath();
    ctx.fillStyle = colors[i];
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x, y, innerR * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

function drawSubwayTrain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  accentColor: string,
  isRival = false
) {
  ctx.save();
  ctx.translate(x, y);
  // Keep train upright-ish with subtle tilt along track direction
  let tilt = angle;
  if (tilt > Math.PI / 2) tilt -= Math.PI;
  if (tilt < -Math.PI / 2) tilt += Math.PI;
  ctx.rotate(tilt * 0.65);

  // Soft drop shadow
  ctx.shadowColor = isRival ? 'rgba(239, 68, 68, 0.55)' : 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;

  const w = 42;
  const h = 24;
  const rx = 8;

  // Train body
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, rx);
  ctx.fillStyle = isRival ? '#2b1015' : '#f8fafc';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = isRival ? '#ef4444' : accentColor;
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Bottom color stripe
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 2, 2, w - 4, h / 2 - 4, [0, 0, 5, 5]);
  ctx.fillStyle = isRival ? '#ef4444' : accentColor;
  ctx.fill();

  // Windows
  ctx.fillStyle = isRival ? '#fca5a5' : '#2c3a4f';
  ctx.beginPath();
  ctx.roundRect(-14, -8, 11, 8, 2.5);
  ctx.roundRect(1, -8, 11, 8, 2.5);
  ctx.fill();

  // Headlight dot
  ctx.beginPath();
  ctx.arc(16, -2, 2.3, 0, Math.PI * 2);
  ctx.fillStyle = isRival ? '#fde047' : '#fef08a';
  ctx.fill();

  // Cute wheels
  ctx.fillStyle = '#1e2430';
  ctx.beginPath();
  ctx.arc(-11, h / 2, 3.2, 0, Math.PI * 2);
  ctx.arc(11, h / 2, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export const SubwayMapCanvas: React.FC<SubwayMapCanvasProps> = ({
  activeLine,
  routeStations,
  currentIndex,
  completedCount,
  theme,
  cameraMode,
  zoomPercent,
  motionMode,
  stepProgress = 0,
  hideCurrentLabel = false,
  rivalProgress = null,
  onZoomChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Mutable animation state for smooth 60fps camera + train interpolation
  const animRef = useRef({
    camX: 0,
    camY: 0,
    scale: 88,
    trainX: 0,
    trainY: 0,
    trainAngle: 0,
    initialized: false,
    panOffsetX: 0,
    panOffsetY: 0,
  });

  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  // Reset user drag offset whenever station advances or camera mode toggles
  useEffect(() => {
    animRef.current.panOffsetX = 0;
    animRef.current.panOffsetY = 0;
  }, [currentIndex, cameraMode, activeLine.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const safeIdx = Math.min(Math.max(0, currentIndex), Math.max(0, routeStations.length - 1));
      const curStation = routeStations[safeIdx] ?? activeLine.directions[0].stations[0];
      const nextStation = routeStations[Math.min(safeIdx + 1, routeStations.length - 1)] ?? curStation;
      const prevStation = routeStations[Math.max(safeIdx - 1, 0)] ?? curStation;

      const [curTrainX, curTrainY] = projectGeo(curStation.lat, curStation.lng);
      const [prevTrainX, prevTrainY] = projectGeo(prevStation.lat, prevStation.lng);
      const [nextTrainX, nextTrainY] = projectGeo(nextStation.lat, nextStation.lng);

      // In dynamic mode, move the train from the previous station toward the station currently being typed
      const intraFraction =
        motionMode === 'dynamic' && safeIdx > 0
          ? Math.max(0, Math.min(1, stepProgress))
          : 1;
      const targetTrainX = prevTrainX + (curTrainX - prevTrainX) * intraFraction;
      const targetTrainY = prevTrainY + (curTrainY - prevTrainY) * intraFraction;

      // Compute train orientation along active route
      let targetAngle = animRef.current.trainAngle;
      if (safeIdx > 0 && prevStation !== curStation) {
        targetAngle = Math.atan2(curTrainY - prevTrainY, curTrainX - prevTrainX);
      } else if (nextStation !== curStation) {
        targetAngle = Math.atan2(nextTrainY - curTrainY, nextTrainX - curTrainX);
      }

      // Compute target camera center & scale
      let targetCamX = targetTrainX;
      let targetCamY = targetTrainY;
      let targetScale = (zoomPercent / 100) * 145;

      if (cameraMode === 'overview' && routeStations.length > 1) {
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        for (const st of routeStations) {
          const [sx, sy] = projectGeo(st.lat, st.lng);
          if (sx < minX) minX = sx;
          if (sx > maxX) maxX = sx;
          if (sy < minY) minY = sy;
          if (sy > maxY) maxY = sy;
        }
        targetCamX = (minX + maxX) / 2;
        targetCamY = (minY + maxY) / 2;
        const spanX = Math.max(2.2, maxX - minX);
        const spanY = Math.max(2.2, maxY - minY);
        const fitScale = Math.min((width * 0.72) / spanX, (height * 0.56) / spanY);
        targetScale = Math.max(14, Math.min(180, fitScale * (zoomPercent / 100)));
      }

      const anim = animRef.current;
      if (!anim.initialized || prefersReducedMotion || motionMode === 'classic') {
        anim.camX = targetCamX;
        anim.camY = targetCamY;
        anim.scale = targetScale;
        anim.trainX = targetTrainX;
        anim.trainY = targetTrainY;
        anim.trainAngle = targetAngle;
        anim.initialized = true;
      } else {
        const lerp = 0.11;
        anim.camX += (targetCamX - anim.camX) * lerp;
        anim.camY += (targetCamY - anim.camY) * lerp;
        anim.scale += (targetScale - anim.scale) * 0.14;
        anim.trainX += (targetTrainX - anim.trainX) * 0.14;
        anim.trainY += (targetTrainY - anim.trainY) * 0.14;
        const angleDiff = Math.atan2(
          Math.sin(targetAngle - anim.trainAngle),
          Math.cos(targetAngle - anim.trainAngle)
        );
        anim.trainAngle += angleDiff * 0.16;
      }

      const centerX = width * 0.5 + anim.panOffsetX;
      // Place center slightly above midpoint so the bottom signboard HUD never covers the active station
      const centerY = height * (cameraMode === 'overview' ? 0.44 : 0.46) + anim.panOffsetY;

      const toScreen = (lat: number, lng: number): [number, number] => {
        const [gx, gy] = projectGeo(lat, lng);
        return [
          centerX + (gx - anim.camX) * anim.scale,
          centerY + (gy - anim.camY) * anim.scale,
        ];
      };

      const toScreenKm = (gx: number, gy: number): [number, number] => [
        centerX + (gx - anim.camX) * anim.scale,
        centerY + (gy - anim.camY) * anim.scale,
      ];

      // 1. Background map canvas
      const isDark = theme === 'dark';
      ctx.fillStyle = isDark ? '#273245' : '#e8edf3';
      ctx.fillRect(0, 0, width, height);

      // Subtle city block grid texture
      const gridKm = anim.scale > 80 ? 0.4 : 1.2;
      const gridStepPx = gridKm * anim.scale;
      if (gridStepPx >= 18) {
        ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.032)' : 'rgba(15,23,42,0.045)';
        ctx.lineWidth = 1;
        const startX = ((centerX - anim.camX * anim.scale) % gridStepPx + gridStepPx) % gridStepPx;
        const startY = ((centerY - anim.camY * anim.scale) % gridStepPx + gridStepPx) % gridStepPx;
        ctx.beginPath();
        for (let x = startX; x < width; x += gridStepPx) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
        }
        for (let y = startY; y < height; y += gridStepPx) {
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
        }
        ctx.stroke();
      }

      // 2. Green Parks
      ctx.fillStyle = isDark ? 'rgba(22, 102, 74, 0.62)' : 'rgba(167, 224, 178, 0.72)';
      for (const [lat, lng, rxKm, ryKm, rot] of SEOUL_PARKS) {
        const [sx, sy] = toScreen(lat, lng);
        const rx = rxKm * anim.scale;
        const ry = ryKm * anim.scale;
        if (sx + rx < -40 || sx - rx > width + 40 || sy + ry < -40 || sy - ry > height + 40) continue;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Tributaries & Han River
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = isDark ? '#1a3658' : '#a8d3f2';
      for (const stream of TRIBUTARIES) {
        ctx.beginPath();
        stream.forEach(([lat, lng], idx) => {
          const [sx, sy] = toScreen(lat, lng);
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.lineWidth = Math.max(4, 0.22 * anim.scale);
        ctx.stroke();
      }

      ctx.beginPath();
      HAN_RIVER_POINTS.forEach(([lat, lng], idx) => {
        const [sx, sy] = toScreen(lat, lng);
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.lineWidth = Math.max(12, 0.92 * anim.scale);
      ctx.strokeStyle = isDark ? '#1a385c' : '#96ccf0';
      ctx.stroke();

      // 4. Arterial Roads
      ctx.strokeStyle = isDark ? 'rgba(95, 110, 134, 0.45)' : 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = Math.max(2, Math.min(8, anim.scale * 0.055));
      for (const road of MAJOR_ROADS) {
        ctx.beginPath();
        road.forEach(([lat, lng], idx) => {
          const [sx, sy] = toScreen(lat, lng);
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.stroke();
      }

      // 5. Inactive Seoul Subway Lines (subtle background network)
      for (const line of SEOUL_LINES) {
        if (line.id === activeLine.id) continue;
        ctx.save();
        ctx.globalAlpha = isDark ? 0.34 : 0.42;
        ctx.strokeStyle = line.color;
        ctx.lineWidth = Math.max(2.5, Math.min(5, anim.scale * 0.04));
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (const poly of line.mapPolylines) {
          ctx.beginPath();
          poly.forEach((st, idx) => {
            const [sx, sy] = toScreen(st.lat, st.lng);
            if (idx === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          });
          ctx.stroke();
        }

        // Background station labels when zoomed in
        if (anim.scale >= 75) {
          ctx.font = '500 12px "Pretendard Variable", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = isDark ? 'rgba(203, 213, 225, 0.55)' : 'rgba(51, 65, 85, 0.55)';
          const seen = new Set<string>();
          for (const poly of line.mapPolylines) {
            for (const st of poly) {
              if (seen.has(st.name)) continue;
              seen.add(st.name);
              const [sx, sy] = toScreen(st.lat, st.lng);
              if (sx < -30 || sx > width + 30 || sy < -30 || sy > height + 30) continue;
              ctx.beginPath();
              ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
              ctx.fillStyle = isDark ? 'rgba(226, 232, 240, 0.4)' : 'rgba(100, 116, 139, 0.45)';
              ctx.fill();
              ctx.fillText(st.name, sx, sy + 16);
            }
          }
        }
        ctx.restore();
      }

      // 6. Active Line Full Polylines (base line in slightly softer opacity)
      ctx.save();
      ctx.strokeStyle = activeLine.color;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = Math.max(4, Math.min(7.5, anim.scale * 0.062));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const poly of activeLine.mapPolylines) {
        ctx.beginPath();
        poly.forEach((st, idx) => {
          const [sx, sy] = toScreen(st.lat, st.lng);
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.stroke();
      }
      ctx.restore();

      // 7. Active Run Route Segment (full bright glow)
      if (routeStations.length > 1) {
        ctx.save();
        ctx.strokeStyle = activeLine.color;
        ctx.lineWidth = Math.max(5, Math.min(8.5, anim.scale * 0.072));
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = activeLine.color;
        ctx.shadowBlur = isDark ? 10 : 4;
        ctx.beginPath();
        routeStations.forEach((st, idx) => {
          const [sx, sy] = toScreen(st.lat, st.lng);
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.stroke();
        ctx.restore();
      }

      // 8. Active Route Station Nodes & Labels
      const showAllLabels = anim.scale >= 42 || routeStations.length <= 16;
      const labelStep = showAllLabels ? 1 : Math.max(2, Math.ceil(routeStations.length / 18));

      routeStations.forEach((st, idx) => {
        const [sx, sy] = toScreen(st.lat, st.lng);
        if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) return;

        const isCurrent = idx === safeIdx;
        const isDone = idx < completedCount;
        const isTransfer = Boolean(st.transfers && st.transfers.length > 0);
        const nodeRadius = isCurrent ? 10 : isTransfer ? 8.5 : 6.8;

        if (isCurrent) {
          // Subtle radar pulse halo around active station
          ctx.save();
          ctx.beginPath();
          ctx.arc(sx, sy, 18, 0, Math.PI * 2);
          ctx.fillStyle = `${activeLine.color}38`;
          ctx.fill();
          ctx.restore();
        }

        if (isTransfer) {
          drawTaegeukBadge(ctx, sx, sy, nodeRadius);
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, nodeRadius, 0, Math.PI * 2);
          ctx.fillStyle = isDone ? activeLine.color : '#ffffff';
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = isDone ? '#ffffff' : activeLine.color;
          ctx.stroke();
        }

        // Station label
        const shouldDrawLabel =
          isCurrent ||
          idx === 0 ||
          idx === routeStations.length - 1 ||
          idx === safeIdx + 1 ||
          idx === safeIdx - 1 ||
          idx % labelStep === 0;

        if (shouldDrawLabel) {
          const labelText =
            hideCurrentLabel && isCurrent ? '???' : st.name;

          ctx.save();
          ctx.font = isCurrent
            ? '700 15px "Pretendard Variable", system-ui, sans-serif'
            : '600 13px "Pretendard Variable", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.lineWidth = 4;
          ctx.strokeStyle = isDark ? 'rgba(18, 24, 34, 0.92)' : 'rgba(255, 255, 255, 0.94)';
          const yOffset = isCurrent ? 20 : 13;
          ctx.strokeText(labelText, sx, sy + yOffset);
          ctx.fillStyle = isCurrent
            ? isDark
              ? '#ffffff'
              : '#0f172a'
            : isDark
              ? '#dbe3ee'
              : '#1e293b';
          ctx.fillText(labelText, sx, sy + yOffset);
          ctx.restore();
        }
      });

      // 9. Rival Train (Chase Mode)
      if (rivalProgress !== null && routeStations.length > 1) {
        const clamped = Math.max(0, Math.min(routeStations.length - 1, rivalProgress));
        const rIdx = Math.floor(clamped);
        const frac = clamped - rIdx;
        const sA = routeStations[rIdx];
        const sB = routeStations[Math.min(rIdx + 1, routeStations.length - 1)];
        const [ax, ay] = projectGeo(sA.lat, sA.lng);
        const [bx, by] = projectGeo(sB.lat, sB.lng);
        const rxKm = ax + (bx - ax) * frac;
        const ryKm = ay + (by - ay) * frac;
        const [rsx, rsy] = toScreenKm(rxKm, ryKm);
        const rAngle = Math.atan2(by - ay, bx - ax);
        drawSubwayTrain(ctx, rsx, rsy - 2, rAngle, '#ef4444', true);
      }

      // 10. Player Train Icon
      const [tsx, tsy] = toScreenKm(anim.trainX, anim.trainY);
      drawSubwayTrain(ctx, tsx, tsy - 2, anim.trainAngle, activeLine.color, false);

      // Soft top vignette for HUD readability
      const topGrad = ctx.createLinearGradient(0, 0, 0, 96);
      topGrad.addColorStop(0, isDark ? 'rgba(14, 18, 25, 0.78)' : 'rgba(241, 245, 249, 0.78)');
      topGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, width, 96);

      ctx.restore();
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeLine, routeStations, currentIndex, completedCount, theme, cameraMode, zoomPercent, motionMode, stepProgress, hideCurrentLabel, rivalProgress]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    animRef.current.panOffsetX += dx;
    animRef.current.panOffsetY += dy;
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (!onZoomChange) return;
    const delta = e.deltaY < 0 ? 12 : -12;
    const next = Math.max(40, Math.min(200, zoomPercent + delta));
    onZoomChange(next);
  };

  return (
    <canvas
      ref={canvasRef}
      className="subway-map-canvas"
      aria-label={`${activeLine.fullName} 인터랙티브 지하철 노선 지도`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
    />
  );
};
