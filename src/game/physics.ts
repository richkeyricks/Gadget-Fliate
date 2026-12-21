import { getFruitTier } from './fruits';
import {
  ConfettiParticle,
  FlashBurst,
  FloatingScore,
  FlyingCoinParticle,
  GiftOrb,
  MergeRing,
  PhysicsBody,
} from './types';

export const CANVAS_WIDTH = 420;
export const CANVAS_HEIGHT = 560;
export const WALL_THICKNESS = 14;
export const FLOOR_Y = CANVAS_HEIGHT - 14;
export const JAR_LEFT = WALL_THICKNESS;
export const JAR_RIGHT = CANVAS_WIDTH - WALL_THICKNESS;
export const DANGER_Y = 92;
export const DROP_Y = 48;
export const BOMB_RADIUS = 135;

const GRAVITY = 1240;
const SUB_STEPS = 8;
const RESTITUTION = 0.24;
const WALL_FRICTION = 0.985;
const OVERFLOW_LIMIT_SECONDS = 3.6;

const CONFETTI_COLORS = [
  '#F43F5E',
  '#FB923C',
  '#FACC15',
  '#4ADE80',
  '#38BDF8',
  '#A78BFA',
  '#F472B6',
];

export interface PhysicsCallbacks {
  onMerge: (
    newTier: number,
    combo: number,
    points: number,
    x: number,
    y: number,
    isDoubleWatermelon: boolean
  ) => void;
  onBounce: (impactSpeed: number) => void;
  onGameOver: () => void;
}

export class PhysicsWorld {
  bodies: PhysicsBody[] = [];
  confetti: ConfettiParticle[] = [];
  flashes: FlashBurst[] = [];
  rings: MergeRing[] = [];
  floatingScores: FloatingScore[] = [];
  giftOrbs: GiftOrb[] = [];
  flyingCoins: FlyingCoinParticle[] = [];

  private nextBodyId = 1;
  private comboCount = 0;
  private comboTimer = 0;
  private overflowTimer = 0;
  private isOver = false;

  private shakeTimer = 0;
  private shakeDuration = 0.25;
  private shakeMagnitude = 0;
  private trailAccumulator = 0;
  private aimSparkleAccumulator = 0;
  private gravityScale = 0.92;
  private restitution = 0.2;
  private overflowLimitSec = 4.4;
  private feverTimer = 0;
  private feverCharge = 0;

  setDifficulty(params: {
    gravityScale: number;
    restitution: number;
    overflowLimitSec: number;
  }): void {
    this.gravityScale = params.gravityScale;
    this.restitution = params.restitution;
    this.overflowLimitSec = params.overflowLimitSec;
  }

  get dangerProgress(): number {
    return Math.min(1, this.overflowTimer / this.overflowLimitSec);
  }

  get currentCombo(): number {
    return this.comboTimer > 0 ? this.comboCount : 0;
  }

  get comboTimerRatio(): number {
    return this.comboTimer > 0 && this.comboCount > 0
      ? Math.max(0, Math.min(1, this.comboTimer / 1.65))
      : 0;
  }

  get isFeverActive(): boolean {
    return this.feverTimer > 0;
  }

  get feverRemainingSec(): number {
    return Math.max(0, this.feverTimer);
  }

  get feverChargeRatio(): number {
    if (this.feverTimer > 0) {
      return Math.max(0, Math.min(1, this.feverTimer / 9.0));
    }
    return Math.max(0, Math.min(1, this.feverCharge / 100));
  }

  getShakeOffset(): { x: number; y: number } {
    if (this.shakeTimer <= 0 || this.shakeMagnitude <= 0) {
      return { x: 0, y: 0 };
    }
    const progress = this.shakeTimer / this.shakeDuration;
    const strength = this.shakeMagnitude * progress;
    return {
      x: (Math.random() - 0.5) * 2 * strength,
      y: (Math.random() - 0.5) * 2 * strength,
    };
  }

  private triggerShake(magnitude: number, duration = 0.22): void {
    this.shakeMagnitude = Math.max(this.shakeMagnitude, magnitude);
    this.shakeDuration = duration;
    this.shakeTimer = duration;
  }

