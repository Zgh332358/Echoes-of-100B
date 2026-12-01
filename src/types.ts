export type Lang = 'zh' | 'en';

export interface BiText {
  zh: string;
  en: string;
}

export type Rarity = 'N' | 'R' | 'SR' | 'SSR' | 'UR';

export type StatKey = 'body' | 'mind' | 'joy' | 'fame' | 'luck' | 'looks';

export type EraId =
  | 'prehistoric'
  | 'bronze'
  | 'classical'
  | 'medieval'
  | 'early_modern'
  | 'industrial'
  | 'modern';

export type RegionId =
  | 'china'
  | 'india'
  | 'egypt'
  | 'mesopotamia'
  | 'greece'
  | 'italy'
  | 'france'
  | 'uk'
  | 'germany'
  | 'japan'
  | 'vietnam'
  | 'indonesia'
  | 'ethiopia'
  | 'west_africa'
  | 'americas'
  | 'slavic';

export type BiomeType =
  | 'temperate'
  | 'desert'
  | 'savanna'
  | 'tropical'
  | 'mediterranean'
  | 'highland'
  | 'steppe'
  | 'modern_city';

export type ArchStyle =
  | 'cave'
  | 'pyramid'
  | 'east_asia'
  | 'japan'
  | 'classical'
  | 'medieval_euro'
  | 'islamic'
  | 'stupa'
  | 'african_hut'
  | 'mesoamerica'
  | 'victorian'
  | 'modern';

export interface TalentDef {
  id: string;
  rarity: Rarity;
  name: BiText;
  desc: BiText;
  oneIn: number;
  statBias?: StatKey;
}

export interface TalentInstance {
  id: string;
  rank: number;
}

export interface LegendDef {
  id: string;
  no: number;
  rarity: Rarity;
  name: BiText;
  birthYear: number;
  birthDateLabel?: BiText;
  drawnAgeMonths: number;
  lifespanMonths: number;
  region: RegionId;
  era: EraId;
  polity: BiText;
  gender: 'M' | 'F';
  job: BiText;
  wish: BiText;
  stats: Record<StatKey, number>;
  talents: string[];
  continent: 'asia' | 'europe' | 'americas' | 'africa';
  prop: string;
  unranked?: boolean;
}

export interface CardRecord {
  id: string; // unique instance id (same as NO string for standard cards)
  no: number; // 1 .. 100_000_000_000
  seed: number; // 32-bit unsigned seed
  rarity: Rarity;
  score: number;
  isLegend: boolean;
  legendId?: string;
  nameZh: string;
  nameEn: string;
  birthYear: number; // negative = BC
  birthDateZh?: string;
  birthDateEn?: string;
  drawnYear: number;
  region: RegionId;
  era: EraId;
  polityZh: string;
  polityEn: string;
  gender: 'M' | 'F';
  jobId: string;
  jobZh: string;
  jobEn: string;
  drawnAgeMonths: number;
  lifespanMonths: number;
  wishZh: string;
  wishEn: string;
  stats: Record<StatKey, number>;
  talents: TalentInstance[];
  prop: string;
  specialMode?: 'namesake' | 'past_life';
  specialOwnerName?: string;
  isCustom?: boolean;
  unranked?: boolean;
  obtainedAt: number;
  packId: string;
}

export type PackCategory =
  | 'basic'
  | 'regional'
  | 'era'
  | 'rarity'
  | 'stat'
  | 'legends'
  | 'special';

export interface PackDef {
  id: string;
  name: BiText;
  subtitle: BiText;
  category: PackCategory;
  count: number; // 1, 3, 5, 10
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  icon: string;
  isRareType?: boolean;
  isGold?: boolean;
  regionFilter?: RegionId;
  eraFilter?: EraId;
  minRarity?: Rarity;
  guaranteedRarity?: Rarity;
  statBias?: StatKey;
  legendsOnly?: boolean;
  legendContinent?: 'asia' | 'europe' | 'americas' | 'africa';
  aiPool?: 'cn' | 'us' | 'both' | 'academic' | 'cn_academic';
  guaranteedLegendId?: string;
  exclusivePrivate?: boolean;
  specialPrompt?: 'namesake' | 'past_life';
}

export interface MarketShelfSlot {
  packId: string;
  claimed: boolean;
}

export interface TrophyDef {
  id: string;
  name: BiText;
  desc: (target: number, lang: Lang) => string;
  icon: string;
  tiers: number[];
  expRewards: number[];
  getValue: (state: SaveState) => number;
}

export interface SaveState {
  version: number;
  lang: Lang;
  soundEnabled: boolean;
  level: number;
  exp: number;
  pendingChests: number;
  totalOpened: number;
  basicPacks: number;
  inventory: Record<string, number>;
  cards: CardRecord[];
  favorites: string[];
  market: {
    milestoneLevel: number;
    basicCooldownEnd: number;
    shelfResetTime: number;
    shelf: MarketShelfSlot[];
  };
  gifts: {
    date: string;
    claimedToday: number;
  };
  streaks: {
    hotStreak: number;
    maxHotStreak: number;
    coldStreak: number;
    maxColdStreak: number;
    lastOpenDate: string;
    dailyStreak: number;
    maxDailyStreak: number;
  };
  stats: {
    packKindsOpened: string[];
    rarePackOpened: number;
    goldPackOpened: number;
    tenPackOpened: number;
    doubleSrPack: number;
    pastLives: number;
    namesakes: number;
    marketClaims: number;
    shares: number;
    giftsClaimed: number;
    nightOwl: number;
    earlyBird: number;
  };
  trophyTiers: Record<string, number>;
  customForgeUsed: number;
}
