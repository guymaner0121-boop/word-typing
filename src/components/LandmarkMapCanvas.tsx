import React, { useEffect, useRef } from 'react';
import type { Landmark } from '../data/seoulLandmarks';
import type { MapCameraMode, MapTheme, TrainMotionMode } from '../types/metro';

interface LandmarkMapCanvasProps {
  landmarks: Landmark[];
  currentIndex: number;
  completedCount: number;
  theme: MapTheme;
  cameraMode: MapCameraMode;
  zoomPercent: number;
  motionMode: TrainMotionMode;
  stepProgress?: number;
  accentColor?: string;
  onZoomChange?: (zoomPercent: number) => void;
}

const TILE_SIZE = 256;
const MIN_TILE_Z = 6;
const MAX_TILE_Z = 15;
const MAX_CACHED_TILES = 220;

interface TileEntry {
  img: HTMLImageElement;
  loaded: boolean;
  failed: boolean;
  usedFallback: boolean;
  retryAfter: number;
  loadedAt: number;
  lastUsed: number;
}

// Web Mercator (EPSG:3857) normalized coordinates in [0, 1]
function latLngToWorld(lat: number, lng: number): [number, number] {
  const x = (lng + 180) / 360;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const clamped = Math.max(-0.9999, Math.min(0.9999, sinLat));
  const y = 0.5 - Math.log((1 + clamped) / (1 - clamped)) / (4 * Math.PI);
  return [x, y];
}

// Clean Korean geographic labels overlaid on label-free Esri Gray Canvas tiles
const KOREAN_MAP_LABELS: {
  name: string;
  lat: number;
  lng: number;
  kind: 'river' | 'mountain' | 'district';
  minZoom: number;
}[] = [
  { name: '한 강', lat: 37.5235, lng: 126.970, kind: 'river', minZoom: 10 },
  { name: '한 강', lat: 37.5305, lng: 127.060, kind: 'river', minZoom: 12.2 },
  { name: '한 강', lat: 37.547, lng: 126.892, kind: 'river', minZoom: 12.2 },
  { name: '북한산', lat: 37.658, lng: 126.978, kind: 'mountain', minZoom: 10.5 },
  { name: '남산', lat: 37.5508, lng: 126.990, kind: 'mountain', minZoom: 12.0 },
  { name: '관악산', lat: 37.445, lng: 126.964, kind: 'mountain', minZoom: 10.5 },
  { name: '종로구', lat: 37.581, lng: 126.982, kind: 'district', minZoom: 11.2 },
  { name: '중구', lat: 37.560, lng: 126.996, kind: 'district', minZoom: 11.2 },
  { name: '용산구', lat: 37.532, lng: 126.980, kind: 'district', minZoom: 11.2 },
  { name: '마포구', lat: 37.556, lng: 126.908, kind: 'district', minZoom: 11.2 },
  { name: '성동구', lat: 37.556, lng: 127.042, kind: 'district', minZoom: 11.2 },
  { name: '광진구', lat: 37.542, lng: 127.086, kind: 'district', minZoom: 11.2 },
  { name: '강남구', lat: 37.503, lng: 127.048, kind: 'district', minZoom: 11.2 },
  { name: '서초구', lat: 37.492, lng: 127.008, kind: 'district', minZoom: 11.2 },
  { name: '송파구', lat: 37.508, lng: 127.108, kind: 'district', minZoom: 11.2 },
  { name: '영등포구', lat: 37.521, lng: 126.912, kind: 'district', minZoom: 11.2 },
  { name: '여의도', lat: 37.5245, lng: 126.926, kind: 'district', minZoom: 12.6 },
  { name: '잠실', lat: 37.515, lng: 127.092, kind: 'district', minZoom: 12.6 },
  { name: '성수', lat: 37.543, lng: 127.054, kind: 'district', minZoom: 12.8 },
  { name: '홍대', lat: 37.554, lng: 126.923, kind: 'district', minZoom: 12.8 },
  { name: '명동', lat: 37.562, lng: 126.985, kind: 'district', minZoom: 13.0 },
];

