import { CANVAS_HEIGHT, CANVAS_WIDTH, FLOOR_Y } from './physics';

export type CityPropType =
  | 'spire'
  | 'sakura'
  | 'ferris'
  | 'lantern'
  | 'monorail'
  | 'alpine'
  | 'arcade'
  | 'rain'
  | 'space'
  | 'aurora';

export interface CityTheme {
  id: string;
  name: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  farCityColor: string;
  nearCityColor: string;
  windowColor: string;
  accentColor: string;
  roadColor: string;
  veilAlpha: number;
  propType: CityPropType;
  isNight: boolean;
}

export const CITY_THEMES: CityTheme[] = [
  {
    id: 'morning_sky',
    name: 'Kota Pagi Cerah',
    skyTop: '#E0F2FE',
    skyMid: '#F8FAFC',
    skyBottom: '#FEF9C3',
    farCityColor: '#BAE6FD',
    nearCityColor: '#7DD3FC',
    windowColor: '#FEF08A',
    accentColor: '#F59E0B',
    roadColor: '#94A3B8',
    veilAlpha: 0.44,
    propType: 'spire',
    isNight: false,
  },
  {
    id: 'sakura_town',
    name: 'Taman Sakura',
    skyTop: '#FCE7F3',
    skyMid: '#FFF1F2',
    skyBottom: '#FEF3C7',
    farCityColor: '#FBCFE8',
    nearCityColor: '#F9A8D4',
    windowColor: '#FFFBEB',
    accentColor: '#EC4899',
    roadColor: '#CBD5E1',
    veilAlpha: 0.45,
    propType: 'sakura',
    isNight: false,
  },
  {
    id: 'harbor_bay',
    name: 'Pesisir Pelabuhan',
    skyTop: '#CCFBF1',
    skyMid: '#F0FDFA',
    skyBottom: '#FEF9C3',
    farCityColor: '#99F6E4',
    nearCityColor: '#5EEAD4',
    windowColor: '#FFFFFF',
    accentColor: '#0EA5E9',
    roadColor: '#64748B',
    veilAlpha: 0.44,
    propType: 'ferris',
    isNight: false,
  },
  {
    id: 'sunset_avenue',
    name: 'Jalan Senja Emas',
    skyTop: '#FFEDD5',
    skyMid: '#FEF3C7',
    skyBottom: '#FDE68A',
    farCityColor: '#FED7AA',
    nearCityColor: '#FDBA74',
    windowColor: '#FFFBEB',
    accentColor: '#EA580C',
    roadColor: '#78716C',
    veilAlpha: 0.46,
    propType: 'lantern',
    isNight: false,
  },
  {
    id: 'cyber_twilight',
    name: 'Kota Neon Senja',
    skyTop: '#E0E7FF',
    skyMid: '#EEF2FF',
    skyBottom: '#FCE7F3',
    farCityColor: '#C7D2FE',
    nearCityColor: '#A5B4FC',
    windowColor: '#67E8F9',
    accentColor: '#8B5CF6',
    roadColor: '#6366F1',
    veilAlpha: 0.48,
    propType: 'monorail',
    isNight: true,
  },
  {
    id: 'alpine_snow',
    name: 'Kota Salju Sejuk',
    skyTop: '#DBEAFE',
    skyMid: '#F1F5F9',
    skyBottom: '#FFFFFF',
    farCityColor: '#CBD5E1',
    nearCityColor: '#93C5FD',
    windowColor: '#FEF08A',
    accentColor: '#38BDF8',
    roadColor: '#94A3B8',
    veilAlpha: 0.42,
    propType: 'alpine',
    isNight: false,
  },
  {
    id: 'arcade_district',
    name: 'Distrik Arcade',
    skyTop: '#EDE9FE',
    skyMid: '#F5F3FF',
    skyBottom: '#E0F2FE',
    farCityColor: '#DDD6FE',
    nearCityColor: '#C4B5FD',
    windowColor: '#FDE047',
    accentColor: '#A855F7',
    roadColor: '#7C3AED',
    veilAlpha: 0.46,
    propType: 'arcade',
    isNight: true,
  },
  {
    id: 'lantern_mist',
    name: 'Kota Lampion',
    skyTop: '#E2E8F0',
    skyMid: '#F1F5F9',
    skyBottom: '#FEF3C7',
    farCityColor: '#CBD5E1',
    nearCityColor: '#94A3B8',
    windowColor: '#FBBF24',
    accentColor: '#F97316',
    roadColor: '#64748B',
    veilAlpha: 0.46,
    propType: 'rain',
    isNight: false,
  },
  {
    id: 'star_metropolis',
    name: 'Metropolis Bintang',
    skyTop: '#E0F2FE',
    skyMid: '#EDE9FE',
    skyBottom: '#FCE7F3',
    farCityColor: '#BAE6FD',
    nearCityColor: '#818CF8',
    windowColor: '#FEF08A',
    accentColor: '#06B6D4',
    roadColor: '#4F46E5',
    veilAlpha: 0.5,
    propType: 'space',
    isNight: true,
  },
  {
    id: 'golden_aurora',
    name: 'Kota Emas Aurora',
    skyTop: '#FEF3C7',
    skyMid: '#ECFDF5',
    skyBottom: '#FFFBEB',
    farCityColor: '#A7F3D0',
    nearCityColor: '#FCD34D',
    windowColor: '#FFFFFF',
    accentColor: '#10B981',
    roadColor: '#D97706',
    veilAlpha: 0.44,
    propType: 'aurora',
    isNight: false,
  },
];

