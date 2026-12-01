import { CardRecord, Lang, SaveState } from '../types';
import {
  AI_PACK_IDS,
  AI_RICH_100B_PACK_IDS,
  CHEST_REWARD_POOL,
  MARKET_SHELF_POOL,
  PACK_BY_ID,
} from '../data/packs';
import { TROPHIES } from '../data/trophies';
import { DrawDedupeContext, openPackCards, RARITY_EXP, rarityIndex } from '../engine/generator';
import { PRNG, randomSeed32 } from '../engine/prng';
import { sound } from '../engine/sound';

const STORAGE_KEY = 'cards100b_save_v1';
export const EXP_PER_LEVEL = 8;
export const MARKET_BASIC_QTY = 6;
export const MARKET_SHELF_SIZE = 6;
export const BASIC_COOLDOWN_MS = 2 * 60 * 1000;
export const SHELF_RESET_MS = 5 * 60 * 1000;
export const MAX_DAILY_GIFTS = 3;
export const CUSTOM_FORGE_UNLOCK_LEVEL = 20;

/** Total custom card forge opportunities earned by level (Lv 20 = 1, Lv 30 = 2, Lv 40 = 3...) */
export function getEarnedCustomForges(level: number): number {
  if (level < CUSTOM_FORGE_UNLOCK_LEVEL) return 0;
  return 1 + Math.floor((level - CUSTOM_FORGE_UNLOCK_LEVEL) / 10);
}

/** Escalating Market Basic Pack quantity by player level (Lv 1: 6 -> Lv 10: 11 -> Lv 20: 16) */
export function getMarketBasicQty(level: number): number {
  return MARKET_BASIC_QTY + Math.min(10, Math.floor(level / 2));
}

/** Escalating Market Shelf pack grant quantity by pack type & player level */
export function getMarketShelfGrantQty(packId: string, level: number): number {
  const pdef = PACK_BY_ID[packId];
  const lvBonus = level >= 8 ? 1 : 0;
  return (pdef && pdef.count === 1 ? 3 : 2) + lvBonus;
}

/** Smooth EXP curve reduced by 1/3 (×2/3) so level-up chest rewards trigger 1.5× faster */
export function getExpForLevel(level: number): number {
  if (level <= 1) return 5;
  return Math.round(Math.min(200, 18 + (level - 1) * 20) * (2 / 3));
}

export interface TrophyNotification {
  trophyId: string;
  tierTarget: number;
  expReward: number;
}

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function rollShelf(): { packId: string; claimed: boolean }[] {
  const rng = new PRNG(randomSeed32());
  const picked: string[] = [];

  // Slot 1: ALWAYS feature China AI Research Pack (中国 AI 学术包) on every shelf!
  picked.push('cn_ai_academic_2');

  // Slots 2 & 3: 2 more distinct Dedicated AI Packs (China AI / AI Research / US AI / Global AI)
  const uniqueAi = Array.from(new Set(AI_PACK_IDS)).filter((id) => !picked.includes(id));
  for (let k = 0; k < 2 && uniqueAi.length > 0; k++) {
    const idx = rng.int(0, uniqueAi.length - 1);
    picked.push(uniqueAi.splice(idx, 1)[0]);
  }

  // Slots 4 & 5: 2 distinct AI-Rich 100B Packs (Modern / China / Americas / Genius / Gold / Legends)
  const richPool = AI_RICH_100B_PACK_IDS.filter((id) => !picked.includes(id));
  for (let k = 0; k < 2 && richPool.length > 0; k++) {
    const idx = rng.int(0, richPool.length - 1);
    picked.push(richPool.splice(idx, 1)[0]);
  }

  // Slot 6: 60% 4th AI Pack, else classic historical pack
  if (rng.next() < 0.6 && uniqueAi.length > 0) {
    picked.push(uniqueAi.splice(rng.int(0, uniqueAi.length - 1), 1)[0]);
  }
  const restPool = MARKET_SHELF_POOL.filter((id) => !picked.includes(id));
  while (picked.length < MARKET_SHELF_SIZE && restPool.length > 0) {
    const idx = rng.int(0, restPool.length - 1);
    picked.push(restPool.splice(idx, 1)[0]);
  }

  // Shuffle order so placement feels organic
  for (let i = picked.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }

  return picked.map((packId) => ({ packId, claimed: false }));
}

