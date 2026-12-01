import { CardRecord, Lang, StatKey } from '../types';
import { REGION_BY_ID } from '../data/demography';
import { TALENT_BY_ID } from '../data/content';
import { t } from '../data/i18n';
import { formatNo } from '../engine/generator';
import { drawPixelScene } from '../engine/pixelArt';
import { buildRadarChartElement } from './radar';

export interface CardViewHandlers {
  onToggleFavorite: (card: CardRecord) => void;
  onLifespanClick: (card: CardRecord) => void;
  onStatClick: (card: CardRecord, key: StatKey) => void;
  onTalentClick: (card: CardRecord, talentId: string, rank: number) => void;
  onShareClick?: (card: CardRecord) => void;
}

const expandedCards = new Set<string>();

/**
 * Renders the full collectible 3D card with:
 * - True 3D Card-Back -> Card-Front reveal flip animation
 * - 60fps rAF spring-damped 3D tilt + gentle idle float sway
 * - Holographic foil glare, beveled metallic thickness, lenticular pixel-art parallax
 * - Rarity-tiered aura, shockwave burst ring, twinkling stars, and floating floor shadow
 * - Stacked peek cards behind active card in multi-card packs
 */
export function buildFullCardElement(
  card: CardRecord,
  lang: Lang,
  isFav: boolean,
  handlers: CardViewHandlers,
  options: {
    showShare?: boolean;
    animateEnter?: boolean;
    remainingUnderneath?: number;
  } = {},
): HTMLElement {
  const dict = t(lang);
  const rarityClass = `rarity-${card.rarity.toLowerCase()}`;

  const stage = document.createElement('div');
  stage.className = `card-stage ${rarityClass} ${options.animateEnter ? 'enter-flip' : 'enter-settle'}`;

  // Background aura, shockwave ring & floating sparkles
  const aura = document.createElement('div');
  aura.className = `card-aura ${rarityClass}`;
  stage.appendChild(aura);

  if (options.animateEnter && card.rarity !== 'N') {
    const ring = document.createElement('div');
    ring.className = `card-shock-ring ${rarityClass}`;
    stage.appendChild(ring);
  }

  if (card.rarity !== 'N') {
    const sparkCount =
      card.rarity === 'UR' ? 22 : card.rarity === 'SSR' ? 16 : card.rarity === 'SR' ? 12 : 6;
    const sparks = document.createElement('div');
    sparks.className = 'card-sparks';
    for (let i = 0; i < sparkCount; i++) {
      const sp = document.createElement('span');
      sp.className = `spark ${rarityClass} ${i % 3 === 0 ? 'spark-dot' : 'spark-star'}`;
      const angle = (i / sparkCount) * Math.PI * 2;
      const distX = 44 + ((i * 19) % 18);
      const distY = 44 + ((i * 23) % 16);
      sp.style.left = `${(50 + Math.cos(angle) * distX).toFixed(1)}%`;
      sp.style.top = `${(50 + Math.sin(angle) * distY).toFixed(1)}%`;
      sp.style.animationDelay = `${((i * 0.23) % 2.6).toFixed(2)}s`;
      sp.style.animationDuration = `${(1.8 + (i % 4) * 0.45).toFixed(2)}s`;
      sparks.appendChild(sp);
    }
    stage.appendChild(sparks);
  }

  // Optional Past Life / Namesake header banner
  if (card.specialMode && card.specialOwnerName) {
    const banner = document.createElement('div');
    banner.className = 'special-card-banner';
    banner.textContent =
      card.specialMode === 'past_life'
        ? dict.pastLifeBanner(card.specialOwnerName)
        : dict.namesakeBanner(card.specialOwnerName);
    stage.appendChild(banner);
  }

  // Perspective container holding stacked peek cards + active 3D flipper
  const deckWrap = document.createElement('div');
  deckWrap.className = 'card-deck-wrap';

  const peekCount = Math.min(2, options.remainingUnderneath || 0);
  for (let p = peekCount; p >= 1; p--) {
    const peek = document.createElement('div');
    peek.className = `deck-peek-card peek-${p}`;
    deckWrap.appendChild(peek);
  }

  // 3D Spring Tilt Container -> 3D Flipper -> Front & Back Faces
  const tiltShell = document.createElement('div');
  tiltShell.className = 'card-tilt-shell';

  const flipper = document.createElement('div');
  flipper.className = `card-flipper ${options.animateEnter ? 'do-flip' : ''}`;

  // ---- BACK FACE (Ornate Collectible Card Back seen during 3D flip) ----
  const backFace = document.createElement('div');
  backFace.className = `card-face-back ${rarityClass}`;
  backFace.innerHTML = `
    <div class="back-frame">
      <div class="back-rings">
        <div class="back-emblem">100B</div>
      </div>
      <div class="back-caption">ECHOES OF 100B</div>
    </div>
  `;
  flipper.appendChild(backFace);

  // ---- FRONT FACE ----
  const cardEl = document.createElement('div');
  cardEl.className = `human-card card-face-front ${rarityClass}`;

  // Top Pixel Art Frame with subtle lenticular parallax for R+
  const artWrap = document.createElement('div');
  artWrap.className = `card-art-wrap ${card.rarity !== 'N' ? 'lenticular' : ''}`;

  const artCanvas = document.createElement('canvas');
  artCanvas.className = 'card-art-canvas';
  drawPixelScene(artCanvas, card);
  artWrap.appendChild(artCanvas);

  const noTag = document.createElement('span');
  noTag.className = 'card-no-tag';
  noTag.textContent = `NO. ${formatNo(card.no)}`;
  artWrap.appendChild(noTag);

  const favBtn = document.createElement('button');
  favBtn.type = 'button';
  favBtn.className = `card-fav-btn ${isFav ? 'is-fav' : ''}`;
  favBtn.title = dict.filterFav;
  favBtn.innerHTML = isFav ? '♥' : '♡';
  favBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    handlers.onToggleFavorite(card);
    const nowFav = !favBtn.classList.contains('is-fav');
    favBtn.classList.toggle('is-fav', nowFav);
    favBtn.innerHTML = nowFav ? '♥' : '♡';
    favBtn.classList.remove('fav-pop');
    void favBtn.offsetWidth;
    favBtn.classList.add('fav-pop');
  });
  artWrap.appendChild(favBtn);
  cardEl.appendChild(artWrap);

  // Archival Linen Paper Body
  const body = document.createElement('div');
  body.className = 'card-paper-body';

  const name = lang === 'zh' ? card.nameZh : card.nameEn;
  const regName = REGION_BY_ID[card.region].name[lang];
  const polName = lang === 'zh' ? card.polityZh : card.polityEn;
  const jobName = lang === 'zh' ? card.jobZh : card.jobEn;
  const genderLabel = card.gender === 'M' ? dict.male : dict.female;
  const birthStr =
    lang === 'zh' && card.birthDateZh
      ? card.birthDateZh
      : lang === 'en' && card.birthDateEn
        ? card.birthDateEn
        : card.birthYear < 0
          ? dict.bc(card.birthYear)
          : dict.ad(card.birthYear);
  const drawnYearStr = card.drawnYear < 0 ? dict.bc(card.drawnYear) : dict.ad(card.drawnYear);

  const head = document.createElement('div');
  head.className = 'card-head-row';
  head.innerHTML = `
    <div class="card-title-left">
      ${card.unranked ? '' : `<span class="rarity-pill badge-${card.rarity.toLowerCase()}">${card.rarity}</span>`}
      <h2 class="card-person-name">${escapeHtml(name)}</h2>
    </div>
    <div class="card-score score-${card.rarity.toLowerCase()}">${card.score}</div>
  `;
  body.appendChild(head);

  const meta = document.createElement('div');
  meta.className = 'card-meta-lines';
  meta.innerHTML = `
    <div>${dict.born} ${escapeHtml(birthStr)} · ${escapeHtml(regName)} · ${escapeHtml(polName)}</div>
    <div>${escapeHtml(drawnYearStr)} · ${genderLabel} · ${escapeHtml(jobName)}</div>
  `;
  body.appendChild(meta);

  // Lifespan Bar (animates smoothly from 0 -> target width on mount)
  const yearsLeftMonths = Math.max(0, card.lifespanMonths - card.drawnAgeMonths);
  const lifePct = Math.min(
    100,
    Math.max(2, (card.drawnAgeMonths / Math.max(1, card.lifespanMonths)) * 100),
  );
  const lifeBox = document.createElement('div');
  lifeBox.className = 'card-life-box';
  lifeBox.innerHTML = `
    <div class="life-cols">
      <div>
        <span class="life-lbl">${dict.drawnAt}</span>
        <strong>${dict.ageFmt(card.drawnAgeMonths)}</strong>
      </div>
      <div>
        <span class="life-lbl">${dict.yearsLeft}</span>
        <strong>${dict.durationFmt(yearsLeftMonths)}</strong>
      </div>
      <div class="life-click-col">
        <button type="button" class="life-rank-btn">
          <span class="life-lbl dotted">${dict.lifespan}</span>
          <strong>${dict.ageFmt(card.lifespanMonths)}</strong>
        </button>
      </div>
    </div>
    <div class="life-bar-track">
      <div class="life-bar-fill rarity-${card.rarity.toLowerCase()}" style="width:${options.animateEnter ? '0%' : lifePct.toFixed(1) + '%'}"></div>
      <div class="life-bar-dot rarity-${card.rarity.toLowerCase()}" style="left:${options.animateEnter ? '0%' : lifePct.toFixed(1) + '%'}"></div>
    </div>
  `;
  if (options.animateEnter) {
    requestAnimationFrame(() => {
      setTimeout(() => {
        const fill = lifeBox.querySelector<HTMLElement>('.life-bar-fill');
        const dot = lifeBox.querySelector<HTMLElement>('.life-bar-dot');
        if (fill) fill.style.width = `${lifePct.toFixed(1)}%`;
        if (dot) dot.style.left = `${lifePct.toFixed(1)}%`;
      }, 280);
    });
  }
  lifeBox.querySelector('.life-rank-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    handlers.onLifespanClick(card);
  });
  body.appendChild(lifeBox);

  // Wish quote
  const wish = lang === 'zh' ? card.wishZh : card.wishEn;
  if (wish) {
    const wishEl = document.createElement('div');
    wishEl.className = 'card-wish-box';
    wishEl.innerHTML = `
      <div class="wish-lbl">${dict.wishLabel}</div>
      <div class="wish-text">“${escapeHtml(wish)}”</div>
    `;
    body.appendChild(wishEl);
  }

  // Six-attribute Radar Chart
  const radar = buildRadarChartElement(card, lang, (key) => handlers.onStatClick(card, key));
  body.appendChild(radar);

  // Talents
  const talentsBox = document.createElement('div');
  talentsBox.className = 'card-talents-box';
  const tTitle = document.createElement('div');
  tTitle.className = 'talents-lbl';
  tTitle.textContent = dict.talentsLabel;
  talentsBox.appendChild(tTitle);

  const chipWrap = document.createElement('div');
  chipWrap.className = 'talents-chips';

  if (card.talents.length === 0) {
    const none = document.createElement('span');
    none.className = 'talent-empty';
    none.textContent = lang === 'zh' ? '平凡而真实的一生' : 'An ordinary, genuine life';
    chipWrap.appendChild(none);
  } else {
    const renderChips = () => {
      const expanded = expandedCards.has(card.id);
      chipWrap.innerHTML = '';
      const visible = expanded ? card.talents : card.talents.slice(0, 2);
      for (const inst of visible) {
        const def = TALENT_BY_ID[inst.id];
        if (!def) continue;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `talent-chip chip-${def.rarity.toLowerCase()}`;
        chip.innerHTML = `<span class="chip-r">${def.rarity}</span><span>${escapeHtml(def.name[lang])}</span>`;
        chip.addEventListener('click', (e) => {
          e.stopPropagation();
          handlers.onTalentClick(card, inst.id, inst.rank);
        });
        chipWrap.appendChild(chip);
      }
      if (!expanded && card.talents.length > 2) {
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'talent-more-btn';
        more.textContent = dict.moreTalents(card.talents.length - 2);
        more.addEventListener('click', (e) => {
          e.stopPropagation();
          expandedCards.add(card.id);
          renderChips();
        });
        chipWrap.appendChild(more);
      }
    };
    renderChips();
  }
  talentsBox.appendChild(chipWrap);
  body.appendChild(talentsBox);

  // Specular holographic sheen + iridescent foil layer
  const sheen = document.createElement('div');
  sheen.className = 'card-sheen';
  const holo = document.createElement('div');
  holo.className = `card-holo ${rarityClass}`;

  cardEl.appendChild(body);
  cardEl.appendChild(holo);
  cardEl.appendChild(sheen);
  flipper.appendChild(cardEl);
  tiltShell.appendChild(flipper);
  deckWrap.appendChild(tiltShell);
  stage.appendChild(deckWrap);

  // Soft floor reflection shadow underneath floating card
  const floorShadow = document.createElement('div');
  floorShadow.className = `card-floor-shadow ${rarityClass}`;
  stage.appendChild(floorShadow);

  // 60fps Spring-Damped 3D Tilt & Idle Museum Float Loop
  let hovering = false;
  let targetRx = 0;
  let targetRy = 0;
  let curRx = 0;
  let curRy = 0;
  let targetGx = 50;
  let targetGy = 30;
  let curGx = 50;
  let curGy = 30;
  const startTime = performance.now();

  tiltShell.addEventListener('pointerenter', () => {
    hovering = true;
  });
  tiltShell.addEventListener('pointermove', (e) => {
    hovering = true;
    const rect = tiltShell.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    targetRx = -ny * 10;
    targetRy = nx * 12;
    targetGx = (nx + 1) * 50;
    targetGy = (ny + 1) * 50;
  });
  tiltShell.addEventListener('pointerleave', () => {
    hovering = false;
  });

  const tick = (now: number) => {
    if (!stage.isConnected) return;
    const dt = (now - startTime) * 0.001;
    if (!hovering) {
      // Gentle museum display sway & breathing float
      targetRy = Math.sin(dt * 1.15) * 4.8;
      targetRx = Math.cos(dt * 0.85) * 2.4;
      targetGx = 50 + Math.sin(dt * 1.15) * 24;
      targetGy = 32 + Math.cos(dt * 0.85) * 14;
    }

    const ease = hovering ? 0.16 : 0.065;
    curRx += (targetRx - curRx) * ease;
    curRy += (targetRy - curRy) * ease;
    curGx += (targetGx - curGx) * ease;
    curGy += (targetGy - curGy) * ease;

    const floatY = Math.sin(dt * 1.7) * 3.5;
    tiltShell.style.transform = `translateY(${floatY.toFixed(2)}px) rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;
    cardEl.style.setProperty('--gx', `${curGx.toFixed(1)}%`);
    cardEl.style.setProperty('--gy', `${curGy.toFixed(1)}%`);
    cardEl.style.setProperty('--holo-pos', `${(curGx * 1.2 + curGy * 0.5).toFixed(1)}%`);
    artCanvas.style.transform =
      card.rarity !== 'N'
        ? `scale(1.06) translate(${(-curRy * 0.35).toFixed(2)}px, ${(curRx * 0.3).toFixed(2)}px)`
        : '';
    floorShadow.style.transform = `translateX(${(-curRy * 0.9).toFixed(1)}px) scale(${(1 - floatY * 0.012).toFixed(3)})`;

    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  if (options.showShare && handlers.onShareClick) {
    const shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'btn-secondary share-action-btn';
    shareBtn.innerHTML = `📤 ${dict.shareCard}`;
    shareBtn.addEventListener('click', () => handlers.onShareClick?.(card));
    stage.appendChild(shareBtn);
  }

  return stage;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
