interface GadgetFliateWordmarkProps {
  variant?: 'splash' | 'lobby' | 'compact';
  className?: string;
}

export function GadgetFliateWordmark({
  variant = 'lobby',
  className = '',
}: GadgetFliateWordmarkProps) {
  const sizeClass =
    variant === 'splash'
      ? 'text-[34px] sm:text-[40px]'
      : variant === 'compact'
        ? 'text-lg sm:text-xl'
        : 'text-[27px] sm:text-[32px]';

  return (
    <span
      className={`wordmark-wrap font-display font-bold tracking-tight inline-flex items-baseline leading-none select-none ${sizeClass} ${className}`}
      aria-label="GadgetAffiliate"
    >
      <span className="wordmark-candy-gadget">Gadget</span>
      <span className="relative inline-block">
        <span className="wordmark-candy-fliate">Affiliate</span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 -right-2 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_8px_#FACC15]"
        />
      </span>
    </span>
  );
}

export function drawGadgetFliateCanvasWordmark(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  baselineY: number,
  fontSize = 36
): void {
  ctx.save();
  ctx.font = `700 ${fontSize}px "Fredoka", "Plus Jakarta Sans", sans-serif`;
  ctx.textBaseline = 'alphabetic';

  const leftText = 'Gadget';
  const rightText = 'Affiliate';
  const leftWidth = ctx.measureText(leftText).width;
  const rightWidth = ctx.measureText(rightText).width;
  const totalWidth = leftWidth + rightWidth;
  const startX = centerX - totalWidth * 0.5;

  // Extruded dark base shadow
  ctx.textAlign = 'left';
  ctx.lineJoin = 'round';
  ctx.fillStyle = '#0F172A';
  ctx.fillText(leftText, startX, baselineY + 3.5);
  ctx.fillText(rightText, startX + leftWidth, baselineY + 3.5);

  // Gadget (cool pearl-to-sky candy)
  const leftGrad = ctx.createLinearGradient(0, baselineY - fontSize, 0, baselineY);
  leftGrad.addColorStop(0, '#FFFFFF');
  leftGrad.addColorStop(0.55, '#E0F2FE');
  leftGrad.addColorStop(1, '#7DD3FC');
  ctx.lineWidth = Math.max(3, fontSize * 0.14);
  ctx.strokeStyle = '#0F172A';
  ctx.strokeText(leftText, startX, baselineY);
  ctx.fillStyle = leftGrad;
  ctx.fillText(leftText, startX, baselineY);

  // Fliate (radiant gold-to-orange candy)
  const rightGrad = ctx.createLinearGradient(0, baselineY - fontSize, 0, baselineY);
  rightGrad.addColorStop(0, '#FEF08A');
  rightGrad.addColorStop(0.45, '#FACC15');
  rightGrad.addColorStop(1, '#F97316');
  ctx.strokeStyle = '#451A03';
  ctx.strokeText(rightText, startX + leftWidth, baselineY);
  ctx.fillStyle = rightGrad;
  ctx.fillText(rightText, startX + leftWidth, baselineY);

  ctx.restore();
}
