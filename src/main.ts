import './styles.css';
import { CardRecord, Rarity } from './types';
import { PACK_BY_ID } from './data/packs';
import { TOTAL_TROPHY_PIPS, TROPHIES } from './data/trophies';
import { t } from './data/i18n';
import { formatNo, RARITIES, rarityIndex } from './engine/generator';
import { drawPackCanvas } from './engine/packArt';
import { drawPixelScene } from './engine/pixelArt';
import { sound } from './engine/sound';
import {
  CUSTOM_FORGE_UNLOCK_LEVEL,
  getExpForLevel,
  getMarketBasicQty,
  getMarketShelfGrantQty,
  store,
} from './state/store';
import { openCustomCardForgeModal } from './ui/customCardModal';
import { buildFullCardElement, escapeHtml } from './ui/cardView';
import { playRarityCinematic } from './ui/rarityCinematic';
import { buildTenPullStage } from './ui/tenPullView';
import {
  openAboutModal,
  openDropRatesModal,
  openGiftsModal,
  openIdentityPackModal,
  openInteractiveChestModal,
  openLifespanRankModal,
  openShareModal,
  openStatRankModal,
  openTalentModal,
  showModal,
} from './ui/modals';

type TabId = 'home' | 'collection' | 'trophies' | 'market';

class App {
  private root: HTMLElement;
  private tab: TabId = 'home';
  private selectedPackId = 'basic_1';

  // Active pack opening session
  private revealDeck: CardRecord[] = [];
  private revealIndex = 0;
  private tenPullCards: CardRecord[] | null = null;
  private tenPullSource: 'basic10' | 'pack10' | 'batchAll' = 'basic10';
  private tenPullPackId = 'basic_1';
  private batchTitle: string | null = null;
  private isTearing = false;
  private trayScrollLeft = 0;

  // Collection view state
  private colFilter: 'all' | 'fav' = 'all';
  private colRarity: 'ALL' | Rarity = 'ALL';
  private colPage = 0;
  private inspectingCard: CardRecord | null = null;

  // Toast queue & view transition tracking
  private toastTimer: number | null = null;
  private prevExp = store.state.exp;
  private prevLevel = store.state.level;
  private lastViewKey = '';

  constructor(root: HTMLElement) {
    this.root = root;
    store.subscribe(() => {
      this.flushTrophyToasts();
      if (!this.isTearing) {
        this.render();
      }
    });
    window.setInterval(() => {
      const changed = store.tickTimers();
      if (!changed && this.tab === 'market') {
        this.updateMarketClockText();
      }
    }, 1000);
    this.render();
  }

  private getHighestRarity(cards: CardRecord[]): Rarity {
    let best: Rarity = 'N';
    for (const c of cards) {
      if (rarityIndex(c.rarity) > rarityIndex(best)) best = c.rarity;
    }
    return best;
  }

  private updateStudioBackdrop() {
    let activeRarity: Rarity | null = null;
    if (this.tab === 'home' && this.tenPullCards && this.tenPullCards.length > 0) {
      activeRarity = this.getHighestRarity(this.tenPullCards);
    } else if (this.tab === 'home' && this.revealDeck.length > 0) {
      activeRarity = this.revealDeck[this.revealIndex].rarity;
    } else if (this.tab === 'collection' && this.inspectingCard) {
      activeRarity = this.inspectingCard.rarity;
    }

    const body = document.body;
    body.classList.remove(
      'studio-mode',
      'studio-n',
      'studio-r',
      'studio-sr',
      'studio-ssr',
      'studio-ur',
    );
    if (activeRarity) {
      body.classList.add('studio-mode', `studio-${activeRarity.toLowerCase()}`);
    }
  }

  private flushTrophyToasts() {
    const next = store.popNotification();
    if (!next) return;
    const def = TROPHIES.find((tr) => tr.id === next.trophyId);
    if (!def) return;
    const lang = store.state.lang;
    this.showToast(
      def.name[lang],
      `${def.desc(next.tierTarget, lang)} · EXP +${next.expReward}`,
    );
  }

