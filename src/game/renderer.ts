import { renderCityBackdrop } from './cityBackdrop';
import { getFruitTier } from './fruits';
import {
  BOMB_RADIUS,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  DANGER_Y,
  DROP_Y,
  FLOOR_Y,
  JAR_LEFT,
  JAR_RIGHT,
  PhysicsWorld,
} from './physics';
import { getJarSkinSpec } from './retention';
import { FruitTier, JarSkinId } from './types';

export function drawFruitCharacter(
  ctx: CanvasRenderingContext2D,
  tier: FruitTier,
  x: number,
  y: number,
  radius: number,
  options?: {
    angle?: number;
    squishX?: number;
    squishY?: number;
    isBlinking?: boolean;
    isHappy?: boolean;
    isSurprised?: boolean;
    locked?: boolean;
    alpha?: number;
  }
): void {
  const angle = options?.angle ?? 0;
  const squishX = options?.squishX ?? 1;
  const squishY = options?.squishY ?? 1;
  const isBlinking = options?.isBlinking ?? false;
  const isHappy = options?.isHappy ?? false;
  const isSurprised = options?.isSurprised ?? false;
  const locked = options?.locked ?? false;
  const alpha = options?.alpha ?? 1;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(squishX, squishY);

  const outlineWidth = Math.max(1.8, Math.min(3.2, radius * 0.065));

  if (!locked) {
    drawGadgetTopDetail(ctx, tier, radius, outlineWidth);
  }

  // Main rounded cartoon body
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = locked ? '#CBD5E1' : tier.colorPrimary;
  ctx.fill();

  if (locked) {
    ctx.lineWidth = outlineWidth;
    ctx.strokeStyle = '#94A3B8';
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = `700 ${Math.round(radius * 0.9)}px "Fredoka", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, 2);
    ctx.restore();
    return;
  }

  // Interior gadget screen/badge detail + highlight
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();

  drawGadgetInterior(ctx, tier, radius);

  // Soft glossy upper-left crescent
  ctx.beginPath();
  ctx.ellipse(-radius * 0.34, -radius * 0.38, radius * 0.34, radius * 0.17, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = tier.colorHighlight;
  ctx.globalAlpha = alpha * 0.6;
  ctx.fill();
  ctx.globalAlpha = alpha;

  ctx.restore();

  // Crisp cartoon outline
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.lineWidth = outlineWidth;
  ctx.strokeStyle = tier.colorOutline;
  ctx.stroke();

  // Expressive kawaii cartoon face
  drawCartoonFace(ctx, tier, radius, isBlinking, isHappy, isSurprised);

  ctx.restore();
}

function drawGadgetTopDetail(
  ctx: CanvasRenderingContext2D,
  tier: FruitTier,
  r: number,
  outlineWidth: number
): void {
  const level = tier.level;
  ctx.save();
  ctx.lineWidth = Math.max(1.5, outlineWidth * 0.85);
  ctx.strokeStyle = tier.colorOutline;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (level === 1) {
    // Earbuds twin tips peeking out
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-r * 0.32, -r * 0.88, r * 0.22, 0, Math.PI * 2);
    ctx.arc(r * 0.32, -r * 0.88, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (level === 2) {
    // Mouse cable curl
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.92);
    ctx.quadraticCurveTo(r * 0.25, -r * 1.25, 0, -r * 1.32);
    ctx.stroke();
  } else if (level === 3) {
    // Smartwatch top strap
    ctx.fillStyle = tier.accentColor;
    ctx.beginPath();
    ctx.roundRect(-r * 0.36, -r * 1.18, r * 0.72, r * 0.34, r * 0.12);
    ctx.fill();
    ctx.stroke();
  } else if (level === 4) {
    // Gamepad L1/R1 triggers
    ctx.fillStyle = '#3B2F2F';
    ctx.beginPath();
    ctx.roundRect(-r * 0.58, -r * 1.02, r * 0.36, r * 0.22, r * 0.08);
    ctx.roundRect(r * 0.22, -r * 1.02, r * 0.36, r * 0.22, r * 0.08);
    ctx.fill();
  } else if (level === 5 || level === 8) {
    // HP / Tablet camera notch or stylus peeking
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.roundRect(r * 0.2, -r * 1.2, r * 0.14, r * 0.38, r * 0.06);
    ctx.fill();
    ctx.stroke();
  } else if (level === 6 || level === 7) {
    // Blender lid / Rice cooker steam handle
    ctx.fillStyle = tier.accentColor;
    ctx.beginPath();
    ctx.roundRect(-r * 0.34, -r * 1.12, r * 0.68, r * 0.26, r * 0.1);
    ctx.fill();
    ctx.stroke();
  } else if (level === 9) {
    // Smart TV cute V-antenna
    ctx.beginPath();
    ctx.moveTo(-r * 0.1, -r * 0.92);
    ctx.lineTo(-r * 0.38, -r * 1.28);
    ctx.moveTo(r * 0.1, -r * 0.92);
    ctx.lineTo(r * 0.38, -r * 1.28);
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(-r * 0.38, -r * 1.28, r * 0.09, 0, Math.PI * 2);
    ctx.arc(r * 0.38, -r * 1.28, r * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (level === 10) {
    // Gaming PC RGB headset / top fan vent
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.roundRect(-r * 0.48, -r * 1.06, r * 0.96, r * 0.18, r * 0.08);
    ctx.fill();
    ctx.stroke();
  } else if (level === 11) {
    // Kulkas Smart Home Golden Crown!
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-r * 0.28, -r * 0.92);
    ctx.lineTo(-r * 0.32, -r * 1.24);
    ctx.lineTo(-r * 0.12, -r * 1.08);
    ctx.lineTo(0, -r * 1.3);
    ctx.lineTo(r * 0.12, -r * 1.08);
    ctx.lineTo(r * 0.32, -r * 1.24);
    ctx.lineTo(r * 0.28, -r * 0.92);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawGadgetInterior(
  ctx: CanvasRenderingContext2D,
  tier: FruitTier,
  r: number
): void {
  const level = tier.level;

  // Inner rounded screen or gadget panel
  if (level === 3 || level === 5 || level === 8 || level === 9) {
    // Screen bezel for Smartwatch, HP, Tablet, Smart TV
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.roundRect(-r * 0.66, -r * 0.5, r * 1.32, r * 1.0, r * 0.24);
    ctx.fill();
  } else if (level === 2) {
    // Mouse center scroll button
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.roundRect(-r * 0.1, -r * 0.68, r * 0.2, r * 0.32, r * 0.08);
    ctx.fill();
  } else if (level === 4) {
    // Gamepad D-pad & AB buttons hints
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(-r * 0.5, 0.35 * r, r * 0.14, 0, Math.PI * 2);
    ctx.arc(r * 0.5, 0.35 * r, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (level === 6) {
    // Blender measurement ticks
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = Math.max(1.5, r * 0.05);
    for (const yOff of [-0.35, 0, 0.35]) {
      ctx.beginPath();
      ctx.moveTo(r * 0.52, yOff * r);
      ctx.lineTo(r * 0.72, yOff * r);
      ctx.stroke();
    }
  } else if (level === 7) {
    // Rice cooker front status band
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-r, r * 0.35, r * 2, r * 0.32);
  } else if (level === 10) {
    // Gaming PC RGB rainbow glow ring
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = Math.max(3, r * 0.08);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.76, 0, Math.PI * 2);
    ctx.stroke();
  } else if (level === 11) {
    // Smart Fridge subtle door line & digital panel
    ctx.strokeStyle = 'rgba(21, 128, 61, 0.35)';
    ctx.lineWidth = Math.max(2, r * 0.045);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.9);
    ctx.lineTo(0, r * 0.9);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.36)';
    ctx.beginPath();
    ctx.roundRect(-r * 0.55, -r * 0.42, r * 1.1, r * 0.84, r * 0.22);
    ctx.fill();
  }
}

function drawCartoonFace(
  ctx: CanvasRenderingContext2D,
  tier: FruitTier,
  r: number,
  isBlinking: boolean,
  isHappy: boolean,
  isSurprised: boolean
): void {
  const eyeOffsetX = r * 0.31;
  const eyeOffsetY = -r * 0.04;
  const eyeRadius = Math.max(2, r * 0.115);

  ctx.fillStyle = tier.colorCheek;
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.ellipse(-r * 0.46, r * 0.14, r * 0.14, r * 0.085, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.46, r * 0.14, r * 0.14, r * 0.085, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = tier.colorOutline;
  ctx.fillStyle = tier.colorOutline;
  ctx.lineWidth = Math.max(1.5, r * 0.065);
  ctx.lineCap = 'round';

  const drawEye = (cx: number, cy: number, wink: boolean) => {
    if (isHappy) {
      ctx.beginPath();
      ctx.arc(cx, cy + eyeRadius * 0.25, eyeRadius * 1.05, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (isBlinking || wink) {
      ctx.beginPath();
      ctx.moveTo(cx - eyeRadius, cy);
      ctx.quadraticCurveTo(cx, cy + eyeRadius * 0.45, cx + eyeRadius, cy);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, eyeRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx - eyeRadius * 0.3, cy - eyeRadius * 0.3, eyeRadius * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tier.colorOutline;
    }
  };

  drawEye(-eyeOffsetX, eyeOffsetY, false);
  drawEye(eyeOffsetX, eyeOffsetY, tier.expression === 'wink' && !isSurprised);

  const mouthY = r * 0.16;
  if (isSurprised) {
    ctx.beginPath();
    ctx.ellipse(0, mouthY + r * 0.03, r * 0.09, r * 0.11, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#991B1B';
    ctx.fill();
    ctx.stroke();
  } else if (isHappy) {
    ctx.beginPath();
    ctx.arc(0, mouthY - r * 0.02, r * 0.18, 0.15, Math.PI - 0.15);
    ctx.fillStyle = '#F43F5E';
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, mouthY - r * 0.02, r * 0.15, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
}

function drawStarShape(
  ctx: CanvasRenderingContext2D,
  outerRadius: number,
  innerRadius: number,
  points = 5
): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (Math.PI * i) / points - Math.PI / 2;
    const sx = Math.cos(angle) * r;
    const sy = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
}

function drawBombAimOverlay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number
): void {
  const cx = Math.max(JAR_LEFT + 20, Math.min(JAR_RIGHT - 20, x));
  const cy = Math.max(DANGER_Y, Math.min(FLOOR_Y - 12, y));

  ctx.save();
  // Blast zone preview fill
  ctx.fillStyle = 'rgba(249, 115, 22, 0.14)';
  ctx.beginPath();
  ctx.arc(cx, cy, BOMB_RADIUS, 0, Math.PI * 2);
  ctx.fill();

  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = '#F97316';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Cute Rainbow Bomb body at target
  ctx.save();
  ctx.translate(cx, cy);

  // Fuse & spark
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(4, -18);
  ctx.quadraticCurveTo(10, -28, 16, -24);
  ctx.stroke();

  ctx.fillStyle = '#FACC15';
  drawStarShape(ctx, 8, 3.5, 5);

  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fillStyle = '#1E293B';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#F97316';
  ctx.stroke();

  // Cute bomb eyes
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(-6, -2, 3, 0, Math.PI * 2);
  ctx.arc(6, -2, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawGiftOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  life: number
): void {
  const pulse = 1 + Math.sin(life * 7) * 0.08;
  const rock = Math.sin(life * 5.2) * 0.08;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rock);
  ctx.scale(pulse, pulse);

  // Rotating golden rays behind treasure chest
  ctx.save();
  ctx.rotate(life * 1.4);
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-6, -radius * 1.6);
    ctx.lineTo(6, -radius * 1.6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Soft golden aura
  const grad = ctx.createRadialGradient(0, 0, radius * 0.25, 0, 0, radius * 1.5);
  grad.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
  grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Treasure Chest base & curved lid
  const w = radius * 1.38;
  const h = radius * 1.05;
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#451A03';

  // Chest body
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.roundRect(-w * 0.5, -h * 0.25, w, h * 0.72, 6);
  ctx.fill();
  ctx.stroke();

  // Curved glossy gold/orange lid
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.roundRect(-w * 0.53, -h * 0.56, w * 1.06, h * 0.4, [10, 10, 3, 3]);
  ctx.fill();
  ctx.stroke();

  // Metallic gold bands & central gem lock
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(-w * 0.34, -h * 0.54, w * 0.14, h * 0.99);
  ctx.fillRect(w * 0.2, -h * 0.54, w * 0.14, h * 0.99);

  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.roundRect(-w * 0.12, -h * 0.26, w * 0.24, h * 0.3, 4);
  ctx.fill();
  ctx.stroke();

  // "PETI!" comic badge
  ctx.font = '700 10px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 3.5;
  ctx.strokeText('PETI!', 0, h * 0.75);
  ctx.fillText('PETI!', 0, h * 0.75);

  ctx.restore();
}

function drawFlyingCoin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  spinPhase: number
): void {
  const scaleX = 0.35 + Math.abs(Math.cos(spinPhase)) * 0.65;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scaleX, 1);

  ctx.beginPath();
  ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
  ctx.fillStyle = '#FACC15';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#92400E';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = '#FEF08A';
  ctx.fill();

  ctx.fillStyle = '#B45309';
  ctx.font = '700 9px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', 0, 0.5);
  ctx.restore();
}

export function renderPhysicsScene(
  ctx: CanvasRenderingContext2D,
  world: PhysicsWorld,
  aimX: number,
  currentDropTier: number,
  canDrop: boolean,
  isPlaying: boolean,
  bombAim?: { active: boolean; x: number; y: number },
  cityScene?: {
    gameLevel: number;
    timeSec: number;
    scrollX: number;
    speedMultiplier: number;
    skinId?: JarSkinId;
  }
): void {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const shake = world.getShakeOffset();
  ctx.save();
  ctx.translate(shake.x, shake.y);

  // Level-based animated city-stroll backdrop with milky contrast veil
  renderCityBackdrop(ctx, {
    gameLevel: cityScene?.gameLevel ?? 1,
    timeSec: cityScene?.timeSec ?? 0,
    scrollX: cityScene?.scrollX ?? 0,
    speedMultiplier: cityScene?.speedMultiplier ?? 1,
    dangerRatio: world.dangerProgress,
  });

  // Danger overflow line
  const dangerRatio = world.dangerProgress;
  ctx.save();
  ctx.setLineDash([8, 7]);
  ctx.lineWidth = dangerRatio > 0 ? 3 : 2;
  ctx.strokeStyle = dangerRatio > 0 ? '#EF4444' : 'rgba(248, 113, 113, 0.45)';
  ctx.beginPath();
  ctx.moveTo(JAR_LEFT + 6, DANGER_Y);
  ctx.lineTo(JAR_RIGHT - 6, DANGER_Y);
  ctx.stroke();
  ctx.restore();

  if (dangerRatio > 0.02) {
    ctx.save();
    ctx.fillStyle = 'rgba(239, 68, 68, 0.12)';
    ctx.fillRect(JAR_LEFT, 0, JAR_RIGHT - JAR_LEFT, DANGER_Y);

    ctx.fillStyle = '#EF4444';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Awas Penuh!', JAR_RIGHT - 12, DANGER_Y - 8);
    ctx.restore();
  }

  // Aiming guide, landing target ring & dropper gadget (hidden when bomb mode is active)
  if (isPlaying && canDrop && !bombAim?.active) {
    const spec = getFruitTier(currentDropTier);
    const clampedX = world.clampDropX(aimX, currentDropTier);
    const landY = world.getDropLandingY(clampedX, currentDropTier);

    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = world.isFeverActive
      ? 'rgba(250, 204, 21, 0.85)'
      : 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(clampedX, DROP_Y + spec.radius + 4);
    ctx.lineTo(clampedX, Math.max(DROP_Y + spec.radius + 6, landY - spec.radius));
    ctx.stroke();

    // Precision landing ghost circle
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = world.isFeverActive
      ? 'rgba(245, 158, 11, 0.78)'
      : 'rgba(14, 165, 233, 0.55)';
    ctx.fillStyle = world.isFeverActive
      ? 'rgba(250, 204, 21, 0.14)'
      : 'rgba(56, 189, 248, 0.11)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(clampedX, landY, spec.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawFruitCharacter(ctx, spec, clampedX, DROP_Y, spec.radius, {
      isHappy: world.isFeverActive,
    });
  }

  // Soft shadows beneath bodies near floor
  for (const body of world.bodies) {
    const distFromFloor = FLOOR_Y - (body.y + body.radius);
    if (distFromFloor < 28) {
      const shadowAlpha = Math.max(0, 0.14 * (1 - distFromFloor / 28));
      ctx.fillStyle = `rgba(41, 37, 36, ${shadowAlpha})`;
      ctx.beginPath();
      ctx.ellipse(body.x, FLOOR_Y - 2, body.radius * 0.85, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Draw all active gadget bodies
  for (const body of world.bodies) {
    const spec = getFruitTier(body.tier);
    const isSurprised = body.vy > 360;
    drawFruitCharacter(ctx, spec, body.x, body.y, body.radius, {
      angle: body.angle,
      squishX: body.squishX,
      squishY: body.squishY,
      isBlinking: body.blinkTimer < 0,
      isHappy: body.happyTimer > 0,
      isSurprised,
    });
  }

  // Draw clickable golden Gift Orbs floating above items
  for (const orb of world.giftOrbs) {
    drawGiftOrb(ctx, orb.x, orb.y, orb.radius, orb.life);
  }

  // Bomb blast target overlay
  if (isPlaying && bombAim?.active) {
    drawBombAimOverlay(ctx, bombAim.x, bombAim.y);
  }

  // Bright radial flash explosion bursts
  for (const fl of world.flashes) {
    const progress = fl.life / fl.maxLife;
    const alpha = Math.max(0, (1 - progress) * 0.88);
    const r = fl.radius * (0.45 + progress * 0.65);
    const grad = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, r);
    grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    grad.addColorStop(0.45, `${fl.color}AA`);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.save();
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(fl.x, fl.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Expanding merge shockwave rings
  for (const ring of world.rings) {
    const progress = ring.life / ring.maxLife;
    const currentR = ring.radius + (ring.maxRadius - ring.radius) * progress;
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = 6 * (1 - progress) + 1.5;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, currentR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Stars, circles & confetti particles
  for (const p of world.confetti) {
    const alpha = Math.max(0, 1 - p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;
    if (p.shape === 'star') {
      drawStarShape(ctx, p.size * 0.72, p.size * 0.34, 5);
    } else if (p.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-p.size * 0.55, -p.size * 0.34, p.size * 1.1, p.size * 0.68);
    }
    ctx.restore();
  }

  // Flying golden coins soaring toward HUD wallet
  for (const c of world.flyingCoins) {
    if (c.life < 0) continue;
    const t = Math.min(1, c.life / c.maxLife);
    const inv = 1 - t;
    const cx = inv * inv * c.startX + 2 * inv * t * c.ctrlX + t * t * c.targetX;
    const cy = inv * inv * c.startY + 2 * inv * t * c.ctrlY + t * t * c.targetY;
    drawFlyingCoin(ctx, cx, cy, c.spinOffset + t * 14);
  }

  // Comic-style floating score & combo popups
  for (const f of world.floatingScores) {
    const progress = f.life / f.maxLife;
    const alpha = Math.max(0, 1 - progress * progress);
    const popScale = progress < 0.18 ? 0.72 + (progress / 0.18) * 0.45 : 1.17 - progress * 0.16;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(f.x, f.y);
    ctx.scale(popScale, popScale);
    ctx.textAlign = 'center';
    ctx.font = '700 24px "Fredoka", sans-serif';
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = '#1E293B';
    ctx.strokeText(f.text, 0, 0);
    ctx.fillStyle = '#FACC15';
    ctx.fillText(f.text, 0, 0);

    if (f.subText) {
      ctx.font = '700 15px "Fredoka", sans-serif';
      ctx.lineWidth = 4.5;
      ctx.strokeText(f.subText, 0, -24);
      ctx.fillStyle = '#FB923C';
      ctx.fillText(f.subText, 0, -24);
    }
    ctx.restore();
  }

  // Jar glass inner walls & base rim (themed by unlocked Jar Skin + Fever 2x pulse)
  const jarSkin = getJarSkinSpec(cityScene?.skinId ?? 'classic');
  ctx.save();
  ctx.fillStyle = jarSkin.wallFill;
  ctx.fillRect(0, DANGER_Y - 12, JAR_LEFT, CANVAS_HEIGHT - DANGER_Y + 12);
  ctx.fillRect(JAR_RIGHT, DANGER_Y - 12, CANVAS_WIDTH - JAR_RIGHT, CANVAS_HEIGHT - DANGER_Y + 12);
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, CANVAS_HEIGHT - FLOOR_Y);

  const isVipSkin = cityScene?.skinId === 'vip_gold';
  if (world.isFeverActive || isVipSkin) {
    const pulse = world.isFeverActive
      ? 0.22 + 0.14 * Math.sin((cityScene?.timeSec ?? 0) * 14)
      : 0.16 + 0.08 * Math.sin((cityScene?.timeSec ?? 0) * 4);
    ctx.strokeStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
    ctx.lineWidth = world.isFeverActive ? 10 : 7;
    ctx.beginPath();
    ctx.moveTo(JAR_LEFT, DANGER_Y - 12);
    ctx.lineTo(JAR_LEFT, FLOOR_Y);
    ctx.lineTo(JAR_RIGHT, FLOOR_Y);
    ctx.lineTo(JAR_RIGHT, DANGER_Y - 12);
    ctx.stroke();
  }

  ctx.strokeStyle = world.isFeverActive ? '#F59E0B' : jarSkin.rimStroke;
  ctx.lineWidth = world.isFeverActive || isVipSkin ? 4 : 3;
  ctx.beginPath();
  ctx.moveTo(JAR_LEFT, DANGER_Y - 12);
  ctx.lineTo(JAR_LEFT, FLOOR_Y);
  ctx.lineTo(JAR_RIGHT, FLOOR_Y);
  ctx.lineTo(JAR_RIGHT, DANGER_Y - 12);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}
