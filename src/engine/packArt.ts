import { Lang, PackDef } from '../types';

/**
 * Renders a high-craft, 3D-pillowed metallic foil booster pack onto <canvas>.
 * Supports rendering full pack, or split into 'top' tear strip and 'bottom' pouch
 * for a genuine physical tear-open animation.
 */
export function drawPackCanvas(
  canvas: HTMLCanvasElement,
  pack: PackDef,
  lang: Lang,
  width = 224,
  height = 316,
  part: 'full' | 'top' | 'bottom' = 'full',
) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const w = width;
  const h = height;
  const crimpH = Math.max(9, h * 0.058);
  const padX = w * 0.055;
  const bodyW = w - padX * 2;
  const tearY = crimpH + Math.max(12, h * 0.068);

  ctx.save();
  if (part === 'top') {
    ctx.beginPath();
    ctx.rect(0, 0, w, tearY + 2);
    ctx.clip();
  } else if (part === 'bottom') {
    ctx.beginPath();
    ctx.rect(0, tearY - 1, w, h - tearY + 2);
    ctx.clip();
  }

  // Outer serrated foil silhouette path
  const teeth = Math.max(12, Math.floor(bodyW / 7));
  const toothW = bodyW / teeth;
  const buildPath = () => {
    ctx.beginPath();
    ctx.moveTo(padX, crimpH * 0.55);
    for (let i = 0; i < teeth; i++) {
      ctx.lineTo(padX + (i + 0.5) * toothW, 1.5);
      ctx.lineTo(padX + (i + 1) * toothW, crimpH * 0.55);
    }
    ctx.lineTo(padX + bodyW, h - crimpH * 0.55);
    for (let i = teeth - 1; i >= 0; i--) {
      ctx.lineTo(padX + (i + 0.5) * toothW, h - 1.5);
      ctx.lineTo(padX + i * toothW, h - crimpH * 0.55);
    }
    ctx.closePath();
  };

  // Soft ambient contact shadow
  ctx.save();
  ctx.shadowColor = 'rgba(24, 18, 42, 0.28)';
  ctx.shadowBlur = Math.max(8, w * 0.09);
  ctx.shadowOffsetY = Math.max(4, h * 0.032);
  buildPath();
  const baseGrad = ctx.createLinearGradient(padX, 0, padX + bodyW, h);
  baseGrad.addColorStop(0, pack.primaryColor);
  baseGrad.addColorStop(0.38, pack.secondaryColor);
  baseGrad.addColorStop(0.68, pack.primaryColor);
  baseGrad.addColorStop(1, pack.secondaryColor);
  ctx.fillStyle = baseGrad;
  ctx.fill();
  ctx.restore();

  // Clip strictly to foil silhouette
  ctx.save();
  buildPath();
  ctx.clip();

  // 1. Pillowed 3D horizontal shading (convex center bulge + dark wrapped edges)
  const pillowGrad = ctx.createLinearGradient(padX, 0, padX + bodyW, 0);
  pillowGrad.addColorStop(0, 'rgba(10, 8, 22, 0.36)');
  pillowGrad.addColorStop(0.08, 'rgba(255, 255, 255, 0.22)');
  pillowGrad.addColorStop(0.18, 'rgba(0, 0, 0, 0.08)');
  pillowGrad.addColorStop(0.46, 'rgba(255, 255, 255, 0.20)');
  pillowGrad.addColorStop(0.64, 'rgba(255, 255, 255, 0.02)');
  pillowGrad.addColorStop(0.84, 'rgba(0, 0, 0, 0.10)');
  pillowGrad.addColorStop(0.93, 'rgba(255, 255, 255, 0.24)');
  pillowGrad.addColorStop(1, 'rgba(10, 8, 22, 0.42)');
  ctx.fillStyle = pillowGrad;
  ctx.fillRect(padX, 0, bodyW, h);

  // 2. Subtle vertical pillow highlight & radial spotlight
  const radSpot = ctx.createRadialGradient(
    w * 0.44,
    h * 0.38,
    w * 0.05,
    w * 0.5,
    h * 0.48,
    w * 0.65,
  );
  radSpot.addColorStop(0, 'rgba(255,255,255,0.22)');
  radSpot.addColorStop(0.6, 'rgba(255,255,255,0.0)');
  radSpot.addColorStop(1, 'rgba(0,0,0,0.24)');
  ctx.fillStyle = radSpot;
  ctx.fillRect(padX, 0, bodyW, h);

  // 3. Diagonal foil specular bands
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-0.42);
  const sheen = ctx.createLinearGradient(-w, 0, w, 0);
  sheen.addColorStop(0.0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.36, 'rgba(255,255,255,0.0)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0.26)');
  sheen.addColorStop(0.49, 'rgba(255,255,255,0.04)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0.14)');
  sheen.addColorStop(0.64, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-w, -h, w * 2, h * 2);
  ctx.restore();

  // 4. Top & bottom metallic crimp bands with fine embossed teeth
  const crimpBandH = crimpH + Math.max(5, h * 0.025);
  const drawCrimp = (yStart: number, bandH: number) => {
    const cg = ctx.createLinearGradient(0, yStart, 0, yStart + bandH);
    cg.addColorStop(0, 'rgba(0,0,0,0.34)');
    cg.addColorStop(0.5, 'rgba(255,255,255,0.14)');
    cg.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = cg;
    ctx.fillRect(padX, yStart, bodyW, bandH);

    for (let x = padX + 2; x < padX + bodyW - 2; x += 3.5) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x, yStart + 2, 1.2, bandH - 4);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x + 1.2, yStart + 2, 1, bandH - 4);
    }
  };
  drawCrimp(0, crimpBandH);
  drawCrimp(h - crimpBandH, crimpBandH);

  // Tear perforation line
  ctx.strokeStyle = 'rgba(255, 238, 176, 0.55)';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(padX + 4, tearY);
  ctx.lineTo(padX + bodyW - 4, tearY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Fine ornamental double frame inside pouch
  const frameX = padX + Math.max(6, w * 0.045);
  const frameY = tearY + Math.max(6, h * 0.028);
  const frameW = bodyW - Math.max(12, w * 0.09);
  const frameH = h - crimpBandH - frameY - Math.max(6, h * 0.025);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.lineWidth = Math.max(1, w * 0.006);
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, frameW, frameH, 8);
  ctx.stroke();

  // Card count pill top-right inside frame
  const pillW = Math.max(34, w * 0.27);
  const pillH = Math.max(12, h * 0.06);
  const pillX = frameX + frameW - pillW - Math.max(4, w * 0.03);
  const pillY = frameY + Math.max(4, h * 0.024);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
  ctx.fill();
  ctx.fillStyle = '#231d38';
  ctx.font = `800 ${Math.max(8, Math.round(w * 0.048))}px -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const countLabel =
    lang === 'zh'
      ? `${pack.count}张`
      : pack.count === 1
        ? '1 card'
        : `${pack.count} cards`;
  ctx.fillText(countLabel, pillX + pillW / 2, pillY + pillH / 2 + 0.5);

  // Center emblem medallion
  const cx = w / 2;
  const cy = frameY + frameH * 0.41;
  const r = Math.min(frameW, frameH) * 0.27;

  // Soft outer glow behind medallion
  const medGlow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.45);
  medGlow.addColorStop(0, 'rgba(255,255,255,0.28)');
  medGlow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = medGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(18, 12, 34, 0.26)';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.06, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = pack.accentColor;
  ctx.lineWidth = Math.max(1.4, w * 0.011);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  drawEmblem(ctx, pack.icon, cx, cy, r * 0.68, pack.accentColor);

  // Pack Name nameplate
  const bannerY = frameY + frameH * 0.72;
  const bannerH = Math.max(18, frameH * 0.145);
  ctx.fillStyle = 'rgba(16, 12, 30, 0.62)';
  ctx.beginPath();
  ctx.roundRect(frameX + 8, bannerY, frameW - 16, bannerH, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${Math.max(8.5, Math.round(w * 0.064))}px -apple-system, "PingFang SC", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pack.name[lang], cx, bannerY + bannerH / 2 + 0.5, frameW - 24);

  // Rarity spectrum pips at bottom of frame
  const dotColors = ['#dcd6ca', '#60a5fa', '#a855f7', '#fbbf24', '#f472b6'];
  const dotW = Math.max(5, w * 0.044);
  const dotH = Math.max(3, w * 0.022);
  const gap = dotW * 0.55;
  const totalDotW = dotColors.length * dotW + (dotColors.length - 1) * gap;
  const startDotX = cx - totalDotW / 2;
  const dotY = bannerY + bannerH + Math.max(5, frameH * 0.04);
  dotColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(startDotX + i * (dotW + gap), dotY, dotW, dotH, 2);
    ctx.fill();
  });

  // If rendering bottom half of torn pack, draw jagged silver foil tear edge at top!
  if (part === 'bottom') {
    ctx.fillStyle = 'rgba(255, 250, 232, 0.85)';
    for (let x = padX; x < padX + bodyW; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, tearY);
      ctx.lineTo(x + 3, tearY + 3.5);
      ctx.lineTo(x + 6, tearY);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
  ctx.restore();
}

function drawEmblem(
  ctx: CanvasRenderingContext2D,
  icon: string,
  cx: number,
  cy: number,
  s: number,
  color: string,
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.4, s * 0.11);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (icon) {
    case 'globe': {
      ctx.beginPath();
      ctx.arc(cx, cy, s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, s * 0.46, s, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s, cy);
      ctx.lineTo(cx + s, cy);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, s * 0.88, s * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'ten': {
      ctx.font = `900 ${Math.round(s * 1.15)}px -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('×10', cx, cy + 1);
      break;
    }
    case 'crown': {
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.82, cy + s * 0.48);
      ctx.lineTo(cx - s * 0.92, cy - s * 0.4);
      ctx.lineTo(cx - s * 0.34, cy + s * 0.05);
      ctx.lineTo(cx, cy - s * 0.68);
      ctx.lineTo(cx + s * 0.34, cy + s * 0.05);
      ctx.lineTo(cx + s * 0.92, cy - s * 0.4);
      ctx.lineTo(cx + s * 0.82, cy + s * 0.48);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'pyramid': {
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.85);
      ctx.lineTo(cx + s * 0.95, cy + s * 0.68);
      ctx.lineTo(cx - s * 0.95, cy + s * 0.68);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'tower': {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.14);
      ctx.fillRect(-s * 0.3, -s * 0.85, s * 0.6, s * 1.65);
      ctx.restore();
      break;
    }
    case 'pagoda':
    case 'torii': {
      ctx.fillRect(cx - s * 0.88, cy - s * 0.65, s * 1.76, s * 0.22);
      ctx.fillRect(cx - s * 0.66, cy - s * 0.26, s * 1.32, s * 0.16);
      ctx.fillRect(cx - s * 0.48, cy - s * 0.5, s * 0.18, s * 1.3);
      ctx.fillRect(cx + s * 0.3, cy - s * 0.5, s * 0.18, s * 1.3);
      break;
    }
    case 'amphora': {
      ctx.beginPath();
      ctx.ellipse(cx, cy + s * 0.16, s * 0.52, s * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx - s * 0.2, cy - s * 0.78, s * 0.4, s * 0.4);
      ctx.fillRect(cx - s * 0.36, cy - s * 0.84, s * 0.72, s * 0.14);
      break;
    }
    case 'star': {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? s * 0.95 : s * 0.35;
        const ang = (i * Math.PI) / 4 - Math.PI / 2;
        const x = cx + Math.cos(ang) * rad;
        const y = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'laurel': {
      ctx.beginPath();
      ctx.arc(cx, cy - s * 0.24, s * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.64, s * 0.56, Math.PI * 1.12, Math.PI * 1.88);
      ctx.fill();
      // Subtle laurel arcs
      ctx.lineWidth = Math.max(1.2, s * 0.08);
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.88, Math.PI * 0.65, Math.PI * 1.32);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.88, -Math.PI * 0.32, Math.PI * 0.35);
      ctx.stroke();
      break;
    }
    case 'chip': {
      // Neural AI microchip icon
      const b = s * 0.56;
      ctx.strokeRect(cx - b, cy - b, b * 2, b * 2);
      ctx.fillRect(cx - b * 0.45, cy - b * 0.45, b * 0.9, b * 0.9);
      for (let i = -1; i <= 1; i++) {
        const off = i * b * 0.55;
        ctx.beginPath();
        ctx.moveTo(cx + off, cy - b);
        ctx.lineTo(cx + off, cy - b * 1.45);
        ctx.moveTo(cx + off, cy + b);
        ctx.lineTo(cx + off, cy + b * 1.45);
        ctx.moveTo(cx - b, cy + off);
        ctx.lineTo(cx - b * 1.45, cy + off);
        ctx.moveTo(cx + b, cy + off);
        ctx.lineTo(cx + b * 1.45, cy + off);
        ctx.stroke();
      }
      break;
    }
    default: {
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.85);
      ctx.lineTo(cx + s * 0.7, cy);
      ctx.lineTo(cx, cy + s * 0.85);
      ctx.lineTo(cx - s * 0.7, cy);
      ctx.closePath();
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}