function createInitialState(): SaveState {
  const now = Date.now();
  return {
    version: 14,
    lang: 'zh',
    soundEnabled: true,
    level: 1,
    exp: 0,
    pendingChests: 0,
    totalOpened: 0,
    basicPacks: 10,
    inventory: {},
    cards: [],
    favorites: [],
    market: {
      milestoneLevel: 4,
      basicCooldownEnd: 0,
      shelfResetTime: now + SHELF_RESET_MS,
      shelf: rollShelf(),
    },
    gifts: {
      date: todayStr(),
      claimedToday: 0,
    },
    streaks: {
      hotStreak: 0,
      maxHotStreak: 0,
      coldStreak: 0,
      maxColdStreak: 0,
      lastOpenDate: '',
      dailyStreak: 0,
      maxDailyStreak: 0,
    },
    stats: {
      packKindsOpened: [],
      rarePackOpened: 0,
      goldPackOpened: 0,
      tenPackOpened: 0,
      doubleSrPack: 0,
      pastLives: 0,
      namesakes: 0,
      marketClaims: 0,
      shares: 0,
      giftsClaimed: 0,
      nightOwl: 0,
      earlyBird: 0,
    },
    trophyTiers: {},
    customForgeUsed: 0,
  };
}

class GameStore {
  public state: SaveState;
  private listeners = new Set<() => void>();
  public pendingNotifications: TrophyNotification[] = [];

  constructor() {
    this.state = this.load();
    sound.enabled = this.state.soundEnabled;
    this.tickTimers();
  }

