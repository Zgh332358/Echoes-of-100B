import { CardRecord, Lang, StatKey } from '../types';
import { t } from '../data/i18n';
import { getStatRarity } from '../engine/generator';

const AXES: { key: StatKey; angleDeg: number }[] = [
  { key: 'body', angleDeg: -90 },
  { key: 'mind', angleDeg: -30 },
  { key: 'joy', angleDeg: 30 },
  { key: 'fame', angleDeg: 90 },
  { key: 'luck', angleDeg: 150 },
  { key: 'looks', angleDeg: 210 },
];

const RARITY_COLOR: Record<string, string> = {
  N: '#8a6b48',
  R: '#2563eb',
  SR: '#7c3aed',
  SSR: '#d97706',
  UR: '#db2777',
};

/**
 * Renders the 6-attribute hexagonal SVG radar chart.
 * Stats >100 visually extend OUTSIDE the outer hexagon ring with rarity badges!
 */
export function buildRadarChartElement(
  card: CardRecord,
  lang: Lang,
  onStatClick: (key: StatKey) => void,
): HTMLElement {
  const dict = t(lang);
  const wrap = document.createElement('div');
  wrap.className = 'radar-wrap';

  const W = 280;
  const H = 192;
  const cx = W / 2;
  const cy = H / 2;
  const baseR = 50;

  const pt = (angleDeg: number, radius: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + Math.cos(rad) * radius,
      y: cy + Math.sin(rad) * radius,
    };
  };

  // Rings at 33%, 66%, 100%
  const ringPolygons = [0.33, 0.66, 1.0].map((frac) => {
    const pts = AXES.map((a) => {
      const p = pt(a.angleDeg, baseR * frac);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');
    return `<polygon points="${pts}" class="radar-ring" />`;
  });

  // Spokes
  const spokes = AXES.map((a) => {
    const p = pt(a.angleDeg, baseR);
    return `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" class="radar-spoke" />`;
  });

  // Data polygon (clamped within 1.28 * baseR visually while stats >100 pop outside the ring!)
  const dataCoords = AXES.map((a) => {
    const val = card.stats[a.key];
    const ratio =
      val <= 100
        ? Math.max(0.1, val / 100)
        : 1 + Math.min(0.42, ((val - 100) / 75) * 0.42);
    return { ...a, val, ...pt(a.angleDeg, baseR * ratio), rarity: getStatRarity(val) };
  });

  const dataPoly = dataCoords.map((d) => `${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(' ');
  const dots = dataCoords
    .map((d) => {
      const isOver = d.val > 100;
      const col = RARITY_COLOR[d.rarity];
      return `<circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="${isOver ? 4.4 : 2.8}" fill="${col}" class="radar-dot ${isOver ? 'is-over' : ''}" data-stat="${d.key}" />`;
    })
    .join('');

  wrap.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" class="radar-svg" aria-label="Attributes radar">
      ${ringPolygons.join('')}
      ${spokes.join('')}
      <polygon points="${dataPoly}" class="radar-fill rarity-${card.rarity.toLowerCase()}" />
      ${dots}
    </svg>
  `;

  // Interactive HTML labels positioned neatly around the 6 vertices
  const labelPositions: Record<StatKey, { left: string; top: string; align: string }> = {
    body: { left: '50%', top: '4%', align: 'center' },
    mind: { left: '84%', top: '26%', align: 'left' },
    joy: { left: '84%', top: '70%', align: 'left' },
    fame: { left: '50%', top: '94%', align: 'center' },
    luck: { left: '16%', top: '70%', align: 'right' },
    looks: { left: '16%', top: '26%', align: 'right' },
  };

  for (const a of AXES) {
    const val = card.stats[a.key];
    const r = getStatRarity(val);
    const pos = labelPositions[a.key];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `radar-label align-${pos.align} ${val > 100 ? `over-${r.toLowerCase()}` : ''}`;
    btn.style.left = pos.left;
    btn.style.top = pos.top;
    btn.innerHTML = `
      <span class="rl-name">${dict.stats[a.key]}</span>
      <span class="rl-val-row">
        <strong class="rl-val">${val}</strong>
        ${val > 100 ? `<span class="stat-badge badge-${r.toLowerCase()}">${r}</span>` : ''}
      </span>
    `;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onStatClick(a.key);
    });
    wrap.appendChild(btn);
  }

  wrap.querySelectorAll<SVGCircleElement>('.radar-dot').forEach((el) => {
    el.style.cursor = 'pointer';
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const k = el.dataset.stat as StatKey;
      if (k) onStatClick(k);
    });
  });

  return wrap;
}