  private showToast(title: string, sub: string) {
    document.querySelector('.trophy-toast')?.remove();
    const el = document.createElement('div');
    el.className = 'trophy-toast';
    el.innerHTML = `
      <div class="toast-icon">🏆</div>
      <div class="toast-text">
        <strong>${escapeHtml(title)}</strong>
        <span>${escapeHtml(sub)}</span>
      </div>
    `;
    document.body.appendChild(el);
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      el.classList.add('fade-out');
      setTimeout(() => el.remove(), 350);
    }, 3200);
  }

  private ensureValidSelectedPack() {
    if (store.getPackCount(this.selectedPackId) > 0) return;
    if (store.state.basicPacks > 0) {
      this.selectedPackId = 'basic_1';
      return;
    }
    const firstSpecial = Object.keys(store.state.inventory).find(
      (id) => (store.state.inventory[id] || 0) > 0,
    );
    this.selectedPackId = firstSpecial || 'basic_1';
  }

  private render() {
    this.ensureValidSelectedPack();
    this.updateStudioBackdrop();
    const s = store.state;
    const lang = s.lang;
    const dict = t(lang);

    const leveledUp = s.level > this.prevLevel;
    const expIncreased = s.exp > this.prevExp || leveledUp;
    this.prevLevel = s.level;
    this.prevExp = s.exp;

    this.root.innerHTML = '';

    const isTenPullView = this.tab === 'home' && Boolean(this.tenPullCards);
    const shell = document.createElement('div');
    shell.className = `app-shell ${isTenPullView ? 'is-tenpull' : ''}`;

    // Top Header (z-index ensures Chest button is ALWAYS clickable)
    const header = document.createElement('header');
    header.className = 'app-header';
    const needExp = getExpForLevel(s.level);
    const filledSegs = Math.min(10, Math.round((s.exp / Math.max(1, needExp)) * 10));
    const segs = Array.from({ length: 10 }, (_, i) => {
      const filled = i < filledSegs;
      const pulse = expIncreased && i === filledSegs - 1 ? 'pulse' : '';
      return `<span class="exp-seg ${filled ? 'filled' : ''} ${pulse}"></span>`;
    }).join('');

    header.innerHTML = `
      <div class="header-top">
        <div class="brand-block">
          <h1 class="app-title">${dict.appTitle}</h1>
          <div class="app-sub">${dict.appSubtitle}</div>
        </div>
        <button type="button" class="chest-btn ${s.pendingChests > 0 ? 'has-chest' : ''}" id="chestBtn">
          <span class="chest-ico">🎁</span>
          <span>${dict.chest}</span>
          ${s.pendingChests > 0 ? `<span class="badge-dot">${s.pendingChests}</span>` : ''}
        </button>
      </div>
      <div class="level-row">
        <button type="button" class="lv-pill ${leveledUp ? 'lv-pop' : ''}" id="dropRateBtn">
          <strong>${dict.level} ${s.level}</strong>
          <span class="info-ico">i</span>
        </button>
        <div class="exp-bar" title="EXP ${s.exp}/${needExp}">${segs}</div>
        <span class="exp-num">${s.exp}/${needExp}</span>
      </div>
    `;

    header.querySelector('#dropRateBtn')?.addEventListener('click', () => {
      sound.playClick();
      openDropRatesModal(lang, s.level);
    });
    header.querySelector('#chestBtn')?.addEventListener('click', () => {
      sound.playClick();
      openInteractiveChestModal(lang);
    });

    shell.appendChild(header);

    // Main content viewport (animate entrance ONLY when switching views, not on in-place state updates)
    const viewKey =
      this.tab === 'home'
        ? this.tenPullCards
          ? 'home:ten'
          : this.revealDeck.length > 0
            ? `home:card:${this.revealIndex}`
            : 'home:pack'
        : this.tab === 'collection'
          ? this.inspectingCard
            ? `col:detail:${this.inspectingCard.id}`
            : `col:grid:${this.colFilter}:${this.colRarity}:${this.colPage}`
          : this.tab;
    const isNewView = viewKey !== this.lastViewKey;
    this.lastViewKey = viewKey;

    const main = document.createElement('main');
    main.className = `app-main ${isNewView ? 'view-enter' : ''}`;

    if (this.tab === 'home') {
      main.appendChild(this.renderHome());
    } else if (this.tab === 'collection') {
      main.appendChild(this.renderCollection(isNewView));
    } else if (this.tab === 'trophies') {
      main.appendChild(this.renderTrophies(isNewView));
    } else if (this.tab === 'market') {
      main.appendChild(this.renderMarket(isNewView));
    }

    shell.appendChild(main);

    // Bottom Floating Pill Navigation + Utility Footer
    const footerWrap = document.createElement('footer');
    footerWrap.className = 'app-footer';

    const marketBadge = store.getMarketUnclaimedCount();
    const marketLocked = s.level < 2;
    const giftsLocked = s.level < 4;

    const nav = document.createElement('nav');
    nav.className = 'pill-nav';
    nav.innerHTML = `
      <button type="button" class="nav-btn ${this.tab === 'home' ? 'active' : ''}" data-tab="home">
        <span>🏠</span><span>${dict.navHome}</span>
      </button>
      <button type="button" class="nav-btn ${this.tab === 'collection' ? 'active' : ''}" data-tab="collection">
        <span>🃏</span><span>${dict.navCollection}</span>
      </button>
      <button type="button" class="nav-btn ${this.tab === 'trophies' ? 'active' : ''}" data-tab="trophies">
        <span>🏆</span><span>${dict.navTrophies}</span>
      </button>
      <button type="button" class="nav-btn ${this.tab === 'market' ? 'active' : ''} ${marketLocked ? 'locked' : ''}" data-tab="market">
        <span>🏪</span><span>${dict.navMarket}</span>
        ${marketBadge > 0 ? `<span class="nav-badge">${marketBadge}</span>` : ''}
      </button>
    `;

    nav.querySelectorAll<HTMLButtonElement>('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTab = btn.dataset.tab as TabId;
        if (nextTab === 'market' && store.state.level < 2) {
          this.showToast(dict.navMarket, dict.marketLock);
          return;
        }
        sound.playClick();
        this.tab = nextTab;
        if (nextTab !== 'collection') this.inspectingCard = null;
        this.render();
      });
    });

    const customLocked = s.level < CUSTOM_FORGE_UNLOCK_LEVEL;
    const customRem = store.getCustomForgeRemaining();

    const util = document.createElement('div');
    util.className = 'util-bar';
    util.innerHTML = `
      <button type="button" class="util-pill" id="aboutBtn" title="${dict.about}">ⓘ</button>
      <button type="button" class="util-pill" id="langBtn">🌐 ${lang === 'zh' ? '简体中文' : 'English'}</button>
      <span class="opened-stat">${dict.openedPacks(s.totalOpened)}</span>
      <button type="button" class="util-pill ${customLocked ? 'locked' : customRem > 0 ? 'custom-ready' : ''}" id="customForgeBtn">
        ✨ ${dict.customForge}${customRem > 0 ? ` <span class="util-mini-badge">${customRem}</span>` : ''}
      </button>
      <button type="button" class="util-pill ${giftsLocked ? 'locked' : ''}" id="giftsBtn">🎁 ${dict.gifts}</button>
    `;

    util.querySelector('#aboutBtn')?.addEventListener('click', () => {
      sound.playClick();
      openAboutModal(lang, () => {
        this.revealDeck = [];
        this.tenPullCards = null;
        this.inspectingCard = null;
        this.tab = 'home';
        this.render();
      });
    });
    util.querySelector('#langBtn')?.addEventListener('click', () => {
      sound.playClick();
      store.setLang(lang === 'zh' ? 'en' : 'zh');
    });
    util.querySelector('#customForgeBtn')?.addEventListener('click', () => {
      if (store.state.level < CUSTOM_FORGE_UNLOCK_LEVEL) {
        this.showToast(dict.customForgeTitle, dict.customForgeLock(store.state.level));
        return;
      }
      sound.playClick();
      openCustomCardForgeModal(lang, (card) => {
        this.tab = 'collection';
        this.inspectingCard = card;
        this.render();
      });
    });
    util.querySelector('#giftsBtn')?.addEventListener('click', () => {
      if (store.state.level < 4) {
        this.showToast(dict.gifts, dict.giftsLock);
        return;
      }
      sound.playClick();
      openGiftsModal(lang, (card) => {
        this.tab = 'collection';
        this.inspectingCard = card;
        this.render();
      });
    });

    footerWrap.appendChild(nav);
    footerWrap.appendChild(util);
    shell.appendChild(footerWrap);

    this.root.appendChild(shell);
  }

  // ==================== HOME TAB ====================
  private renderHome(): HTMLElement {
    const lang = store.state.lang;
    const dict = t(lang);
    const wrap = document.createElement('div');
    wrap.className = 'home-view';

    // 1. Multi-card / 2x5 Ten-Pull & Batch Open-All Showcase View
    if (this.tenPullCards && this.tenPullCards.length > 0) {
      const canPullAgain =
        this.tenPullSource === 'batchAll'
          ? false
          : this.tenPullSource === 'pack10'
            ? store.getPackCount(this.tenPullPackId) > 0
            : store.state.basicPacks >= 10;

      const stageEl = buildTenPullStage(this.tenPullCards, lang, {
        canPullAgain,
        titleOverride: this.batchTitle ?? undefined,
        onInspectCard: (card) => this.openCardInspectModal(card),
        onPullAgain: () => {
          this.tenPullCards = null;
          this.batchTitle = null;
          if (this.tenPullSource === 'pack10' && store.getPackCount(this.tenPullPackId) > 0) {
            this.launchTenPullPack(this.tenPullPackId);
          } else if (store.state.basicPacks >= 10) {
            this.launchTenPullBasic();
          } else {
            this.render();
          }
        },
        onFinish: () => {
          this.tenPullCards = null;
          this.batchTitle = null;
          this.render();
        },
      });
      wrap.appendChild(stageEl);
      return wrap;
    }

    // 2. Single / 3-card / 5-card Reveal Stage
    if (this.revealDeck.length > 0) {
      const card = this.revealDeck[this.revealIndex];
      const total = this.revealDeck.length;
      const remaining = total - 1 - this.revealIndex;

      if (total > 1) {
        const progress = document.createElement('div');
        progress.className = 'deck-progress';
        progress.innerHTML = `
          <span class="deck-counter">${this.revealIndex + 1} / ${total}</span>
          <div class="deck-dots">
            ${this.revealDeck
              .map(
                (c, i) =>
                  `<span class="deck-dot ${i === this.revealIndex ? 'active' : ''} ${i < this.revealIndex ? 'seen' : ''} dot-${c.rarity.toLowerCase()}"></span>`,
              )
              .join('')}
          </div>
        `;
        wrap.appendChild(progress);
      }

      const cardEl = buildFullCardElement(
        card,
        lang,
        store.isFavorite(card.id),
        this.cardHandlers(),
        { animateEnter: true, remainingUnderneath: remaining },
      );
      wrap.appendChild(cardEl);

      const controls = document.createElement('div');
      controls.className = 'reveal-controls';
      const isLast = this.revealIndex >= total - 1;
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn-primary reveal-next-btn';
      nextBtn.textContent = isLast ? dict.nextPack : dict.nextCard;

      const advanceCard = () => {
        if (nextBtn.disabled) return;
        nextBtn.disabled = true;
        if (!isLast) {
          cardEl.classList.add('card-exit-flick');
          sound.playClick();
          setTimeout(async () => {
            this.revealIndex += 1;
            const nextCard = this.revealDeck[this.revealIndex];
            if (nextCard.rarity === 'SR' || nextCard.rarity === 'SSR' || nextCard.rarity === 'UR') {
              await playRarityCinematic(nextCard.rarity, store.state.lang);
            } else {
              sound.playCardReveal(nextCard.rarity);
            }
            this.render();
          }, 220);
        } else {
          cardEl.classList.add('card-exit-down');
          sound.playClick();
          setTimeout(() => {
            this.revealDeck = [];
            this.revealIndex = 0;
            this.render();
          }, 200);
        }
      };

      nextBtn.addEventListener('click', advanceCard);
      controls.appendChild(nextBtn);
      wrap.appendChild(controls);
      return wrap;
    }

    // 3. Active Foil Pack Stage
    const pack = PACK_BY_ID[this.selectedPackId] ?? PACK_BY_ID.basic_1;
    const qty = store.getPackCount(pack.id);

    const stage = document.createElement('div');
    stage.className = 'pack-stage';

    if (qty <= 0) {
      stage.innerHTML = `
        <div class="empty-pack-box">
          <div class="empty-pack-ico">📦</div>
          <h3>${dict.noPacksLeft}</h3>
          <button type="button" class="btn-primary" id="goMarketBtn">${dict.goToMarket}</button>
        </div>
      `;
      stage.querySelector('#goMarketBtn')?.addEventListener('click', () => {
        if (store.state.level < 2) {
          store.addPack('basic_1', 5);
          store.save();
        } else {
          this.tab = 'market';
          this.render();
        }
      });
    } else {
      const pileWrap = document.createElement('div');
      pileWrap.className = 'pack-pile-wrap';

      if (qty > 2) {
        const back2 = document.createElement('div');
        back2.className = 'pack-stack-ghost ghost-2';
        back2.style.background = pack.primaryColor;
        pileWrap.appendChild(back2);
      }
      if (qty > 1) {
        const back1 = document.createElement('div');
        back1.className = 'pack-stack-ghost ghost-1';
        back1.style.background = pack.secondaryColor;
        pileWrap.appendChild(back1);
      }

      const packHolder = document.createElement('div');
      packHolder.className = 'active-pack-holder';

      const foilGlint = document.createElement('div');
      foilGlint.className = 'pack-foil-glint';

      const sealTrack = document.createElement('div');
      sealTrack.className = 'seal-track';
      sealTrack.innerHTML = `
        <div class="seal-fill"></div>
        <div class="seal-handle">✂</div>
      `;

      const cv = document.createElement('canvas');
      cv.className = 'active-pack-canvas';
      drawPackCanvas(cv, pack, lang, 226, 318, 'full');

      const qtyBadge = document.createElement('div');
      qtyBadge.className = 'pack-qty-pill';
      qtyBadge.textContent = `×${qty}`;

      packHolder.appendChild(cv);
      packHolder.appendChild(foilGlint);
      packHolder.appendChild(sealTrack);
      packHolder.appendChild(qtyBadge);
      pileWrap.appendChild(packHolder);

      // Smooth 60fps spring-damped 3D hover tilt
      let pHover = false;
      let pTrx = 0, pTry = 0, pCrx = 0, pCry = 0;
      let pDragging = false;
      const pStart = performance.now();

      packHolder.addEventListener('pointermove', (e) => {
        if (pDragging || this.isTearing) return;
        pHover = true;
        const r = packHolder.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        pTrx = -ny * 9;
        pTry = nx * 11;
        foilGlint.style.setProperty('--pgx', `${((nx + 1) * 50).toFixed(1)}%`);
        foilGlint.style.setProperty('--pgy', `${((ny + 1) * 50).toFixed(1)}%`);
      });
      packHolder.addEventListener('pointerleave', () => {
        pHover = false;
      });

      const packTick = (now: number) => {
        if (!packHolder.isConnected || this.isTearing) return;
        if (!pDragging) {
          const dt = (now - pStart) * 0.001;
          if (!pHover) {
            pTry = Math.sin(dt * 1.2) * 3.5;
            pTrx = Math.cos(dt * 0.9) * 1.8;
          }
          const e = pHover ? 0.16 : 0.07;
          pCrx += (pTrx - pCrx) * e;
          pCry += (pTry - pCry) * e;
          const bobY = Math.sin(dt * 1.8) * 4;
          packHolder.style.transform = `translateY(${bobY.toFixed(2)}px) rotateX(${pCrx.toFixed(2)}deg) rotateY(${pCry.toFixed(2)}deg)`;
        }
        requestAnimationFrame(packTick);
      };
      requestAnimationFrame(packTick);

      const triggerOpen = () => {
        if (this.isTearing) return;
        if (pack.specialPrompt) {
          openIdentityPackModal(pack.specialPrompt, lang, (customName) => {
            this.performTearAndOpen(pileWrap, pack.id, customName);
          });
        } else {
          this.performTearAndOpen(pileWrap, pack.id);
        }
      };

      // Drag seal right OR tap pack
      let startX = 0;
      let moved = false;
      const fill = sealTrack.querySelector<HTMLDivElement>('.seal-fill')!;
      const handle = sealTrack.querySelector<HTMLDivElement>('.seal-handle')!;

      const onMove = (e: PointerEvent) => {
        if (!pDragging) return;
        const dx = Math.max(0, e.clientX - startX);
        if (dx > 8) moved = true;
        const maxDrag = Math.max(120, sealTrack.clientWidth - 28);
        const pct = Math.min(1, dx / maxDrag);
        fill.style.width = `${pct * 100}%`;
        handle.style.transform = `translateX(${dx}px)`;
        packHolder.style.transform = `rotateZ(${(pct * 4.2).toFixed(2)}deg) scale(${(1 + pct * 0.05).toFixed(3)})`;
        if (pct >= 0.74) {
          pDragging = false;
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          triggerOpen();
        }
      };
      const onUp = () => {
        if (!pDragging) return;
        pDragging = false;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        fill.style.width = '0%';
        handle.style.transform = 'translateX(0)';
      };

      sealTrack.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        pDragging = true;
        moved = false;
        startX = e.clientX;
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });

      packHolder.addEventListener('click', () => {
        if (moved) return;
        triggerOpen();
      });

      const sub = document.createElement('div');
      sub.className = 'pack-subtitle';
      sub.textContent = pack.subtitle[lang];

      const hint = document.createElement('div');
      hint.className = 'pack-hint';
      hint.textContent = dict.tapOrDrag;

      stage.appendChild(pileWrap);
      stage.appendChild(sub);
      stage.appendChild(hint);

      // Batch Open-All CTA (only for packs with < 10 cards per pack and qty >= 2; 10-card packs open natively as 2x5 Ten-Pull!)
      if (!pack.specialPrompt && pack.count < 10 && qty >= 2) {
        const ctaRow = document.createElement('div');
        ctaRow.className = 'pack-batch-cta-row';

        if (pack.id === 'basic_1' && qty > 10) {
          const tenBtn = document.createElement('button');
          tenBtn.type = 'button';
          tenBtn.className = 'tenpull-cta-btn';
          tenBtn.innerHTML = `
            <span class="ten-cta-main">✨ ${dict.tenPullBtn}</span>
            <span class="ten-cta-sub">${dict.tenPullSub}</span>
          `;
          tenBtn.addEventListener('click', () => {
            this.performTenPullWithRip(pileWrap, 'basic10');
          });
          ctaRow.appendChild(tenBtn);
        }

        const totalCards = qty * pack.count;
        const guaranteeR = pack.id === 'basic_1' && qty >= 10;
        const openAllBtn = document.createElement('button');
        openAllBtn.type = 'button';
        openAllBtn.className = `tenpull-cta-btn ${pack.id === 'basic_1' && qty > 10 ? 'open-all-alt' : ''}`;
        openAllBtn.innerHTML = `
          <span class="ten-cta-main">⚡ ${dict.openAllTypeBtn(qty)}</span>
          <span class="ten-cta-sub">${dict.openAllTypeSub(totalCards, guaranteeR)}</span>
        `;
        openAllBtn.addEventListener('click', () => {
          this.performOpenAllWithRip(pileWrap, pack.id);
        });
        ctaRow.appendChild(openAllBtn);

        stage.appendChild(ctaRow);
      }
    }

    wrap.appendChild(stage);

    // My Packs Horizontal Selector Tray
    const ownedIds: string[] = [];
    if (store.state.basicPacks > 0) ownedIds.push('basic_1');
    for (const [pid, cnt] of Object.entries(store.state.inventory)) {
      if (cnt > 0 && PACK_BY_ID[pid]) ownedIds.push(pid);
    }

    if (ownedIds.length > 0) {
      const trayWrap = document.createElement('div');
      trayWrap.className = 'pack-tray-section';
      trayWrap.innerHTML = `
        <div class="tray-header-row">
          <div class="tray-title">${dict.myPacks} (${ownedIds.length})</div>
          <div class="tray-arrows">
            <button type="button" class="tray-arrow-btn" id="trayPrevBtn" aria-label="Scroll left">‹</button>
            <button type="button" class="tray-arrow-btn" id="trayNextBtn" aria-label="Scroll right">›</button>
          </div>
        </div>
      `;

      const trayShell = document.createElement('div');
      trayShell.className = 'pack-tray-shell';

      const tray = document.createElement('div');
      tray.className = 'pack-tray';

      // Click-and-drag horizontal swipe + mouse wheel horizontal scroll (cleanly scoped listeners)
      let dragStartX = 0;
      let dragStartScroll = 0;
      let didDragTray = false;

      tray.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse') return;
        didDragTray = false;
        dragStartX = e.clientX;
        dragStartScroll = tray.scrollLeft;
        tray.classList.add('is-dragging');

        const onTrayMove = (ev: PointerEvent) => {
          const dx = ev.clientX - dragStartX;
          if (Math.abs(dx) > 6) didDragTray = true;
          if (didDragTray) {
            tray.scrollLeft = dragStartScroll - dx;
            this.trayScrollLeft = tray.scrollLeft;
          }
        };
        const onTrayUp = () => {
          tray.classList.remove('is-dragging');
          window.removeEventListener('pointermove', onTrayMove);
          window.removeEventListener('pointerup', onTrayUp);
        };
        window.addEventListener('pointermove', onTrayMove);
        window.addEventListener('pointerup', onTrayUp);
      });

      tray.addEventListener(
        'wheel',
        (e) => {
          if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
            e.preventDefault();
            tray.scrollLeft += e.deltaY * 1.1;
            this.trayScrollLeft = tray.scrollLeft;
          }
        },
        { passive: false },
      );

      const syncArrows = () => {
        this.trayScrollLeft = tray.scrollLeft;
        const prevBtn = trayWrap.querySelector<HTMLButtonElement>('#trayPrevBtn');
        const nextBtn = trayWrap.querySelector<HTMLButtonElement>('#trayNextBtn');
        const maxScroll = Math.max(0, tray.scrollWidth - tray.clientWidth);
        if (prevBtn) prevBtn.disabled = tray.scrollLeft <= 2;
        if (nextBtn) nextBtn.disabled = tray.scrollLeft >= maxScroll - 2;
      };
      tray.addEventListener('scroll', syncArrows);

      trayWrap.querySelector('#trayPrevBtn')?.addEventListener('click', () => {
        sound.playClick();
        tray.scrollBy({ left: -220, behavior: 'smooth' });
      });
      trayWrap.querySelector('#trayNextBtn')?.addEventListener('click', () => {
        sound.playClick();
        tray.scrollBy({ left: 220, behavior: 'smooth' });
      });

      for (const pid of ownedIds) {
        const pdef = PACK_BY_ID[pid];
        const count = store.getPackCount(pid);
        const item = document.createElement('button');
        item.type = 'button';
        item.className = `tray-pack-item ${pid === this.selectedPackId ? 'selected' : ''}`;
        const mini = document.createElement('canvas');
        drawPackCanvas(mini, pdef, lang, 64, 90, 'full');
        item.appendChild(mini);

        const badge = document.createElement('span');
        badge.className = 'tray-qty';
        badge.textContent = `×${count}`;
        item.appendChild(badge);

        const lbl = document.createElement('span');
        lbl.className = 'tray-name';
        lbl.textContent = pdef.name[lang];
        item.appendChild(lbl);

        item.addEventListener('click', (e) => {
          if (didDragTray) {
            e.preventDefault();
            didDragTray = false;
            return;
          }
          sound.playClick();
          this.trayScrollLeft = tray.scrollLeft;
          this.selectedPackId = pid;
          this.render();
        });
        tray.appendChild(item);
      }

      trayShell.appendChild(tray);
      trayWrap.appendChild(trayShell);
      wrap.appendChild(trayWrap);

      // Restore previous horizontal scroll position after mount & update arrow disabled states
      requestAnimationFrame(() => {
        tray.scrollLeft = this.trayScrollLeft;
        syncArrows();
      });
    }

    return wrap;
  }

  private renderRipVisual(pileWrap: HTMLElement, packId: string, bestRarity: Rarity) {
    const lang = store.state.lang;
    const pack = PACK_BY_ID[packId] ?? PACK_BY_ID.basic_1;
    const rCls = `rarity-${bestRarity.toLowerCase()}`;

    sound.playTear();

    pileWrap.innerHTML = '';
    const ripStage = document.createElement('div');
    ripStage.className = `rip-choreo ${rCls}`;

    const beam = document.createElement('div');
    beam.className = `rip-light-beam ${rCls}`;
    ripStage.appendChild(beam);

    const flash = document.createElement('div');
    flash.className = `rip-flash-ring ${rCls}`;
    ripStage.appendChild(flash);

    const bottomCv = document.createElement('canvas');
    bottomCv.className = 'rip-bottom-pouch';
    drawPackCanvas(bottomCv, pack, lang, 226, 318, 'bottom');
    ripStage.appendChild(bottomCv);

    const topCv = document.createElement('canvas');
    topCv.className = 'rip-top-strip';
    drawPackCanvas(topCv, pack, lang, 226, 318, 'top');
    ripStage.appendChild(topCv);

    for (let i = 0; i < 14; i++) {
      const p = document.createElement('span');
      p.className = `rip-particle ${rCls}`;
      p.style.left = `${14 + (i / 13) * 72}%`;
      p.style.setProperty('--tx', `${((i - 6.5) * 18).toFixed(0)}px`);
      p.style.setProperty('--ty', `${(-40 - (i % 4) * 26).toFixed(0)}px`);
      p.style.animationDelay = `${(i * 0.015).toFixed(3)}s`;
      ripStage.appendChild(p);
    }

    pileWrap.appendChild(ripStage);
  }

  private performTearAndOpen(pileWrap: HTMLElement, packId: string, customName?: string) {
    if (this.isTearing) return;
    this.isTearing = true;

    const cards = store.openPack(packId, customName);
    if (!cards || cards.length === 0) {
      this.isTearing = false;
      return;
    }

    const bestRarity = this.getHighestRarity(cards);
    this.renderRipVisual(pileWrap, packId, bestRarity);

    const isTenPack = cards.length === 10;

    setTimeout(async () => {
      if (isTenPack) {
        if (bestRarity === 'SR' || bestRarity === 'SSR' || bestRarity === 'UR') {
          await playRarityCinematic(bestRarity, store.state.lang);
        }
        const pdef = PACK_BY_ID[packId];
        this.isTearing = false;
        this.tenPullSource = 'pack10';
        this.tenPullPackId = packId;
        this.batchTitle = pdef ? `${pdef.name[store.state.lang]} (×10)` : null;
        this.tenPullCards = cards;
        this.render();
      } else {
        const firstRarity = cards[0].rarity;
        if (firstRarity === 'SR' || firstRarity === 'SSR' || firstRarity === 'UR') {
          await playRarityCinematic(firstRarity, store.state.lang);
        } else {
          sound.playCardReveal(firstRarity);
        }
        this.isTearing = false;
        this.revealDeck = cards;
        this.revealIndex = 0;
        this.render();
      }
    }, 480);
  }

  private performTenPullWithRip(pileWrap: HTMLElement, source: 'basic10') {
    if (this.isTearing) return;
    this.isTearing = true;

    const cards = store.openTenBasicPacks();
    if (!cards || cards.length === 0) {
      this.isTearing = false;
      return;
    }

    const bestRarity = this.getHighestRarity(cards);
    this.renderRipVisual(pileWrap, 'basic_1', bestRarity);

    setTimeout(async () => {
      if (bestRarity === 'SR' || bestRarity === 'SSR' || bestRarity === 'UR') {
        await playRarityCinematic(bestRarity, store.state.lang);
      }
      this.isTearing = false;
      this.tenPullSource = source;
      this.tenPullPackId = 'basic_1';
      this.batchTitle = null;
      this.tenPullCards = cards;
      this.render();
    }, 480);
  }

  private performOpenAllWithRip(pileWrap: HTMLElement, packId: string) {
    if (this.isTearing) return;
    this.isTearing = true;

    const res = store.openAllPacksOfType(packId);
    if (!res || res.cards.length === 0) {
      this.isTearing = false;
      return;
    }

    const { cards, openedPacks } = res;
    const pack = PACK_BY_ID[packId] ?? PACK_BY_ID.basic_1;
    const lang = store.state.lang;
    const dict = t(lang);
    const bestRarity = this.getHighestRarity(cards);
    this.renderRipVisual(pileWrap, packId, bestRarity);

    setTimeout(async () => {
      if (bestRarity === 'SR' || bestRarity === 'SSR' || bestRarity === 'UR') {
        await playRarityCinematic(bestRarity, store.state.lang);
      }
      this.isTearing = false;
      this.tenPullSource = 'batchAll';
      this.batchTitle = dict.openAllTitle(pack.name[lang], openedPacks, cards.length);
      this.tenPullCards = cards;
      this.render();
    }, 480);
  }

  private async launchTenPullBasic() {
    const cards = store.openTenBasicPacks();
    if (!cards || cards.length === 0) {
      this.render();
      return;
    }
    const bestRarity = this.getHighestRarity(cards);
    sound.playTear();
    if (bestRarity === 'SR' || bestRarity === 'SSR' || bestRarity === 'UR') {
      await playRarityCinematic(bestRarity, store.state.lang);
    }
    this.tenPullSource = 'basic10';
    this.tenPullPackId = 'basic_1';
    this.batchTitle = null;
    this.tenPullCards = cards;
    this.render();
  }

  private async launchTenPullPack(packId: string) {
    const cards = store.openPack(packId);
    if (!cards || cards.length === 0) {
      this.render();
      return;
    }
    const pdef = PACK_BY_ID[packId];
    const bestRarity = this.getHighestRarity(cards);
    sound.playTear();
    if (bestRarity === 'SR' || bestRarity === 'SSR' || bestRarity === 'UR') {
      await playRarityCinematic(bestRarity, store.state.lang);
    }
    this.tenPullSource = 'pack10';
    this.tenPullPackId = packId;
    this.batchTitle = pdef ? `${pdef.name[store.state.lang]} (×10)` : null;
    this.tenPullCards = cards;
    this.render();
  }

  private openCardInspectModal(card: CardRecord) {
    const lang = store.state.lang;
    const dict = t(lang);
    showModal((close) => {
      const wrap = document.createElement('div');
      wrap.className = 'inspect-modal-wrap';
      const fullCard = buildFullCardElement(
        card,
        lang,
        store.isFavorite(card.id),
        {
          ...this.cardHandlers(),
          onShareClick: (c) => openShareModal(c, lang),
        },
        { showShare: true },
      );
      wrap.appendChild(fullCard);
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn-ghost full-w';
      closeBtn.textContent = dict.close;
      closeBtn.addEventListener('click', close);
      wrap.appendChild(closeBtn);
      return wrap;
    });
  }

  // ==================== COLLECTION TAB ====================
  private renderCollection(animate = false): HTMLElement {
    const lang = store.state.lang;
    const dict = t(lang);
    const wrap = document.createElement('div');
    wrap.className = 'collection-view';

    if (this.inspectingCard) {
      const topRow = document.createElement('div');
      topRow.className = 'detail-top-bar';
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'btn-secondary studio-btn';
      backBtn.textContent = dict.backCollection;
      backBtn.addEventListener('click', () => {
        sound.playClick();
        this.inspectingCard = null;
        this.render();
      });
      topRow.appendChild(backBtn);
      wrap.appendChild(topRow);

      const fullCard = buildFullCardElement(
        this.inspectingCard,
        lang,
        store.isFavorite(this.inspectingCard.id),
        {
          ...this.cardHandlers(),
          onShareClick: (c) => openShareModal(c, lang),
        },
        { showShare: true },
      );
      wrap.appendChild(fullCard);
      return wrap;
    }

    const s = store.state;
    const header = document.createElement('div');
    header.className = 'section-header';
    header.innerHTML = `
      <h2>${dict.navCollection}</h2>
      <span class="section-sub">${dict.collectionStats(s.cards.length, s.favorites.length)}</span>
    `;
    wrap.appendChild(header);

    const filters = document.createElement('div');
    filters.className = 'filter-bar';
    filters.innerHTML = `
      <div class="seg-tabs">
        <button type="button" class="seg-btn ${this.colFilter === 'all' ? 'active' : ''}" data-f="all">${dict.filterAll}</button>
        <button type="button" class="seg-btn ${this.colFilter === 'fav' ? 'active' : ''}" data-f="fav">♥ ${dict.filterFav}</button>
      </div>
      <div class="rarity-pills-row">
        <button type="button" class="rf-btn ${this.colRarity === 'ALL' ? 'active' : ''}" data-r="ALL">${dict.filterAll}</button>
        ${RARITIES.map(
          (r) =>
            `<button type="button" class="rf-btn rf-${r.toLowerCase()} ${this.colRarity === r ? 'active' : ''}" data-r="${r}">${r}</button>`,
        ).join('')}
      </div>
    `;
    filters.querySelectorAll<HTMLButtonElement>('[data-f]').forEach((b) => {
      b.addEventListener('click', () => {
        sound.playClick();
        this.colFilter = b.dataset.f as 'all' | 'fav';
        this.colPage = 0;
        this.render();
      });
    });
    filters.querySelectorAll<HTMLButtonElement>('[data-r]').forEach((b) => {
      b.addEventListener('click', () => {
        sound.playClick();
        this.colRarity = b.dataset.r as 'ALL' | Rarity;
        this.colPage = 0;
        this.render();
      });
    });
    wrap.appendChild(filters);

    let list = s.cards;
    if (this.colFilter === 'fav') {
      list = list.filter((c) => store.isFavorite(c.id));
    }
    if (this.colRarity !== 'ALL') {
      list = list.filter((c) => c.rarity === this.colRarity);
    }

    const PAGE_SIZE = 20;
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (this.colPage >= totalPages) this.colPage = totalPages - 1;
    const pageSlice = list.slice(this.colPage * PAGE_SIZE, (this.colPage + 1) * PAGE_SIZE);

    if (pageSlice.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = dict.emptyCollection;
      wrap.appendChild(empty);
      return wrap;
    }

    const grid = document.createElement('div');
    grid.className = 'collection-grid';

    pageSlice.forEach((card, idx) => {
      const tile = document.createElement('div');
      tile.className = `col-tile tile-${card.rarity.toLowerCase()} ${animate ? 'stagger-item' : ''}`;
      if (animate) tile.style.animationDelay = `${Math.min(idx * 25, 300)}ms`;

      const cv = document.createElement('canvas');
      cv.className = 'col-thumb-canvas';
      drawPixelScene(cv, card);

      const fav = store.isFavorite(card.id);
      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.className = `tile-fav-btn ${fav ? 'is-fav' : ''}`;
      favBtn.textContent = fav ? '♥' : '♡';
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playClick();
        store.toggleFavorite(card.id);
      });

      const info = document.createElement('div');
      info.className = 'col-tile-info';
      const name = lang === 'zh' ? card.nameZh : card.nameEn;
      info.innerHTML = `
        <div class="tile-top-line">
          ${card.unranked ? `<span class="tile-no">${card.score}</span>` : `<span class="rarity-pill mini badge-${card.rarity.toLowerCase()}">${card.rarity} ${card.score}</span>`}
          <span class="tile-no">NO.${formatNo(card.no).slice(-6)}</span>
        </div>
        <div class="tile-name">${escapeHtml(name)}</div>
      `;

      tile.appendChild(cv);
      tile.appendChild(favBtn);
      tile.appendChild(info);

      tile.addEventListener('click', () => {
        sound.playClick();
        this.inspectingCard = card;
        this.render();
      });

      grid.appendChild(tile);
    });

    wrap.appendChild(grid);

    if (totalPages > 1) {
      const pager = document.createElement('div');
      pager.className = 'pager-row';
      pager.innerHTML = `
        <button type="button" class="btn-secondary" id="prevP" ${this.colPage <= 0 ? 'disabled' : ''}>${dict.prevPage}</button>
        <span>${this.colPage + 1} / ${totalPages}</span>
        <button type="button" class="btn-secondary" id="nextP" ${this.colPage >= totalPages - 1 ? 'disabled' : ''}>${dict.nextPage}</button>
      `;
      pager.querySelector('#prevP')?.addEventListener('click', () => {
        this.colPage = Math.max(0, this.colPage - 1);
        this.render();
      });
      pager.querySelector('#nextP')?.addEventListener('click', () => {
        this.colPage = Math.min(totalPages - 1, this.colPage + 1);
        this.render();
      });
      wrap.appendChild(pager);
    }

    return wrap;
  }

  // ==================== TROPHIES TAB ====================
  private renderTrophies(animate = false): HTMLElement {
    const lang = store.state.lang;
    const dict = t(lang);
    const wrap = document.createElement('div');
    wrap.className = 'trophies-view';

    const donePips = store.getUnlockedTrophyPipCount();
    const header = document.createElement('div');
    header.className = 'section-header';
    header.innerHTML = `
      <h2>${dict.trophiesTitle}</h2>
      <span class="section-sub">${dict.trophiesProgress(donePips, TOTAL_TROPHY_PIPS)}</span>
    `;
    wrap.appendChild(header);

    const grid = document.createElement('div');
    grid.className = 'trophies-grid';

    TROPHIES.forEach((tr, idx) => {
      const curVal = tr.getValue(store.state);
      const unlockedTier = store.state.trophyTiers[tr.id] || 0;
      const isMax = unlockedTier >= tr.tiers.length;
      const nextTarget = isMax ? tr.tiers[tr.tiers.length - 1] : tr.tiers[unlockedTier];
      const nextExp = isMax ? 0 : tr.expRewards[unlockedTier];

      const card = document.createElement('div');
      card.className = `trophy-card ${animate ? 'stagger-item' : ''} ${unlockedTier > 0 ? 'unlocked' : ''} ${isMax ? 'maxed' : ''}`;
      if (animate) card.style.animationDelay = `${Math.min(idx * 18, 280)}ms`;
      card.innerHTML = `
        <div class="tr-icon">${tr.icon}</div>
        <div class="tr-body">
          <div class="tr-head">
            <strong>${escapeHtml(tr.name[lang])}</strong>
            ${!isMax ? `<span class="tr-exp">+${nextExp} EXP</span>` : `<span class="tr-done">MAX</span>`}
          </div>
          <div class="tr-desc">${escapeHtml(tr.desc(nextTarget, lang))}</div>
          <div class="tr-foot">
            <div class="tr-pips">
              ${tr.tiers.map((_, i) => `<span class="pip ${i < unlockedTier ? 'lit' : ''}"></span>`).join('')}
            </div>
            <span class="tr-val">${Math.min(curVal, nextTarget)} / ${nextTarget}</span>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });

    wrap.appendChild(grid);
    return wrap;
  }

  // ==================== MARKET TAB ====================
  private renderMarket(animate = false): HTMLElement {
    const s = store.state;
    const lang = s.lang;
    const dict = t(lang);
    const wrap = document.createElement('div');
    wrap.className = 'market-view';

    const header = document.createElement('div');
    header.className = 'section-header';
    header.innerHTML = `<h2>${dict.marketTitle}</h2>`;
    wrap.appendChild(header);

    const canClaimMile = s.level >= s.market.milestoneLevel;
    const mileCard = document.createElement('div');
    mileCard.className = `market-banner golden-banner ${animate ? 'stagger-item' : ''}`;
    const mileCv = document.createElement('canvas');
    drawPackCanvas(mileCv, PACK_BY_ID.golden_legends_1, lang, 78, 110, 'full');
    mileCard.appendChild(mileCv);
    const mileInfo = document.createElement('div');
    mileInfo.className = 'banner-info';
    mileInfo.innerHTML = `
      <h3>${PACK_BY_ID.golden_legends_1.name[lang]} <span class="qty-inline">×2 + ${PACK_BY_ID.cn_ai_academic_2.name[lang]} ×2</span></h3>
      <p>${dict.freeAtLevel(s.market.milestoneLevel)}</p>
      <button type="button" class="banner-btn ${canClaimMile ? 'ready' : ''}" id="mileClaimBtn" ${canClaimMile ? '' : 'disabled'}>
        ${dict.freeClaim}
      </button>
    `;
    mileInfo.querySelector('#mileClaimBtn')?.addEventListener('click', () => {
      if (store.claimMarketMilestone()) sound.playChest();
    });
    mileCard.appendChild(mileInfo);
    wrap.appendChild(mileCard);

    const now = Date.now();
    const basicReady = now >= s.market.basicCooldownEnd;
    const basicCard = document.createElement('div');
    basicCard.className = `market-banner basic-banner ${animate ? 'stagger-item' : ''}`;
    if (animate) basicCard.style.animationDelay = '50ms';
    const basicCv = document.createElement('canvas');
    drawPackCanvas(basicCv, PACK_BY_ID.basic_1, lang, 78, 110, 'full');
    basicCard.appendChild(basicCv);
    const basicInfo = document.createElement('div');
    basicInfo.className = 'banner-info';
    basicInfo.innerHTML = `
      <h3>${PACK_BY_ID.basic_1.name[lang]} <span class="qty-inline">×${getMarketBasicQty(s.level)}</span></h3>
      <p class="clock-line" id="basicClock">${basicReady ? dict.freeClaim : `${dict.resetIn} ${formatCountdown(s.market.basicCooldownEnd - now)}`}</p>
      <button type="button" class="banner-btn dark ${basicReady ? 'ready' : ''}" id="basicClaimBtn" ${basicReady ? '' : 'disabled'}>
        ${basicReady ? dict.claim : dict.claimed}
      </button>
    `;
    basicInfo.querySelector('#basicClaimBtn')?.addEventListener('click', () => {
      if (store.claimMarketBasic()) sound.playClick();
    });
    basicCard.appendChild(basicInfo);
    wrap.appendChild(basicCard);

    const shelfHead = document.createElement('div');
    shelfHead.className = 'shelf-head';
    shelfHead.innerHTML = `<span>${dict.shelfResets}</span> <strong id="shelfClock">${formatCountdown(s.market.shelfResetTime - now)}</strong>`;
    wrap.appendChild(shelfHead);

    const shelfGrid = document.createElement('div');
    shelfGrid.className = 'shelf-grid';

    s.market.shelf.forEach((slot, idx) => {
      const pdef = PACK_BY_ID[slot.packId];
      if (!pdef) return;
      const tile = document.createElement('div');
      tile.className = `shelf-tile ${animate ? 'stagger-item' : ''} ${pdef.isRareType ? 'rare-tile' : ''} ${slot.claimed ? 'claimed' : ''}`;
      if (animate) tile.style.animationDelay = `${80 + idx * 40}ms`;
      const cv = document.createElement('canvas');
      drawPackCanvas(cv, pdef, lang, 92, 128, 'full');
      tile.appendChild(cv);

      const title = document.createElement('div');
      title.className = 'shelf-pack-name';
      const grantQty = getMarketShelfGrantQty(slot.packId, s.level);
      title.textContent = `${pdef.name[lang]} ×${grantQty}`;
      tile.appendChild(title);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shelf-claim-btn ${slot.claimed ? 'is-claimed' : ''}`;
      btn.disabled = slot.claimed;
      btn.textContent = slot.claimed ? dict.claimed : dict.claim;
      btn.addEventListener('click', () => {
        if (store.claimMarketShelf(idx)) sound.playClick();
      });
      tile.appendChild(btn);

      shelfGrid.appendChild(tile);
    });

    wrap.appendChild(shelfGrid);
    return wrap;
  }

  private updateMarketClockText() {
    const now = Date.now();
    const s = store.state;
    const dict = t(s.lang);
    const basicClock = document.getElementById('basicClock');
    const basicBtn = document.getElementById('basicClaimBtn') as HTMLButtonElement | null;
    if (basicClock) {
      if (now >= s.market.basicCooldownEnd) {
        // Re-render ONLY once on the exact transition from cooldown -> ready (fixes 1s flicker!)
        if (basicBtn && basicBtn.disabled) {
          this.render();
          return;
        }
      } else {
        basicClock.textContent = `${dict.resetIn} ${formatCountdown(s.market.basicCooldownEnd - now)}`;
      }
    }
    const shelfClock = document.getElementById('shelfClock');
    if (shelfClock) {
      shelfClock.textContent = formatCountdown(s.market.shelfResetTime - now);
    }
  }

  private cardHandlers() {
    const lang = store.state.lang;
    return {
      onToggleFavorite: (card: CardRecord) => {
        sound.playClick();
        store.toggleFavorite(card.id);
      },
      onLifespanClick: (card: CardRecord) => {
        sound.playClick();
        openLifespanRankModal(card, lang);
      },
      onStatClick: (card: CardRecord, key: Parameters<typeof openStatRankModal>[1]) => {
        sound.playClick();
        openStatRankModal(card, key, lang);
      },
      onTalentClick: (_card: CardRecord, talentId: string, rank: number) => {
        sound.playClick();
        openTalentModal(talentId, rank, lang);
      },
    };
  }
}

function formatCountdown(ms: number): string {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const appRoot = document.getElementById('app');
if (appRoot) {
  new App(appRoot);
}