  reset(): void {
    this.bodies = [];
    this.confetti = [];
    this.flashes = [];
    this.rings = [];
    this.floatingScores = [];
    this.giftOrbs = [];
    this.flyingCoins = [];
    this.nextBodyId = 1;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.overflowTimer = 0;
    this.isOver = false;
    this.shakeTimer = 0;
    this.shakeMagnitude = 0;
    this.trailAccumulator = 0;
    this.aimSparkleAccumulator = 0;
    this.feverTimer = 0;
    this.feverCharge = 0;
  }

  clampDropX(x: number, tier: number): number {
    const r = getFruitTier(tier).radius;
    const minX = JAR_LEFT + r + 4;
    const maxX = JAR_RIGHT - r - 4;
    return Math.max(minX, Math.min(maxX, x));
  }

  getDropLandingY(x: number, tier: number): number {
    const r = getFruitTier(tier).radius;
    const cx = this.clampDropX(x, tier);
    let lowestY = FLOOR_Y - r;

    for (const b of this.bodies) {
      const sumR = r + b.radius;
      const dx = cx - b.x;
      if (Math.abs(dx) < sumR) {
        const dy = Math.sqrt(sumR * sumR - dx * dx);
        const contactY = b.y - dy;
        if (contactY > DROP_Y && contactY < lowestY) {
          lowestY = contactY;
        }
      }
    }
    return lowestY;
  }

  reviveTopClear(): { clearedCount: number; points: number } {
    this.isOver = false;
    this.overflowTimer = 0;
    this.feverTimer = Math.max(this.feverTimer, 6.5);

    const sorted = [...this.bodies].sort((a, b) => a.y - b.y);
    const maxToClear = Math.max(2, Math.min(sorted.length - 2, Math.ceil(sorted.length * 0.42)));
    const idsToClear = new Set<number>();

    for (const b of sorted) {
      if (idsToClear.size >= maxToClear) break;
      if (b.y - b.radius < DANGER_Y + 145 || idsToClear.size < 2) {
        idsToClear.add(b.id);
      }
    }

    const survivors: PhysicsBody[] = [];
    for (const b of this.bodies) {
      if (idsToClear.has(b.id)) {
        const spec = getFruitTier(b.tier);
        this.spawnWowExplosion(b.x, b.y, b.tier, 2, spec.colorPrimary, false);
      } else {
        b.happyTimer = 1.4;
        survivors.push(b);
      }
    }

    this.bodies = survivors;
    this.triggerShake(11, 0.35);
    this.rings.push({
      x: CANVAS_WIDTH * 0.5,
      y: DANGER_Y + 40,
      radius: 20,
      maxRadius: 240,
      color: '#FACC15',
      life: 0,
      maxLife: 0.48,
    });

    const clearedCount = idsToClear.size;
    const points = Math.max(80, clearedCount * 35);
    this.spawnFlyingCoins(CANVAS_WIDTH * 0.5, DANGER_Y + 55, 6);
    this.floatingScores.push({
      x: CANVAS_WIDTH * 0.5,
      y: DANGER_Y + 45,
      text: `+${points}`,
      subText: 'TOPLES SELAMAT! OVERCLOCK!',
      color: '#10B981',
      life: 0,
      maxLife: 1.25,
    });

    return { clearedCount, points };
  }

  emitAimSparkle(dt: number, x: number, tier: number): void {
    this.aimSparkleAccumulator += dt;
    if (this.aimSparkleAccumulator < 0.09) return;
    this.aimSparkleAccumulator = 0;

    const spec = getFruitTier(tier);
    const clampedX = this.clampDropX(x, tier);
    const angle = Math.random() * Math.PI * 2;
    const dist = spec.radius * (0.85 + Math.random() * 0.55);

    this.confetti.push({
      x: clampedX + Math.cos(angle) * dist,
      y: DROP_Y + Math.sin(angle) * dist,
      vx: Math.cos(angle) * 18,
      vy: -22 - Math.random() * 24,
      size: 5 + Math.random() * 4,
      color: Math.random() > 0.45 ? '#FACC15' : spec.colorHighlight,
      rotation: Math.random() * Math.PI,
      vRotation: (Math.random() - 0.5) * 6,
      life: 0,
      maxLife: 0.42 + Math.random() * 0.2,
      shape: Math.random() > 0.35 ? 'star' : 'circle',
      gravityScale: -0.05,
    });
  }

