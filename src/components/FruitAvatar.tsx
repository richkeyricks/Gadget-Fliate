import { useEffect, useRef } from 'react';
import { getFruitTier } from '../game/fruits';
import { drawFruitCharacter } from '../game/renderer';

interface FruitAvatarProps {
  tierLevel: number;
  size?: number;
  locked?: boolean;
  happy?: boolean;
  className?: string;
}

export function FruitAvatar({
  tierLevel,
  size = 48,
  locked = false,
  happy = false,
  className = '',
}: FruitAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const tier = getFruitTier(tierLevel);
    const radius = size * 0.35;
    drawFruitCharacter(ctx, tier, size * 0.5, size * 0.56, radius, {
      locked,
      isHappy: happy,
    });
  }, [tierLevel, size, locked, happy]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    />
  );
}