function buildTileUrl(style: 'dark' | 'light', z: number, x: number, y: number): string {
  const service =
    style === 'dark'
      ? 'Canvas/World_Dark_Gray_Base'
      : 'Canvas/World_Light_Gray_Base';
  // ArcGIS REST MapServer tiles use /{z}/{y}/{x} ordering
  return `https://server.arcgisonline.com/ArcGIS/rest/services/${service}/MapServer/tile/${z}/${y}/${x}`;
}

function buildFallbackTileUrl(z: number, x: number, y: number): string {
  return `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Clean square-pointer location badge with a pin icon inside (inspired by metrotyping.kr school icons).
 */
function drawPlaceIconBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  state: 'upcoming' | 'current' | 'done',
  isDark: boolean,
  accent: string
) {
  ctx.save();
  const size = state === 'current' ? 32 : state === 'done' ? 26 : 26;
  const half = size / 2;
  const tipH = 6;
  const topY = y - size - tipH + 4;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, state === 'current' ? 9 : 7, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Badge glow on current target
  if (state === 'current') {
    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
  } else {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
  }

  // Rounded square badge with bottom pointer triangle
  const r = 7;
  ctx.beginPath();
  ctx.moveTo(x - half + r, topY);
  ctx.lineTo(x + half - r, topY);
  ctx.quadraticCurveTo(x + half, topY, x + half, topY + r);
  ctx.lineTo(x + half, topY + size - r);
  ctx.quadraticCurveTo(x + half, topY + size, x + half - r, topY + size);
  ctx.lineTo(x + 5, topY + size);
  ctx.lineTo(x, topY + size + tipH);
  ctx.lineTo(x - 5, topY + size);
  ctx.lineTo(x - half + r, topY + size);
  ctx.quadraticCurveTo(x - half, topY + size, x - half, topY + size - r);
  ctx.lineTo(x - half, topY + r);
  ctx.quadraticCurveTo(x - half, topY, x - half + r, topY);
  ctx.closePath();

  if (state === 'done') {
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  } else if (state === 'current') {
    ctx.fillStyle = isDark ? '#2b2416' : '#fffbeb';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = accent;
    ctx.stroke();
  } else {
    ctx.fillStyle = isDark ? '#1e2532' : '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.9;
    ctx.strokeStyle = isDark ? 'rgba(245, 158, 11, 0.65)' : 'rgba(217, 119, 6, 0.72)';
    ctx.stroke();
  }

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Inner icon: crisp checkmark for completed, map-pin silhouette for upcoming/current
  const cx = x;
  const cy = topY + size / 2;

  if (state === 'done') {
    ctx.beginPath();
    ctx.moveTo(cx - 5.5, cy + 0.5);
    ctx.lineTo(cx - 1.5, cy + 4.5);
    ctx.lineTo(cx + 6, cy - 4);
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#111827';
    ctx.stroke();
  } else {
    const pinScale = state === 'current' ? 1.15 : 0.92;
    ctx.save();
    ctx.translate(cx, cy + 1);
    ctx.scale(pinScale, pinScale);
    ctx.beginPath();
    ctx.moveTo(0, 7.5);
    ctx.bezierCurveTo(-7.2, 1.5, -7.2, -7.5, 0, -7.5);
    ctx.bezierCurveTo(7.2, -7.5, 7.2, 1.5, 0, 7.5);
    ctx.closePath();
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, -1.8, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? '#1e2532' : '#ffffff';
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Cute custom-drawn traveling explorer mascot character ("토리" - cheerful round traveler buddy).
 */
function drawTravelerCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pulsePhase: number,
  facingRight: boolean
) {
  ctx.save();

  // Gentle expanding aura ring on the ground
  const t = (pulsePhase * 0.42) % 1;
  ctx.beginPath();
  ctx.arc(x, y + 4, 14 + t * 24, 0, Math.PI * 2);
  ctx.strokeStyle = '#fbbf24';
  ctx.globalAlpha = (1 - t) * 0.55;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Bouncy hop animation
  const hop = Math.abs(Math.sin(pulsePhase * 2.1)) * 5.5;
  const squash = 1 - Math.abs(Math.sin(pulsePhase * 2.1)) * 0.06;
  const cy = y - 8 - hop;

  // Soft ground shadow (shrinks slightly when jumping)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.beginPath();
  ctx.ellipse(x, y + 5, 13 - hop * 0.4, 4.5 - hop * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, cy);
  if (!facingRight) ctx.scale(-1, 1);
  ctx.scale(1 / squash, squash);

  // Cute tiny feet
  const footSwing = Math.sin(pulsePhase * 4.2) * 3;
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.ellipse(-6 + footSwing, 13, 4.8, 3.2, 0, 0, Math.PI * 2);
  ctx.ellipse(6 - footSwing, 13, 4.8, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny round ears on sides
  ctx.fillStyle = '#fde68a';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-11, -11, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(11, -11, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner ear pink
  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.arc(-11, -11, 2.5, 0, Math.PI * 2);
  ctx.arc(11, -11, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Main chubby body/head
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  const bodyGrad = ctx.createRadialGradient(-4, -6, 2, 0, 0, 17);
  bodyGrad.addColorStop(0, '#fffbeb');
  bodyGrad.addColorStop(0.68, '#fef3c7');
  bodyGrad.addColorStop(1, '#fcd34d');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 15.5, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#451a03';
  ctx.stroke();

  // Cute waving little side arms
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(-15, 2 + footSwing * 0.4, 3.8, 3, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(15, 2 - footSwing * 0.4, 3.8, 3, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute mini red/amber traveler scarf around bottom
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.ellipse(0, 9.2, 9.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#78350f';
  ctx.stroke();

  // Sparkling eyes
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(-5.2, -1, 2.3, 0, Math.PI * 2);
  ctx.arc(5.2, -1, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-4.5, -1.8, 0.9, 0, Math.PI * 2);
  ctx.arc(5.9, -1.8, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-9.2, 2.8, 3.2, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(9.2, 2.8, 3.2, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Happy smile
  ctx.beginPath();
  ctx.arc(0, 1.5, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#451a03';
  ctx.stroke();

  // Tiny explorer beret/cap on top
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.ellipse(1, -13, 8.2, 4, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#451a03';
  ctx.stroke();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(1, -17, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export const LandmarkMapCanvas: React.FC<LandmarkMapCanvasProps> = ({
  landmarks,
  currentIndex,
  completedCount,
  theme,
  cameraMode,
  zoomPercent,
  motionMode,
  stepProgress = 0,
  accentColor = '#f59e0b',
  onZoomChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tileCacheRef = useRef<Map<string, TileEntry>>(new Map());

  const animRef = useRef({
    camX: 0,
    camY: 0,
    zoom: 13.8,
    pinX: 0,
    pinY: 0,
    facingRight: true,
    initialized: false,
    panWorldX: 0,
    panWorldY: 0,
    pulse: 0,
  });

  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  // Reset user pan offset when advancing or changing course/camera mode
  useEffect(() => {
    animRef.current.panWorldX = 0;
    animRef.current.panWorldY = 0;
  }, [currentIndex, cameraMode, landmarks]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tileCache = tileCacheRef.current;

    const getTile = (style: 'dark' | 'light', z: number, x: number, y: number): TileEntry => {
      const key = `${style}/${z}/${x}/${y}`;
      const now = performance.now();
      const existing = tileCache.get(key);
      if (existing) {
        existing.lastUsed = now;
        if (existing.failed && now >= existing.retryAfter) {
          existing.failed = false;
          existing.usedFallback = false;
          existing.retryAfter = Infinity;
          existing.img.src = buildTileUrl(style, z, x, y);
        }
        return existing;
      }

      if (tileCache.size >= MAX_CACHED_TILES) {
        let oldestKey = '';
        let oldestTime = Infinity;
        for (const [k, v] of tileCache) {
          if (v.lastUsed < oldestTime) {
            oldestTime = v.lastUsed;
            oldestKey = k;
          }
        }
        if (oldestKey) tileCache.delete(oldestKey);
      }

      const img = new Image();
      const entry: TileEntry = {
        img,
        loaded: false,
        failed: false,
        usedFallback: false,
        retryAfter: Infinity,
        loadedAt: 0,
        lastUsed: now,
      };
      img.onload = () => {
        entry.loaded = true;
        entry.failed = false;
        entry.loadedAt = performance.now();
      };
      img.onerror = () => {
        if (!entry.usedFallback) {
          entry.usedFallback = true;
          img.src = buildFallbackTileUrl(z, x, y);
        } else {
          entry.failed = true;
          entry.retryAfter = performance.now() + 8000;
        }
      };
      img.src = buildTileUrl(style, z, x, y);
      tileCache.set(key, entry);
      return entry;
    };

    let rafId = 0;

    const render = () => {
      const now = performance.now();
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

      const safeIdx = Math.min(Math.max(0, currentIndex), Math.max(0, landmarks.length - 1));
      const cur = landmarks[safeIdx];
      const prevLm = safeIdx > 0 ? landmarks[safeIdx - 1] : cur;
      const [prevPinX, prevPinY] = latLngToWorld(prevLm.lat, prevLm.lng);
      const [curPinX, curPinY] = latLngToWorld(cur.lat, cur.lng);
      const intraFraction =
        motionMode === 'dynamic' && safeIdx > 0
          ? Math.max(0, Math.min(1, stepProgress))
          : 1;
      const targetPinX = prevPinX + (curPinX - prevPinX) * intraFraction;
      const targetPinY = prevPinY + (curPinY - prevPinY) * intraFraction;

      const anim = animRef.current;
      if (Math.abs(targetPinX - anim.pinX) > 1e-7) {
        anim.facingRight = targetPinX >= anim.pinX;
      }

      // Compute camera target
      let targetCamX = targetPinX;
      let targetCamY = targetPinY;
      let targetZoom = Math.max(
        MIN_TILE_Z + 0.5,
        Math.min(MAX_TILE_Z - 0.1, 13.7 + Math.log2(Math.max(40, zoomPercent) / 100))
      );

      if (cameraMode === 'overview' && landmarks.length > 1) {
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        for (const lm of landmarks) {
          const [wx, wy] = latLngToWorld(lm.lat, lm.lng);
          minX = Math.min(minX, wx);
          maxX = Math.max(maxX, wx);
          minY = Math.min(minY, wy);
          maxY = Math.max(maxY, wy);
        }
        targetCamX = (minX + maxX) / 2;
        targetCamY = (minY + maxY) / 2;
        const spanX = Math.max(0.00008, maxX - minX);
        const spanY = Math.max(0.00008, maxY - minY);
        const fitZx = Math.log2((width * 0.72) / (TILE_SIZE * spanX));
        const fitZy = Math.log2((height * 0.46) / (TILE_SIZE * spanY));
        const baseFit = Math.min(fitZx, fitZy);
        targetZoom = Math.max(
          MIN_TILE_Z + 0.4,
          Math.min(14.8, baseFit + Math.log2(Math.max(40, zoomPercent) / 100))
        );
      }

      anim.pulse += prefersReducedMotion ? 0 : 0.065;

      if (!anim.initialized || prefersReducedMotion || motionMode === 'classic') {
        anim.camX = targetCamX;
        anim.camY = targetCamY;
        anim.zoom = targetZoom;
        anim.pinX = targetPinX;
        anim.pinY = targetPinY;
        anim.initialized = true;
      } else {
        anim.camX += (targetCamX - anim.camX) * 0.085;
        anim.camY += (targetCamY - anim.camY) * 0.085;
        anim.zoom += (targetZoom - anim.zoom) * 0.12;
        anim.pinX += (targetPinX - anim.pinX) * 0.11;
        anim.pinY += (targetPinY - anim.pinY) * 0.11;
      }

      const isDark = theme === 'dark';
      const tileStyle: 'dark' | 'light' = isDark ? 'dark' : 'light';
      const worldPx = TILE_SIZE * Math.pow(2, anim.zoom);
      const centerScreenX = width * 0.5;
      const centerScreenY = height * (cameraMode === 'overview' ? 0.39 : 0.42);
      const camWorldX = anim.camX + anim.panWorldX;
      const camWorldY = anim.camY + anim.panWorldY;

      const worldToScreen = (wx: number, wy: number): [number, number] => [
        centerScreenX + (wx - camWorldX) * worldPx,
        centerScreenY + (wy - camWorldY) * worldPx,
      ];

      const toScreen = (lat: number, lng: number): [number, number] => {
        const [wx, wy] = latLngToWorld(lat, lng);
        return worldToScreen(wx, wy);
      };

      // 1. Base background color matching Esri Gray Canvas basemap
      ctx.fillStyle = isDark ? '#2a2e35' : '#e6e8ec';
      ctx.fillRect(0, 0, width, height);

      // 2. Real Esri Gray Canvas Web Mercator Map Tiles
      const tileZ = Math.max(MIN_TILE_Z, Math.min(MAX_TILE_Z, Math.round(anim.zoom)));
      const numTiles = Math.pow(2, tileZ);
      const tileDrawSize = worldPx / numTiles;

      const topLeftWX = camWorldX - centerScreenX / worldPx;
      const topLeftWY = camWorldY - centerScreenY / worldPx;
      const botRightWX = camWorldX + (width - centerScreenX) / worldPx;
      const botRightWY = camWorldY + (height - centerScreenY) / worldPx;

      const minTX = Math.max(0, Math.floor(topLeftWX * numTiles));
      const maxTX = Math.min(numTiles - 1, Math.floor(botRightWX * numTiles));
      const minTY = Math.max(0, Math.floor(topLeftWY * numTiles));
      const maxTY = Math.min(numTiles - 1, Math.floor(botRightWY * numTiles));

      for (let ty = minTY; ty <= maxTY; ty++) {
        for (let tx = minTX; tx <= maxTX; tx++) {
          const sx = centerScreenX + (tx / numTiles - camWorldX) * worldPx;
          const sy = centerScreenY + (ty / numTiles - camWorldY) * worldPx;
          const entry = getTile(tileStyle, tileZ, tx, ty);

          const isReady = (entry.loaded || entry.img.complete) && entry.img.naturalWidth > 0 && !entry.failed;
          if (isReady) {
            const fade = entry.loadedAt > 0 ? Math.min(1, (now - entry.loadedAt) / 220) : 1;
            const drawSingle = () => {
              if (entry.usedFallback && isDark) {
                ctx.save();
                ctx.filter = 'invert(0.92) hue-rotate(180deg) brightness(0.78) contrast(0.92) saturate(0.45)';
                ctx.drawImage(entry.img, sx, sy, tileDrawSize + 0.6, tileDrawSize + 0.6);
                ctx.restore();
              } else {
                ctx.drawImage(entry.img, sx, sy, tileDrawSize + 0.6, tileDrawSize + 0.6);
              }
            };
            if (fade < 1) {
              drawParentTileFallback(ctx, tileCache, tileStyle, tileZ, tx, ty, sx, sy, tileDrawSize, isDark);
              ctx.save();
              ctx.globalAlpha = fade;
              drawSingle();
              ctx.restore();
            } else {
              drawSingle();
            }
          } else {
            drawParentTileFallback(ctx, tileCache, tileStyle, tileZ, tx, ty, sx, sy, tileDrawSize, isDark);
          }
        }
      }

      // Subtle wash for crisp readability
      ctx.fillStyle = isDark ? 'rgba(15, 23, 38, 0.28)' : 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(0, 0, width, height);

      // 3. Subtle Korean River / Mountain / District Labels
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const lbl of KOREAN_MAP_LABELS) {
        if (anim.zoom < lbl.minZoom) continue;
        const [lx, ly] = toScreen(lbl.lat, lbl.lng);
        if (lx < -60 || lx > width + 60 || ly < -40 || ly > height + 40) continue;

        if (lbl.kind === 'river') {
          ctx.font = 'italic 700 13px "Pretendard Variable", system-ui, sans-serif';
          ctx.fillStyle = isDark ? 'rgba(125, 190, 255, 0.42)' : 'rgba(30, 108, 170, 0.5)';
          ctx.fillText(lbl.name, lx, ly);
        } else if (lbl.kind === 'mountain') {
          ctx.font = '700 12px "Pretendard Variable", system-ui, sans-serif';
          ctx.fillStyle = isDark ? 'rgba(110, 210, 165, 0.42)' : 'rgba(28, 118, 72, 0.5)';
          ctx.fillText(lbl.name, lx, ly);
        } else {
          ctx.font = '600 11.5px "Pretendard Variable", system-ui, sans-serif';
          ctx.fillStyle = isDark ? 'rgba(203, 213, 225, 0.34)' : 'rgba(51, 65, 85, 0.42)';
          ctx.fillText(lbl.name, lx, ly);
        }
      }
      ctx.restore();

      // 4. Clean Place Icon Badges & Labels (no tangled connecting lines!)
      const placedBoxes: { x1: number; y1: number; x2: number; y2: number }[] = [];
      const order = landmarks.map((_, i) => i);
      order.sort((a, b) => (a === safeIdx ? 1 : b === safeIdx ? -1 : a - b));

      // Priority bounding box for current label
      const [curSx, curSy] = toScreen(cur.lat, cur.lng);
      ctx.font = '800 13.5px "Pretendard Variable", system-ui, sans-serif';
      const curTextW = ctx.measureText(cur.name).width;
      placedBoxes.push({
        x1: curSx - curTextW / 2 - 12,
        y1: curSy + 10,
        x2: curSx + curTextW / 2 + 12,
        y2: curSy + 38,
      });

      for (const idx of order) {
        const lm = landmarks[idx];
        const [sx, sy] = toScreen(lm.lat, lm.lng);
        if (sx < -100 || sx > width + 100 || sy < -100 || sy > height + 100) continue;

        const isCurrent = idx === safeIdx;
        const isDone = idx < completedCount;
        const state: 'upcoming' | 'current' | 'done' = isCurrent
          ? 'current'
          : isDone
            ? 'done'
            : 'upcoming';

        drawPlaceIconBadge(ctx, sx, sy, state, isDark, accentColor);

        // Pill label
        ctx.save();
        ctx.font = isCurrent
          ? '800 13.5px "Pretendard Variable", system-ui, sans-serif'
          : '700 11.5px "Pretendard Variable", system-ui, sans-serif';
        const tw = ctx.measureText(lm.name).width;
        const padX = isCurrent ? 10 : 7;
        const pillH = isCurrent ? 25 : 20;
        const pillW = tw + padX * 2;
        const px = sx - pillW / 2;
        const py = sy + (isCurrent ? 10 : 8);

        const overlaps =
          !isCurrent &&
          placedBoxes.some(
            (b) => !(px + pillW < b.x1 || px > b.x2 || py + pillH < b.y1 || py > b.y2)
          );

        if (!overlaps) {
          if (!isCurrent) {
            placedBoxes.push({ x1: px - 2, y1: py - 2, x2: px + pillW + 2, y2: py + pillH + 2 });
          }

          ctx.shadowColor = 'rgba(0,0,0,0.35)';
          ctx.shadowBlur = isCurrent ? 10 : 5;
          ctx.shadowOffsetY = 2;
          drawRoundedRect(ctx, px, py, pillW, pillH, pillH / 2);
          ctx.fillStyle = isCurrent
            ? isDark
              ? 'rgba(15, 21, 32, 0.94)'
              : 'rgba(255, 255, 255, 0.97)'
            : isDark
              ? 'rgba(18, 24, 34, 0.84)'
              : 'rgba(255, 255, 255, 0.88)';
          ctx.fill();

          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;
          ctx.lineWidth = isCurrent ? 2 : 1;
          ctx.strokeStyle = isCurrent
            ? accentColor
            : isDone
              ? `${accentColor}99`
              : isDark
                ? 'rgba(255,255,255,0.16)'
                : 'rgba(15,23,42,0.14)';
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = isCurrent
            ? isDark
              ? '#ffffff'
              : '#0f172a'
            : isDone
              ? isDark
                ? '#fde68a'
                : '#92400e'
              : isDark
                ? '#e2e8f0'
                : '#334155';
          ctx.fillText(lm.name, sx, py + pillH / 2 + 0.5);
        }
        ctx.restore();
      }

      // 5. Cute Traveling Character Mascot gliding smoothly between places
      const [pinSX, pinSY] = worldToScreen(anim.pinX, anim.pinY);
      drawTravelerCharacter(ctx, pinSX, pinSY, anim.pulse, anim.facingRight);

      // 6. Soft top vignette for HUD legibility
      const topGrad = ctx.createLinearGradient(0, 0, 0, 88);
      topGrad.addColorStop(0, isDark ? 'rgba(12, 16, 24, 0.78)' : 'rgba(241, 245, 249, 0.78)');
      topGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, width, 88);

      // 7. Subtle cartography attribution
      ctx.save();
      ctx.font = '500 10px "Pretendard Variable", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = isDark ? 'rgba(203, 213, 225, 0.52)' : 'rgba(51, 65, 85, 0.58)';
      ctx.fillText('© Esri · © OpenStreetMap contributors', width - 14, height - 8);
      ctx.restore();

      ctx.restore();
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [landmarks, currentIndex, completedCount, theme, cameraMode, zoomPercent, motionMode, stepProgress, accentColor]);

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
    const worldPx = TILE_SIZE * Math.pow(2, animRef.current.zoom);
    animRef.current.panWorldX -= dx / worldPx;
    animRef.current.panWorldY -= dy / worldPx;
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleDoubleClick = () => {
    animRef.current.panWorldX = 0;
    animRef.current.panWorldY = 0;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (!onZoomChange) return;
    const delta = e.deltaY < 0 ? 12 : -12;
    onZoomChange(Math.max(40, Math.min(200, zoomPercent + delta)));
  };

  return (
    <canvas
      ref={canvasRef}
      className="subway-map-canvas"
      aria-label="핫 플레이스 투어 인터랙티브 지도"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDoubleClick={handleDoubleClick}
      onWheel={handleWheel}
    />
  );
};

// If a target tile is still loading, crop and paint the nearest cached ancestor tile
function drawParentTileFallback(
  ctx: CanvasRenderingContext2D,
  cache: Map<string, TileEntry>,
  style: 'dark' | 'light',
  z: number,
  tx: number,
  ty: number,
  sx: number,
  sy: number,
  drawSize: number,
  isDark: boolean
) {
  for (let dz = 1; dz <= 5; dz++) {
    const pz = z - dz;
    if (pz < MIN_TILE_Z) break;
    const scale = 1 << dz;
    const ptx = Math.floor(tx / scale);
    const pty = Math.floor(ty / scale);
    const parent = cache.get(`${style}/${pz}/${ptx}/${pty}`);
    if (parent && (parent.loaded || parent.img.complete) && parent.img.naturalWidth > 0 && !parent.failed) {
      const subX = tx % scale;
      const subY = ty % scale;
      const srcW = parent.img.naturalWidth / scale;
      const srcH = parent.img.naturalHeight / scale;
      if (parent.usedFallback && isDark) {
        ctx.save();
        ctx.filter = 'invert(0.92) hue-rotate(180deg) brightness(0.78) contrast(0.92) saturate(0.45)';
        ctx.drawImage(
          parent.img,
          subX * srcW,
          subY * srcH,
          srcW,
          srcH,
          sx,
          sy,
          drawSize + 0.6,
          drawSize + 0.6
        );
        ctx.restore();
      } else {
        ctx.drawImage(
          parent.img,
          subX * srcW,
          subY * srcH,
          srcW,
          srcH,
          sx,
          sy,
          drawSize + 0.6,
          drawSize + 0.6
        );
      }
      return;
    }
  }
}