export function getCityThemeForLevel(level: number): CityTheme {
  const safeLv = Math.max(1, Math.floor(level || 1));
  return CITY_THEMES[(safeLv - 1) % CITY_THEMES.length];
}

const FAR_BUILDINGS = [
  { w: 54, h: 175 },
  { w: 68, h: 225 },
  { w: 46, h: 155 },
  { w: 72, h: 255 },
  { w: 58, h: 195 },
  { w: 64, h: 210 },
  { w: 58, h: 165 },
];

const NEAR_BUILDINGS = [
  { w: 58, h: 120 },
  { w: 72, h: 158 },
  { w: 52, h: 108 },
  { w: 80, h: 174 },
  { w: 62, h: 135 },
  { w: 68, h: 146 },
  { w: 56, h: 118 },
];

export function renderCityBackdrop(
  ctx: CanvasRenderingContext2D,
  options: {
    gameLevel: number;
    timeSec: number;
    scrollX: number;
    speedMultiplier: number;
    dangerRatio: number;
  }
): void {
  const { gameLevel, timeSec, scrollX, speedMultiplier, dangerRatio } = options;
  const theme = getCityThemeForLevel(gameLevel);
  const seedShift = ((gameLevel - 1) * 19) % 40;

  // 1. Soft atmospheric sky gradient (tinted gently toward rose if overflow danger rises)
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, theme.skyTop);
  sky.addColorStop(0.62, theme.skyMid);
  sky.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(-12, -12, CANVAS_WIDTH + 24, CANVAS_HEIGHT + 24);

  // Subtle aurora or sun/moon orb in upper sky
  ctx.save();
  const orbX = 325 - ((scrollX * 0.04) % 120);
  const orbY = 128;
  const orbGrad = ctx.createRadialGradient(orbX, orbY, 6, orbX, orbY, 72);
  orbGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
  orbGrad.addColorStop(0.4, `${theme.accentColor}33`);
  orbGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = orbGrad;
  ctx.beginPath();
  ctx.arc(orbX, orbY, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (theme.propType === 'aurora') {
    ctx.save();
    ctx.globalAlpha = 0.25;
    const aur = ctx.createLinearGradient(0, 50, CANVAS_WIDTH, 190);
    aur.addColorStop(0, '#34D399');
    aur.addColorStop(0.5, '#FACC15');
    aur.addColorStop(1, '#38BDF8');
    ctx.fillStyle = aur;
    ctx.beginPath();
    ctx.moveTo(0, 120 + Math.sin(timeSec * 0.9) * 14);
    ctx.bezierCurveTo(
      140,
      70 + Math.cos(timeSec * 0.7) * 18,
      280,
      155 + Math.sin(timeSec * 1.1) * 16,
      CANVAS_WIDTH,
      95
    );
    ctx.lineTo(CANVAS_WIDTH, 165);
    ctx.lineTo(0, 180);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Drifting soft clouds or stars in upper sky
  ctx.save();
  if (theme.isNight) {
    for (let i = 0; i < 16; i++) {
      const sx = ((i * 53 + seedShift * 3) % (CANVAS_WIDTH - 24)) + 12;
      const sy = 56 + ((i * 37) % 150);
      const alpha = 0.3 + 0.4 * Math.abs(Math.sin(timeSec * 1.7 + i));
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    for (let c = 0; c < 4; c++) {
      const cx =
        CANVAS_WIDTH + 60 - (((scrollX * 0.14 + c * 135 + seedShift) % (CANVAS_WIDTH + 120)));
      const cy = 78 + (c % 3) * 44;
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.arc(cx + 15, cy - 5, 19, 0, Math.PI * 2);
      ctx.arc(cx + 32, cy, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 2. Far Parallax City Layer (0.35x speed)
  const tileWidth = 420;
  const farOffset = (scrollX * 0.35) % tileWidth;
  ctx.save();
  for (let pass = 0; pass < 2; pass++) {
    let curX = -farOffset + pass * tileWidth;
    for (let i = 0; i < FAR_BUILDINGS.length; i++) {
      const b = FAR_BUILDINGS[i];
      const h = b.h + ((i + gameLevel) % 3) * 12;
      const by = FLOOR_Y - h;

      ctx.fillStyle = theme.farCityColor;
      if (theme.propType === 'alpine' && i % 2 === 0) {
        // Distant Alpine Mountain peak
        ctx.beginPath();
        ctx.moveTo(curX - 10, FLOOR_Y);
        ctx.lineTo(curX + b.w * 0.5, by - 14);
        ctx.lineTo(curX + b.w + 10, FLOOR_Y);
        ctx.closePath();
        ctx.fill();
        // Snow cap
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath();
        ctx.moveTo(curX + b.w * 0.5, by - 14);
        ctx.lineTo(curX + b.w * 0.25, by + 32);
        ctx.lineTo(curX + b.w * 0.75, by + 32);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(curX, by, b.w - 3, h);
      }

      // Landmark props on tower #3
      if (i === 3) {
        if (theme.propType === 'spire' || theme.propType === 'space') {
          ctx.fillStyle = theme.accentColor;
          ctx.fillRect(curX + b.w * 0.45, by - 36, 4, 36);
          ctx.beginPath();
          ctx.arc(curX + b.w * 0.45 + 2, by - 38, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (theme.propType === 'ferris') {
          // Rotating Ferris Wheel in harbor distance
          const fx = curX + b.w * 0.5;
          const fy = by + 26;
          ctx.strokeStyle = theme.accentColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(fx, fy, 30, 0, Math.PI * 2);
          ctx.stroke();
          for (let sp = 0; sp < 6; sp++) {
            const ang = timeSec * 0.55 + (sp * Math.PI) / 3;
            ctx.beginPath();
            ctx.moveTo(fx, fy);
            ctx.lineTo(fx + Math.cos(ang) * 30, fy + Math.sin(ang) * 30);
            ctx.stroke();
          }
        }
      }
      curX += b.w;
    }
  }
  ctx.restore();

  // 3. Elevated Monorail / Tram Gliding Across Mid-City (moves like traveling in a city!)
  const trackY = FLOOR_Y - 122;
  ctx.save();
  ctx.fillStyle = `${theme.roadColor}55`;
  ctx.fillRect(0, trackY, CANVAS_WIDTH, 4);
  const trainX = ((scrollX * 1.45 + timeSec * 22) % (CANVAS_WIDTH + 140)) - 90;
  ctx.fillStyle = theme.accentColor;
  ctx.beginPath();
  ctx.roundRect(trainX, trackY - 13, 64, 12, 5);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  for (let w = 0; w < 4; w++) {
    ctx.fillRect(trainX + 8 + w * 13, trackY - 10, 8, 5);
  }
  ctx.restore();

  // 4. Near Parallax City Layer (0.75x speed) with lit windows & shop awnings
  const nearOffset = (scrollX * 0.75) % 448;
  ctx.save();
  for (let pass = 0; pass < 2; pass++) {
    let curX = -nearOffset + pass * 448;
    for (let i = 0; i < NEAR_BUILDINGS.length; i++) {
      const b = NEAR_BUILDINGS[i];
      const h = b.h + ((i * 3 + gameLevel) % 3) * 10;
      const by = FLOOR_Y - h;

      ctx.fillStyle = theme.nearCityColor;
      ctx.beginPath();
      ctx.roundRect(curX + 2, by, b.w - 4, h, [6, 6, 0, 0]);
      ctx.fill();

      // Cute glowing windows
      const cols = Math.max(2, Math.floor((b.w - 16) / 14));
      const rows = Math.max(2, Math.floor((h - 32) / 18));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lit = (r + c + i + gameLevel) % 3 !== 0;
          if (!lit) continue;
          ctx.fillStyle = theme.windowColor;
          ctx.fillRect(curX + 10 + c * 14, by + 12 + r * 18, 7, 9);
        }
      }

      // Street-level cozy shop awning / sakura tree / lantern between buildings
      if (i % 2 === 1) {
        ctx.fillStyle = theme.accentColor;
        ctx.beginPath();
        ctx.roundRect(curX + 6, FLOOR_Y - 34, b.w - 12, 8, 3);
        ctx.fill();
      }
      curX += b.w;
    }
  }
  ctx.restore();

  // 5. Biome Atmospheric Particles (sakura petals, snow, rain mist, or glowing city lights)
  ctx.save();
  if (theme.propType === 'sakura' || theme.propType === 'alpine' || theme.propType === 'aurora') {
    const isSnow = theme.propType === 'alpine';
    for (let p = 0; p < 12; p++) {
      const px =
        ((p * 67 + timeSec * (isSnow ? 14 : 24) - scrollX * 0.25) % (CANVAS_WIDTH + 20) +
          CANVAS_WIDTH +
          20) %
          (CANVAS_WIDTH + 20) -
        10;
      const py = ((p * 49 + timeSec * (isSnow ? 28 : 22)) % (FLOOR_Y - 80)) + 40;
      ctx.fillStyle = isSnow ? 'rgba(255,255,255,0.85)' : 'rgba(244,114,182,0.55)';
      ctx.beginPath();
      ctx.ellipse(px, py, isSnow ? 3 : 4, isSnow ? 3 : 2.2, timeSec + p, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme.propType === 'rain') {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
    ctx.lineWidth = 1.5;
    for (let r = 0; r < 14; r++) {
      const rx = ((r * 41 + timeSec * 55) % CANVAS_WIDTH);
      const ry = ((r * 63 + timeSec * 190) % FLOOR_Y);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 14);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 6. Foreground Scrolling City Boulevard Strip along jar floor (1.0x speed)
  const streetOffset = (scrollX * 1.0) % 56;
  ctx.save();
  ctx.fillStyle = `${theme.roadColor}38`;
  ctx.fillRect(0, FLOOR_Y - 18, CANVAS_WIDTH, 18);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  for (let x = -streetOffset; x < CANVAS_WIDTH + 56; x += 56) {
    ctx.fillRect(x, FLOOR_Y - 10, 26, 3);
  }
  ctx.restore();

  // 7. Combo Speed Boost Streaks (subtle edge motion lines only during combos)
  if (speedMultiplier > 1.35) {
    ctx.save();
    ctx.strokeStyle = `${theme.accentColor}44`;
    ctx.lineWidth = 2;
    for (let s = 0; s < 5; s++) {
      const sx = ((s * 95 - (scrollX * 2.2)) % CANVAS_WIDTH + CANVAS_WIDTH) % CANVAS_WIDTH;
      const sy = 150 + s * 64;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 34, sy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 8. Soft Milky-Glass Contrast Veil so every gadget inside the jar remains crystal clear!
  ctx.save();
  ctx.fillStyle = `rgba(255, 255, 255, ${theme.veilAlpha})`;
  ctx.fillRect(-12, -12, CANVAS_WIDTH + 24, CANVAS_HEIGHT + 24);

  if (dangerRatio > 0.15) {
    ctx.fillStyle = `rgba(254, 226, 226, ${Math.min(0.28, dangerRatio * 0.28)})`;
    ctx.fillRect(-12, -12, CANVAS_WIDTH + 24, CANVAS_HEIGHT + 24);
  }
  ctx.restore();
}