  spawnDrop(tier: number, x: number): PhysicsBody {
    const spec = getFruitTier(tier);
    const clampedX = this.clampDropX(x, tier);
    const body: PhysicsBody = {
      id: this.nextBodyId++,
      tier,
      x: clampedX,
      y: DROP_Y,
      vx: (Math.random() - 0.5) * 12,
      vy: 60,
      angle: 0,
      vAngle: 0,
      radius: spec.radius,
      squishX: 0.88,
      squishY: 1.12,
      age: 0,
      blinkTimer: 1.5 + Math.random() * 2.5,
      happyTimer: 0,
      mergedFlag: false,
    };
    this.bodies.push(body);

    // Cute launch puff when releasing the fruit!
    for (let i = 0; i < 8; i++) {
      const a = Math.PI + (Math.random() - 0.5) * Math.PI;
      const spd = 45 + Math.random() * 65;
      this.confetti.push({
        x: clampedX + (Math.random() - 0.5) * spec.radius * 0.7,
        y: DROP_Y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd * 0.6,
        size: 5 + Math.random() * 4,
        color: i % 2 === 0 ? spec.colorHighlight : '#FACC15',
        rotation: Math.random() * Math.PI * 2,
        vRotation: (Math.random() - 0.5) * 10,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.15,
        shape: 'star',
        gravityScale: 0.2,
      });
    }

    return body;
  }

  detonateBombAt(targetX: number, targetY: number): { clearedCount: number; points: number } {
    const cx = Math.max(JAR_LEFT + 20, Math.min(JAR_RIGHT - 20, targetX));
    const cy = Math.max(DANGER_Y, Math.min(FLOOR_Y - 12, targetY));

    const survivors: PhysicsBody[] = [];
    let clearedCount = 0;

    for (const b of this.bodies) {
      const dx = b.x - cx;
      const dy = b.y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= BOMB_RADIUS + b.radius * 0.45) {
        clearedCount += 1;
        const spec = getFruitTier(b.tier);
        // Individual pop burst for each blasted gadget
        this.spawnWowExplosion(b.x, b.y, b.tier, 2, spec.colorPrimary, false);
      } else {
        // Push nearby survivors outward cleanly
        if (dist > 0.01 && dist < BOMB_RADIUS * 1.9) {
          const push = (1 - dist / (BOMB_RADIUS * 1.9)) * 420;
          b.vx += (dx / dist) * push;
          b.vy += (dy / dist) * push - 120;
        }
        survivors.push(b);
      }
    }

    this.bodies = survivors;
    this.overflowTimer = 0;

    // Massive central rainbow bomb shockwave
    this.flashes.push({
      x: cx,
      y: cy,
      radius: BOMB_RADIUS * 1.25,
      color: '#FACC15',
      life: 0,
      maxLife: 0.34,
    });
    this.rings.push({
      x: cx,
      y: cy,
      radius: 16,
      maxRadius: BOMB_RADIUS * 1.15,
      color: '#F97316',
      life: 0,
      maxLife: 0.36,
    });
    this.rings.push({
      x: cx,
      y: cy,
      radius: 24,
      maxRadius: BOMB_RADIUS * 1.4,
      color: '#38BDF8',
      life: 0,
      maxLife: 0.46,
    });
    this.triggerShake(10, 0.32);

    const points = clearedCount > 0 ? clearedCount * 25 : 15;
    this.floatingScores.push({
      x: cx,
      y: cy - 18,
      text: `+${points}`,
      subText: clearedCount > 0 ? `BOM! ${clearedCount} Terhempas!` : 'DUAR!',
      color: '#F97316',
      life: 0,
      maxLife: 1.05,
    });

    // Always drop a clickable Mystery Gift Box from a Bomb explosion!
    this.spawnGiftOrb(cx, cy, undefined);