  private load(): SaveState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw) as Partial<SaveState>;
      const base = createInitialState();
      const merged: SaveState = {
        ...base,
        ...parsed,
        market: { ...base.market, ...(parsed.market || {}) },
        gifts: { ...base.gifts, ...(parsed.gifts || {}) },
        streaks: { ...base.streaks, ...(parsed.streaks || {}) },
        stats: { ...base.stats, ...(parsed.stats || {}) },
      };
      // Migration v4 -> v5: refresh Market shelf with boosted (>=33.3%) AI packs
      if ((parsed.version || 1) < 5) {
        merged.market = {
          ...merged.market,
          shelf: rollShelf(),
          shelfResetTime: Date.now() + SHELF_RESET_MS,
        };
      }
      // Migration v7: remove engineering-test exclusive packs from default inventory
      if ((parsed.version || 1) < 7) {
        merged.version = 7;
        merged.inventory = { ...merged.inventory };
        delete merged.inventory.yinqi_exclusive_1;
        delete merged.inventory.ailing_exclusive_1;
        delete merged.inventory.tangfeihu_exclusive_1;
      }
      // Migration v7 -> v8: retire standalone AI pack shelf slots & refresh balanced Market shelf
      if ((parsed.version || 1) < 8) {
        merged.version = 8;
        merged.market = {
          ...merged.market,
          shelf: rollShelf(),
          shelfResetTime: Date.now() + SHELF_RESET_MS,
        };
      }
      // Migration v8 -> v9: 3-minute session economy tuning (3-slot shelf, Lv 5 milestone, progressive EXP)
      if ((parsed.version || 1) < 9) {
        merged.version = 9;
        merged.market = {
          ...merged.market,
          milestoneLevel:
            merged.level < 5 && merged.market.milestoneLevel === 10
              ? 5
              : merged.market.milestoneLevel,
          shelf: rollShelf(),
          shelfResetTime: Date.now() + SHELF_RESET_MS,
        };
      }
      // Migration v9 -> v10: refresh Market shelf immediately to showcase the expanded AI Pack lineup
      if ((parsed.version || 1) < 10) {
        merged.version = 10;
        merged.market = {
          ...merged.market,
          shelf: rollShelf(),
          shelfResetTime: Date.now() + SHELF_RESET_MS,
        };
      }
      // Migration v10 -> v11: expand shelf to 6 AI-rich slots with faster refresh
      if ((parsed.version || 1) < 11) {
        merged.version = 11;
        merged.market = {
          ...merged.market,
          shelf: rollShelf(),
          shelfResetTime: Date.now() + SHELF_RESET_MS,
        };
      }
      // Migration v11 -> v12: escalating level rewards, every-4-level milestone, & China AI Research guaranteed on shelf
      if ((parsed.version || 1) < 12) {
        merged.version = 12;
        const nextMile = Math.max(4, Math.ceil((merged.level + 0.1) / 4) * 4);
        merged.market = {
          ...merged.market,
          milestoneLevel: merged.level >= merged.market.milestoneLevel ? merged.market.milestoneLevel : Math.min(merged.market.milestoneLevel, nextMile),
          shelf: rollShelf(),
          shelfResetTime: Date.now() + SHELF_RESET_MS,
        };
      }
      // Migration v12 -> v13: EXP threshold reduced by 1/3 — immediately settle any overflow EXP into level-up chests!
      if ((parsed.version || 1) < 13) {
        merged.version = 13;
        while (merged.exp >= getExpForLevel(merged.level)) {
          merged.exp -= getExpForLevel(merged.level);
          merged.level += 1;
          merged.pendingChests += 1;
        }
      }
      // Migration v13 -> v14 + continuous hygiene: purge any existing duplicate nameZh cards from Collection!
      if ((parsed.version || 1) < 14) {
        merged.version = 14;
      }
      const favSet = new Set(merged.favorites);
      const bestByName = new Map<string, CardRecord>();
      const keepOrder: string[] = [];
      const rankCard = (c: CardRecord) =>
        (c.isCustom ? 10000 : 0) +
        (c.isLegend ? 1000 : 0) +
        rarityIndex(c.rarity) * 100 +
        (favSet.has(c.id) ? 50 : 0);

      for (const c of merged.cards) {
        if (c.legendId === 'cn_ai_ailing') {
          c.nameZh = '滕爱龄';
          c.nameEn = 'Teng Ailing';
        }
        const key = c.isCustom ? `__custom_${c.id}` : c.nameZh;
        const prev = bestByName.get(key);
        if (!prev) {
          bestByName.set(key, c);
          keepOrder.push(key);
        } else if (rankCard(c) > rankCard(prev)) {
          if (favSet.has(prev.id)) {
            favSet.delete(prev.id);
            favSet.add(c.id);
          }
          bestByName.set(key, c);
        }
      }
      merged.cards = keepOrder.map((k) => bestByName.get(k)!);
      const validIds = new Set(merged.cards.map((c) => c.id));
      merged.favorites = Array.from(favSet).filter((id) => validIds.has(id));
      return merged;
    } catch {
      return createInitialState();
    }
  }

  public save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Storage quota fallback
    }
    this.emit();
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    for (const fn of this.listeners) fn();
  }

  public setLang(lang: Lang) {
    this.state.lang = lang;
    this.save();
  }

  public toggleSound() {
    this.state.soundEnabled = !this.state.soundEnabled;
    sound.enabled = this.state.soundEnabled;
    this.save();
  }

  public resetAll() {
    this.state = createInitialState();
    sound.enabled = this.state.soundEnabled;
    this.save();
  }

  public tickTimers(): boolean {
    let changed = false;
    const now = Date.now();
    if (now >= this.state.market.shelfResetTime || this.state.market.shelf.length !== MARKET_SHELF_SIZE) {
      this.state.market.shelf = rollShelf();
      this.state.market.shelfResetTime = now + SHELF_RESET_MS;
      changed = true;
    }
    const today = todayStr();
    if (this.state.gifts.date !== today) {
      this.state.gifts.date = today;
      this.state.gifts.claimedToday = 0;
      changed = true;
    }
    if (changed) this.save();
    return changed;
  }

  public addExp(amount: number) {
    if (amount <= 0) return;
    this.state.exp += amount;
    while (this.state.exp >= getExpForLevel(this.state.level)) {
      this.state.exp -= getExpForLevel(this.state.level);
      this.state.level += 1;
      this.state.pendingChests += 1;
    }
  }

  public getPackCount(packId: string): number {
    if (packId === 'basic_1') return this.state.basicPacks;
    return this.state.inventory[packId] || 0;
  }

  public addPack(packId: string, qty = 1) {
    if (packId === 'basic_1') {
      this.state.basicPacks += qty;
    } else {
      this.state.inventory[packId] = (this.state.inventory[packId] || 0) + qty;
    }
  }

  public consumePack(packId: string): boolean {
    if (packId === 'basic_1') {
      if (this.state.basicPacks <= 0) return false;
      this.state.basicPacks -= 1;
      return true;
    }
    const cur = this.state.inventory[packId] || 0;
    if (cur <= 0) return false;
    if (cur === 1) delete this.state.inventory[packId];
    else this.state.inventory[packId] = cur - 1;
    return true;
  }

  private buildDedupeContext(): DrawDedupeContext {
    const ownedLegendIds = new Set<string>();
    const ownedNos = new Set<number>();
    const ownedNames = new Set<string>();
    for (const c of this.state.cards) {
      if (c.legendId) ownedLegendIds.add(c.legendId);
      ownedNos.add(c.no);
      ownedNames.add(c.nameZh);
    }
    return { ownedLegendIds, ownedNos, ownedNames };
  }

  public openPack(packId: string, customName?: string): CardRecord[] | null {
    if (!this.consumePack(packId)) return null;
    const pack = PACK_BY_ID[packId] ?? PACK_BY_ID.basic_1;
    const dedupe = this.buildDedupeContext();
    const drawn = openPackCards(packId, this.state.level, customName, dedupe);

    // Prepend newest cards
    for (const c of drawn) {
      this.state.cards.unshift(c);
      this.addExp(RARITY_EXP[c.rarity]);
    }

    this.state.totalOpened += 1;
    if (!this.state.stats.packKindsOpened.includes(packId)) {
      this.state.stats.packKindsOpened.push(packId);
    }
    if (pack.isRareType) this.state.stats.rarePackOpened += 1;
    if (pack.isGold) this.state.stats.goldPackOpened += 1;
    if (pack.count >= 10) this.state.stats.tenPackOpened += 1;
    if (pack.specialPrompt === 'past_life') this.state.stats.pastLives += 1;
    if (pack.specialPrompt === 'namesake') this.state.stats.namesakes += 1;

    const srPlusCount = drawn.filter((c) => rarityIndex(c.rarity) >= 2).length;
    if (srPlusCount >= 2) this.state.stats.doubleSrPack += 1;

    const hasRPlus = drawn.some((c) => rarityIndex(c.rarity) >= 1);
    if (hasRPlus) {
      this.state.streaks.hotStreak += 1;
      this.state.streaks.coldStreak = 0;
      if (this.state.streaks.hotStreak > this.state.streaks.maxHotStreak) {
        this.state.streaks.maxHotStreak = this.state.streaks.hotStreak;
      }
    } else {
      this.state.streaks.coldStreak += 1;
      this.state.streaks.hotStreak = 0;
      if (this.state.streaks.coldStreak > this.state.streaks.maxColdStreak) {
        this.state.streaks.maxColdStreak = this.state.streaks.coldStreak;
      }
    }

    const hour = new Date().getHours();
    if (hour >= 0 && hour < 5) this.state.stats.nightOwl += 1;
    if (hour >= 5 && hour < 8) this.state.stats.earlyBird += 1;

    this.evaluateTrophies();
    this.save();
    return drawn;
  }

  /**
   * Opens 10 Basic Packs simultaneously as a 2x5 Ten-Pull (guarantees at least 1 R+).
   */
  public openTenBasicPacks(): CardRecord[] | null {
    if (this.state.basicPacks < 10) return null;
    this.state.basicPacks -= 10;

    // Roll 9 standard basic pulls + 1 guaranteed R+ slot sharing ONE dedupe context
    const dedupe = this.buildDedupeContext();
    const drawn: CardRecord[] = [];
    for (let i = 0; i < 9; i++) {
      drawn.push(...openPackCards('basic_1', this.state.level, undefined, dedupe));
    }
    drawn.push(...openPackCards('basic_1', this.state.level, undefined, dedupe, 'R'));

    for (const c of drawn) {
      this.state.cards.unshift(c);
      this.addExp(RARITY_EXP[c.rarity]);
    }

    this.state.totalOpened += 10;
    this.state.stats.tenPackOpened += 1;
    if (!this.state.stats.packKindsOpened.includes('basic_1')) {
      this.state.stats.packKindsOpened.push('basic_1');
    }

    const srPlusCount = drawn.filter((c) => rarityIndex(c.rarity) >= 2).length;
    if (srPlusCount >= 2) this.state.stats.doubleSrPack += 1;

    this.state.streaks.hotStreak += 1;
    this.state.streaks.coldStreak = 0;
    if (this.state.streaks.hotStreak > this.state.streaks.maxHotStreak) {
      this.state.streaks.maxHotStreak = this.state.streaks.hotStreak;
    }

    const hour = new Date().getHours();
    if (hour >= 0 && hour < 5) this.state.stats.nightOwl += 1;
    if (hour >= 5 && hour < 8) this.state.stats.earlyBird += 1;

    this.evaluateTrophies();
    this.save();
    return drawn;
  }

  /**
   * Opens ALL remaining packs of the same type in one batch with a single shared anti-duplicate context.
   * For basic_1 with >= 10 packs, also guarantees at least one R+ card.
   */
  public openAllPacksOfType(packId: string): { cards: CardRecord[]; openedPacks: number } | null {
    const pack = PACK_BY_ID[packId] ?? PACK_BY_ID.basic_1;
    if (pack.specialPrompt || pack.count >= 10) return null;
    const qty = this.getPackCount(packId);
    if (qty < 2) return null;

    if (packId === 'basic_1') {
      this.state.basicPacks = 0;
    } else {
      delete this.state.inventory[packId];
    }

    const dedupe = this.buildDedupeContext();
    const drawn: CardRecord[] = [];
    for (let i = 0; i < qty; i++) {
      const guaranteeR = packId === 'basic_1' && qty >= 10 && i === qty - 1 ? 'R' : undefined;
      const batch = openPackCards(packId, this.state.level, undefined, dedupe, guaranteeR);
      drawn.push(...batch);
      const srPlusInPack = batch.filter((c) => rarityIndex(c.rarity) >= 2).length;
      if (srPlusInPack >= 2) this.state.stats.doubleSrPack += 1;
    }

    for (const c of drawn) {
      this.state.cards.unshift(c);
      this.addExp(RARITY_EXP[c.rarity]);
    }

    this.state.totalOpened += qty;
    if (!this.state.stats.packKindsOpened.includes(packId)) {
      this.state.stats.packKindsOpened.push(packId);
    }
    if (pack.isRareType) this.state.stats.rarePackOpened += qty;
    if (pack.isGold) this.state.stats.goldPackOpened += qty;
    if (drawn.length >= 10) this.state.stats.tenPackOpened += 1;

    const hasRPlus = drawn.some((c) => rarityIndex(c.rarity) >= 1);
    if (hasRPlus) {
      this.state.streaks.hotStreak += 1;
      this.state.streaks.coldStreak = 0;
      if (this.state.streaks.hotStreak > this.state.streaks.maxHotStreak) {
        this.state.streaks.maxHotStreak = this.state.streaks.hotStreak;
      }
    } else {
      this.state.streaks.coldStreak += 1;
      this.state.streaks.hotStreak = 0;
      if (this.state.streaks.coldStreak > this.state.streaks.maxColdStreak) {
        this.state.streaks.maxColdStreak = this.state.streaks.coldStreak;
      }
    }

    const hour = new Date().getHours();
    if (hour >= 0 && hour < 5) this.state.stats.nightOwl += 1;
    if (hour >= 5 && hour < 8) this.state.stats.earlyBird += 1;

    this.evaluateTrophies();
    this.save();
    return { cards: drawn, openedPacks: qty };
  }

  /**
   * Rolls rewards for `count` pending chests WITHOUT immediately mutating inventory
   * until the player finishes the chest animation and clicks "Claim Packs".
   */
  public rollChestRewards(count = 1): { actualCount: number; rewards: { packId: string; qty: number }[] } | null {
    const actualCount = Math.min(count, this.state.pendingChests);
    if (actualCount <= 0) return null;

    const rng = new PRNG(randomSeed32());
    const totals = new Map<string, number>();
    const add = (id: string, q: number) => totals.set(id, (totals.get(id) || 0) + q);

    const lvTier = Math.min(4, Math.floor(this.state.level / 3));

    for (let i = 0; i < actualCount; i++) {
      // Escalating chest rewards: grow continuously with player level!
      // Base: 3-4 Basic + 1 guaranteed China AI Research / AI Pack + 2 curated packs
      // Level Escalation (+lvTier): +lvTier extra Basic & +lvTier extra AI Packs every 3 levels!
      add('basic_1', rng.int(3, 4) + lvTier);
      add(rng.next() < 0.5 ? 'cn_ai_academic_2' : rng.pick(AI_PACK_IDS), 1);
      add(rng.pick(CHEST_REWARD_POOL), 1);
      add(rng.pick(CHEST_REWARD_POOL), 1);
      for (let b = 0; b < lvTier; b++) {
        add(rng.pick(AI_PACK_IDS), 1);
      }
    }

    const rewards = Array.from(totals.entries()).map(([packId, qty]) => ({ packId, qty }));
    return { actualCount, rewards };
  }

  public commitChestClaim(actualCount: number, rewards: { packId: string; qty: number }[]): boolean {
    if (actualCount <= 0 || this.state.pendingChests < actualCount) return false;
    this.state.pendingChests -= actualCount;
    for (const r of rewards) {
      this.addPack(r.packId, r.qty);
    }
    this.save();
    return true;
  }

  public toggleFavorite(cardId: string) {
    const idx = this.state.favorites.indexOf(cardId);
    if (idx >= 0) this.state.favorites.splice(idx, 1);
    else this.state.favorites.push(cardId);
    this.evaluateTrophies();
    this.save();
  }

  public isFavorite(cardId: string): boolean {
    return this.state.favorites.includes(cardId);
  }

  public claimMarketBasic(): boolean {
    const now = Date.now();
    if (now < this.state.market.basicCooldownEnd) return false;
    this.addPack('basic_1', getMarketBasicQty(this.state.level));
    this.state.market.basicCooldownEnd = now + BASIC_COOLDOWN_MS;
    this.state.stats.marketClaims += 1;
    this.evaluateTrophies();
    this.save();
    return true;
  }

  public claimMarketMilestone(): boolean {
    if (this.state.level < this.state.market.milestoneLevel) return false;
    // Escalating milestone reward every 4 levels: Golden Legends ×2 + China AI Research ×2!
    this.addPack('golden_legends_1', 2);
    this.addPack('cn_ai_academic_2', 2);
    this.state.market.milestoneLevel += 4;
    this.state.stats.marketClaims += 1;
    this.evaluateTrophies();
    this.save();
    return true;
  }

  public claimMarketShelf(index: number): boolean {
    const slot = this.state.market.shelf[index];
    if (!slot || slot.claimed) return false;
    slot.claimed = true;
    const grantQty = getMarketShelfGrantQty(slot.packId, this.state.level);
    this.addPack(slot.packId, grantQty);
    this.state.stats.marketClaims += 1;
    this.evaluateTrophies();
    this.save();
    return true;
  }

  public getMarketUnclaimedCount(): number {
    if (this.state.level < 2) return 0;
    let count = 0;
    const now = Date.now();
    if (now >= this.state.market.basicCooldownEnd) count += 1;
    if (this.state.level >= this.state.market.milestoneLevel) count += 1;
    for (const s of this.state.market.shelf) {
      if (!s.claimed) count += 1;
    }
    return count;
  }

  public recordShare() {
    this.state.stats.shares += 1;
    this.evaluateTrophies();
    this.save();
  }

  /**
   * Secret admin/private pack redemption (only grants private exclusive packs on exact hidden code).
   */
  public redeemSecretPackCode(rawCode: string): string | null {
    const code = rawCode.trim().toUpperCase();
    const secretMap: Record<string, string> = {
      'ECHO-YINQI-2026': 'yinqi_exclusive_1',
      'ECHO-AILING-UR': 'ailing_exclusive_1',
      'ECHO-TANG-FEIHU': 'tangfeihu_exclusive_1',
    };
    const packId = secretMap[code];
    if (!packId) return null;
    this.addPack(packId, 1);
    this.save();
    return packId;
  }

  public claimGiftCard(card: CardRecord): 'ok' | 'limit' | 'duplicate' {
    this.tickTimers();
    if (this.state.gifts.claimedToday >= MAX_DAILY_GIFTS) return 'limit';
    const exists = this.state.cards.some(
      (c) =>
        (card.isLegend && c.isLegend && c.legendId === card.legendId) ||
        (!card.isLegend && c.no === card.no && c.seed === card.seed),
    );
    if (exists) return 'duplicate';

    this.state.cards.unshift({ ...card, obtainedAt: Date.now(), packId: 'gift' });
    this.state.gifts.claimedToday += 1;
    this.state.stats.giftsClaimed += 1;
    this.addExp(RARITY_EXP[card.rarity]);
    this.evaluateTrophies();
    this.save();
    return 'ok';
  }

  public evaluateTrophies() {
    // Re-run in case trophy EXP triggers level trophy
    let unlockedAny = true;
    let guard = 0;
    while (unlockedAny && guard < 4) {
      unlockedAny = false;
      guard++;
      for (const trophy of TROPHIES) {
        const val = trophy.getValue(this.state);
        const curTier = this.state.trophyTiers[trophy.id] || 0;
        for (let i = curTier; i < trophy.tiers.length; i++) {
          if (val >= trophy.tiers[i]) {
            this.state.trophyTiers[trophy.id] = i + 1;
            const reward = trophy.expRewards[i] || 1;
            this.addExp(reward);
            this.pendingNotifications.push({
              trophyId: trophy.id,
              tierTarget: trophy.tiers[i],
              expReward: reward,
            });
            unlockedAny = true;
          } else {
            break;
          }
        }
      }
    }
  }

  public popNotification(): TrophyNotification | undefined {
    return this.pendingNotifications.shift();
  }

  public getCustomForgeRemaining(): number {
    return Math.max(0, getEarnedCustomForges(this.state.level) - (this.state.customForgeUsed || 0));
  }

  public getNextCustomForgeLevel(): number {
    if (this.state.level < CUSTOM_FORGE_UNLOCK_LEVEL) return CUSTOM_FORGE_UNLOCK_LEVEL;
    const earned = getEarnedCustomForges(this.state.level);
    return CUSTOM_FORGE_UNLOCK_LEVEL + earned * 10;
  }

  public forgeCustomCard(card: CardRecord): boolean {
    if (this.state.level < CUSTOM_FORGE_UNLOCK_LEVEL) return false;
    if (this.getCustomForgeRemaining() <= 0) return false;
    this.state.customForgeUsed = (this.state.customForgeUsed || 0) + 1;
    this.state.cards.unshift({ ...card, isCustom: true, obtainedAt: Date.now(), packId: 'custom_forge' });
    this.addExp(RARITY_EXP[card.rarity]);
    this.evaluateTrophies();
    this.save();
    return true;
  }

  public getUnlockedTrophyPipCount(): number {
    return Object.values(this.state.trophyTiers).reduce((a, b) => a + b, 0);
  }
}

export const store = new GameStore();