    return { clearedCount, points };
  }

  spawnGiftOrb(x: number, y: number, tierLevel?: number): void {
    if (this.giftOrbs.length >= 2) return;
    const clampedX = Math.max(JAR_LEFT + 34, Math.min(JAR_RIGHT - 34, x));
    const clampedY = Math.max(DANGER_Y + 34, Math.min(FLOOR_Y - 34, y));
    this.giftOrbs.push({
      id: this.nextBodyId++,
      x: clampedX,
      y: clampedY,
      vx: (Math.random() - 0.5) * 32,
      vy: -26,
      radius: 26,
      life: 0,
      maxLife: 8.5,
      tierLevel: tierLevel ?? 5,
    });
  }

  spawnFlyingCoins(x: number, y: number, count = 3): void {
    const capped = Math.min(8, Math.max(1, count));
    for (let i = 0; i < capped; i++) {
      const startX = x + (Math.random() - 0.5) * 26;
      const startY = y + (Math.random() - 0.5) * 18;
      this.flyingCoins.push({
        startX,
        startY,
        ctrlX: startX + (Math.random() - 0.5) * 130,
        ctrlY: Math.min(startY - 75, 110 + Math.random() * 80),
        targetX: CANVAS_WIDTH - 42,
        targetY: 16,
        life: -i * 0.045,
        maxLife: 0.62 + Math.random() * 0.14,
        spinOffset: Math.random() * Math.PI * 2,
      });
    }
  }

  collectGiftOrbAt(x: number, y: number): GiftOrb | null {
    for (let i = this.giftOrbs.length - 1; i >= 0; i--) {
      const orb = this.giftOrbs[i];
      const dx = x - orb.x;
      const dy = y - orb.y;
      if (dx * dx + dy * dy <= (orb.radius + 14) * (orb.radius + 14)) {
        this.giftOrbs.splice(i, 1);
        this.spawnWowExplosion(orb.x, orb.y, 7, 2, '#FACC15', false);
        this.spawnFlyingCoins(orb.x, orb.y, 5);
        return orb;
      }
    }
    return null;
  }

  popFirstGiftOrb(): GiftOrb | null {
    if (this.giftOrbs.length === 0) return null;
    const orb = this.giftOrbs.shift()!;
    this.spawnWowExplosion(orb.x, orb.y, 7, 2, '#FACC15', false);
    this.spawnFlyingCoins(orb.x, orb.y, 5);
    return orb;
  }

  shakeJar(): { bounced: number } {
    this.triggerShake(11, 0.35);
    this.overflowTimer = Math.max(0, this.overflowTimer - 1.5);
    for (const b of this.bodies) {
      b.vy -= 185 + Math.random() * 145;
      b.vx += (Math.random() - 0.5) * 240;
      b.squishX = 0.88;
      b.squishY = 1.14;
      b.happyTimer = 0.8;
    }
    this.floatingScores.push({
      x: CANVAS_WIDTH * 0.5,
      y: DANGER_Y + 42,
      text: 'GUNCANG!',
      subText: 'Toples diaduk!',
      color: '#0EA5E9',
      life: 0,
      maxLife: 0.95,
    });
    return { bounced: this.bodies.length };
  }

  triggerQuickMerge(): { merged: boolean; newTier?: number; points?: number } {
    let bestPair: [PhysicsBody, PhysicsBody] | null = null;
    let bestDistSq = Infinity;

    for (let i = 0; i < this.bodies.length; i++) {
      const a = this.bodies[i];
      if (a.tier >= 11 || a.mergedFlag) continue;
      for (let j = i + 1; j < this.bodies.length; j++) {
        const b = this.bodies[j];
        if (a.tier !== b.tier || b.mergedFlag) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestPair = [a, b];
        }
      }
    }

    if (!bestPair) {
      return { merged: false };
    }

    const [a, b] = bestPair;
    this.bodies = this.bodies.filter((item) => item.id !== a.id && item.id !== b.id);

    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    const nextTier = a.tier + 1;
    const spec = getFruitTier(nextTier);
    const clampedX = Math.max(
      JAR_LEFT + spec.radius + 2,
      Math.min(JAR_RIGHT - spec.radius - 2, mx)
    );
    const clampedY = Math.min(FLOOR_Y - spec.radius, my);

    this.bodies.push({
      id: this.nextBodyId++,
      tier: nextTier,
      x: clampedX,
      y: clampedY,
      vx: 0,
      vy: -90,
      angle: 0,
      vAngle: 0,
      radius: spec.radius,
      squishX: 1.28,
      squishY: 0.74,
      age: 0.7,
      blinkTimer: 2,
      happyTimer: 1.4,
      mergedFlag: false,
    });

    this.comboCount += 1;
    this.comboTimer = 1.65;
    if (this.feverTimer <= 0) {
      this.feverCharge = Math.min(100, this.feverCharge + 14 + this.comboCount * 7 + nextTier * 1.6);
      if (this.comboCount >= 3 || this.feverCharge >= 100) {
        this.feverTimer = 9.0;
        this.feverCharge = 100;
      }
    }
    const points = spec.scoreValue * Math.min(4, this.comboCount) * (this.feverTimer > 0 ? 2 : 1);
    this.spawnWowExplosion(clampedX, clampedY, nextTier, this.comboCount, spec.colorPrimary, false);
    this.spawnFlyingCoins(clampedX, clampedY, Math.min(5, Math.max(2, Math.floor(nextTier / 2))));
    this.floatingScores.push({
      x: clampedX,
      y: clampedY - spec.radius * 0.7,
      text: `+${points}`,
      subText: 'GABUNG KILAT!',
      color: spec.colorPrimary,
      life: 0,
      maxLife: 1.0,
    });

    return { merged: true, newTier: nextTier, points };
  }

  private emitLandingPuff(x: number, y: number, color: string): void {
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      this.confetti.push({
        x: x + side * (6 + Math.random() * 10),
        y,
        vx: side * (40 + Math.random() * 65),
        vy: -45 - Math.random() * 55,
        size: 4 + Math.random() * 4,
        color: i % 3 === 0 ? '#FDE047' : color,
        rotation: Math.random() * Math.PI * 2,
        vRotation: (Math.random() - 0.5) * 10,
        life: 0,
        maxLife: 0.32 + Math.random() * 0.16,
        shape: i % 2 === 0 ? 'star' : 'circle',
        gravityScale: 0.35,
      });
    }
  }

  private spawnWowExplosion(
    x: number,
    y: number,
    tier: number,
    combo: number,
    primaryColor: string,
    isDoubleWatermelon: boolean
  ): void {
    const scale = isDoubleWatermelon ? 1.65 : 0.9 + tier * 0.08 + Math.min(0.45, combo * 0.1);
    const count = isDoubleWatermelon ? 60 : Math.min(48, 18 + tier * 3 + combo * 4);

    // 1. Bright flash halo
    this.flashes.push({
      x,
      y,
      radius: (isDoubleWatermelon ? 130 : 38 + tier * 8),
      color: isDoubleWatermelon ? '#FACC15' : primaryColor,
      life: 0,
      maxLife: 0.28,
    });

    // 2. Double shockwave rings
    this.rings.push({
      x,
      y,
      radius: 12,
      maxRadius: (isDoubleWatermelon ? 175 : 44 + tier * 11),
      color: '#FFFFFF',
      life: 0,
      maxLife: 0.26,
    });
    this.rings.push({
      x,
      y,
      radius: 18,
      maxRadius: (isDoubleWatermelon ? 210 : 58 + tier * 13),
      color: primaryColor,
      life: 0,
      maxLife: 0.38,
    });

    // 3. Multi-shape stars, circles & confetti ribbons
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = (130 + Math.random() * 270) * scale;
      const roll = Math.random();
      const shape: ConfettiParticle['shape'] =
        roll < 0.45 ? 'star' : roll < 0.78 ? 'rect' : 'circle';

      this.confetti.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 95 * scale,
        size: (shape === 'star' ? 7 : 5) + Math.random() * 6,
        color:
          i % 5 === 0
            ? primaryColor
            : CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        vRotation: (Math.random() - 0.5) * 16,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
        shape,
        gravityScale: 0.9,
      });
    }

    // 4. Tactile jar micro-shake
    const shakeMag = isDoubleWatermelon ? 11 : Math.min(8.5, 2.2 + tier * 0.48 + combo * 0.65);
    this.triggerShake(shakeMag, isDoubleWatermelon ? 0.36 : 0.2);
  }

  step(rawDt: number, callbacks: PhysicsCallbacks): void {
    if (this.isOver) {
      this.updateParticles(rawDt);
      return;
    }

    const dt = Math.min(rawDt, 1 / 30);

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    if (this.feverTimer > 0) {
      this.feverTimer = Math.max(0, this.feverTimer - dt);
      if (this.feverTimer === 0) {
        this.feverCharge = 0;
      }
      if (Math.random() < dt * 18) {
        const fromLeft = Math.random() > 0.5;
        this.confetti.push({
          x: fromLeft ? JAR_LEFT + 3 : JAR_RIGHT - 3,
          y: DANGER_Y + Math.random() * (FLOOR_Y - DANGER_Y - 20),
          vx: (fromLeft ? 1 : -1) * (14 + Math.random() * 26),
          vy: -38 - Math.random() * 44,
          size: 5 + Math.random() * 4,
          color: Math.random() > 0.35 ? '#FACC15' : '#FB923C',
          rotation: Math.random() * Math.PI,
          vRotation: (Math.random() - 0.5) * 8,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25,
          shape: 'star',
          gravityScale: -0.08,
        });
      }
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
      }
    }

    // Gentle twin magnetism while Overclock Fever 2x is active
    if (this.feverTimer > 0 && this.bodies.length >= 2) {
      for (let i = 0; i < this.bodies.length; i++) {
        const a = this.bodies[i];
        if (a.mergedFlag) continue;
        for (let j = i + 1; j < this.bodies.length; j++) {
          const b = this.bodies[j];
          if (a.tier !== b.tier || b.mergedFlag) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const attractRange = (a.radius + b.radius) * 2.1;
          if (dist > 4 && dist < attractRange) {
            const pull = 175 * dt;
            a.vx += (dx / dist) * pull;
            b.vx -= (dx / dist) * pull;
          }
        }
      }
    }

    const subDt = dt / SUB_STEPS;
    const pendingMerges: Array<[PhysicsBody, PhysicsBody]> = [];

    for (let stepIdx = 0; stepIdx < SUB_STEPS; stepIdx++) {
      for (const b of this.bodies) {
        b.vy += GRAVITY * this.gravityScale * subDt;
        b.x += b.vx * subDt;
        b.y += b.vy * subDt;
        b.angle += b.vAngle * subDt;

        // Floor collision
        if (b.y + b.radius > FLOOR_Y) {
          const impact = Math.abs(b.vy);
          b.y = FLOOR_Y - b.radius;
          if (b.vy > 0) {
            if (impact > 160) {
              callbacks.onBounce(impact);
              b.squishX = 1.15;
              b.squishY = 0.85;
              if (b.age < 1.1 && impact > 240) {
                this.emitLandingPuff(b.x, FLOOR_Y - 2, getFruitTier(b.tier).colorHighlight);
              }
            }
            b.vy = -b.vy * this.restitution;
            if (Math.abs(b.vy) < 18) b.vy = 0;
          }
          b.vx *= WALL_FRICTION;
          b.vAngle = b.vx / b.radius;
        }

        // Left wall
        if (b.x - b.radius < JAR_LEFT) {
          b.x = JAR_LEFT + b.radius;
          if (b.vx < 0) {
            b.vx = -b.vx * this.restitution;
          }
        }
        // Right wall
        if (b.x + b.radius > JAR_RIGHT) {
          b.x = JAR_RIGHT - b.radius;
          if (b.vx > 0) {
            b.vx = -b.vx * this.restitution;
          }
        }
      }

      // Circle-to-circle collisions
      const len = this.bodies.length;
      for (let i = 0; i < len; i++) {
        const a = this.bodies[i];
        if (a.mergedFlag) continue;

        for (let j = i + 1; j < len; j++) {
          const b = this.bodies[j];
          if (b.mergedFlag) continue;

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distSq = dx * dx + dy * dy;
          const minDist = a.radius + b.radius;

          if (distSq < minDist * minDist) {
            if (a.tier === b.tier) {
              a.mergedFlag = true;
              b.mergedFlag = true;
              pendingMerges.push([a, b]);
              continue;
            }

            const dist = Math.sqrt(distSq) || 0.001;
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;

            const massA = a.radius * a.radius;
            const massB = b.radius * b.radius;
            const totalMass = massA + massB;

            const ratioA = massB / totalMass;
            const ratioB = massA / totalMass;

            a.x -= nx * overlap * ratioA;
            a.y -= ny * overlap * ratioA;
            b.x += nx * overlap * ratioB;
            b.y += ny * overlap * ratioB;

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;

            if (velAlongNormal < 0) {
              const jImpulse =
                (-(1 + this.restitution) * velAlongNormal) / (1 / massA + 1 / massB);
              const ix = jImpulse * nx;
              const iy = jImpulse * ny;

              a.vx -= ix / massA;
              a.vy -= iy / massA;
              b.vx += ix / massB;
              b.vy += iy / massB;

              const tx = -ny;
              const ty = nx;
              const vt = rvx * tx + rvy * ty;
              const frictionImpulse = vt * 0.08;
              a.vx += tx * frictionImpulse * ratioA;
              a.vy += ty * frictionImpulse * ratioA;
              b.vx -= tx * frictionImpulse * ratioB;
              b.vy -= ty * frictionImpulse * ratioB;

              a.vAngle = a.vx / a.radius;
              b.vAngle = b.vx / b.radius;

              const impact = Math.abs(velAlongNormal);
              if (impact > 200) {
                callbacks.onBounce(impact);
                if (impact > 280 && (a.age < 1.0 || b.age < 1.0)) {
                  const contactX = a.x + nx * a.radius;
                  const contactY = a.y + ny * a.radius;
                  this.emitLandingPuff(contactX, contactY, '#FDE047');
                }
              }
            }
          }
        }
      }
    }

    // Apply pending merges with WOW explosions
    if (pendingMerges.length > 0) {
      const mergedIds = new Set<number>();
      for (const [a, b] of pendingMerges) {
        mergedIds.add(a.id);
        mergedIds.add(b.id);
      }
      this.bodies = this.bodies.filter((body) => !mergedIds.has(body.id));

      for (const [a, b] of pendingMerges) {
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;

        this.comboCount += 1;
        this.comboTimer = 1.65;
        if (this.feverTimer <= 0) {
          this.feverCharge = Math.min(100, this.feverCharge + 14 + this.comboCount * 7 + a.tier * 1.6);
          if (this.comboCount >= 3 || this.feverCharge >= 100 || a.tier >= 11) {
            this.feverTimer = 9.0;
            this.feverCharge = 100;
          }
        }
        const feverMult = this.feverTimer > 0 ? 2 : 1;

          if (a.tier >= 11) {
          const bonus = 500 * this.comboCount * feverMult;
          this.spawnWowExplosion(mx, my, 11, this.comboCount, '#22C55E', true);
          this.spawnFlyingCoins(mx, my, 7);
          this.floatingScores.push({
            x: mx,
            y: my - 16,
            text: `+${bonus}`,
            subText: feverMult > 1 ? 'OVERCLOCK 2x!' : 'PESTA SMART HOME!',
            color: '#16A34A',
            life: 0,
            maxLife: 1.25,
          });
          callbacks.onMerge(11, this.comboCount, bonus, mx, my, true);
        } else {
          const nextTier = a.tier + 1;
          const spec = getFruitTier(nextTier);
          const clampedX = Math.max(
            JAR_LEFT + spec.radius + 2,
            Math.min(JAR_RIGHT - spec.radius - 2, mx)
          );
          const clampedY = Math.min(FLOOR_Y - spec.radius, my);

          const mergedBody: PhysicsBody = {
            id: this.nextBodyId++,
            tier: nextTier,
            x: clampedX,
            y: clampedY,
            vx: (a.vx + b.vx) * 0.35,
            vy: Math.min(-105, (a.vy + b.vy) * 0.35 - 75),
            angle: (a.angle + b.angle) * 0.5,
            vAngle: 0,
            radius: spec.radius,
            squishX: 1.26,
            squishY: 0.76,
            age: 0.65,
            blinkTimer: 2 + Math.random() * 2,
            happyTimer: 1.25,
            mergedFlag: false,
          };
          this.bodies.push(mergedBody);

          const points = spec.scoreValue * Math.min(4, this.comboCount) * feverMult;
          this.spawnWowExplosion(
            clampedX,
            clampedY,
            nextTier,
            this.comboCount,
            spec.colorPrimary,
            false
          );
          this.spawnFlyingCoins(
            clampedX,
            clampedY,
            Math.min(6, Math.max(1, Math.floor(nextTier / 2)) + (feverMult > 1 ? 2 : 0))
          );

          const hypeText =
            feverMult > 1
              ? `OVERCLOCK x${feverMult}!`
              : this.comboCount >= 2
                ? `Kombo x${this.comboCount}!`
                : nextTier >= 8
                  ? 'SUPER!'
                  : nextTier >= 5
                    ? 'HEBAT!'
                    : undefined;

          this.floatingScores.push({
            x: clampedX,
            y: clampedY - spec.radius * 0.7,
            text: `+${points}`,
            subText: hypeText,
            color: spec.colorPrimary,
            life: 0,
            maxLife: 0.95,
          });

          if (this.comboCount >= 2 || nextTier >= 5) {
            this.spawnGiftOrb(clampedX, clampedY, nextTier);
          }

          callbacks.onMerge(nextTier, this.comboCount, points, clampedX, clampedY, false);
        }
      }
    }

    // Falling sparkle trails for freshly dropped fruits + overflow check
    this.trailAccumulator += dt;
    const emitTrailNow = this.trailAccumulator >= 0.032;
    if (emitTrailNow) this.trailAccumulator = 0;

    let anyDanger = false;
    for (const b of this.bodies) {
      b.age += dt;
      b.squishX += (1 - b.squishX) * Math.min(1, dt * 12);
      b.squishY += (1 - b.squishY) * Math.min(1, dt * 12);
      if (b.happyTimer > 0) b.happyTimer -= dt;
      b.blinkTimer -= dt;
      if (b.blinkTimer < -0.14) {
        b.blinkTimer = 2.2 + Math.random() * 3.2;
      }

      // Cool falling star/bubble trail!
      if (emitTrailNow && b.age < 0.85 && b.vy > 95) {
        const spec = getFruitTier(b.tier);
        this.confetti.push({
          x: b.x + (Math.random() - 0.5) * b.radius * 0.95,
          y: b.y - b.radius * 0.55,
          vx: (Math.random() - 0.5) * 30,
          vy: -25 - Math.random() * 30,
          size: 4.5 + Math.random() * 4.5,
          color: Math.random() > 0.45 ? spec.colorHighlight : '#FACC15',
          rotation: Math.random() * Math.PI * 2,
          vRotation: (Math.random() - 0.5) * 8,
          life: 0,
          maxLife: 0.34 + Math.random() * 0.14,
          shape: Math.random() > 0.3 ? 'star' : 'circle',
          gravityScale: 0.1,
        });
      }

      if (b.age > 1.25 && b.y - b.radius < DANGER_Y) {
        anyDanger = true;
      }
    }

    if (anyDanger) {
      this.overflowTimer += dt;
      if (this.overflowTimer >= this.overflowLimitSec) {
        this.isOver = true;
        callbacks.onGameOver();
      }
    } else {
      this.overflowTimer = Math.max(0, this.overflowTimer - dt * 2.5);
    }

    this.updateParticles(dt);
  }

  private updateParticles(dt: number): void {
    for (const p of this.confetti) {
      p.life += dt;
      p.vy += 460 * (p.gravityScale ?? 1) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.vRotation * dt;
    }
    this.confetti = this.confetti.filter((p) => p.life < p.maxLife);

    for (const fl of this.flashes) {
      fl.life += dt;
    }
    this.flashes = this.flashes.filter((fl) => fl.life < fl.maxLife);

    for (const r of this.rings) {
      r.life += dt;
    }
    this.rings = this.rings.filter((r) => r.life < r.maxLife);

    for (const f of this.floatingScores) {
      f.life += dt;
      f.y -= 42 * dt;
    }
    this.floatingScores = this.floatingScores.filter((f) => f.life < f.maxLife);

    for (const orb of this.giftOrbs) {
      orb.life += dt;
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt + Math.sin(orb.life * 4) * 14 * dt;
      if (orb.x - orb.radius < JAR_LEFT + 8 || orb.x + orb.radius > JAR_RIGHT - 8) {
        orb.vx *= -1;
      }
      if (orb.y < DANGER_Y + 34) {
        orb.y = DANGER_Y + 34;
        orb.vy = Math.abs(orb.vy) * 0.4;
      }
    }
    this.giftOrbs = this.giftOrbs.filter((orb) => orb.life < orb.maxLife);

    for (const c of this.flyingCoins) {
      c.life += dt;
    }
    this.flyingCoins = this.flyingCoins.filter((c) => c.life < c.maxLife);
  }
}
