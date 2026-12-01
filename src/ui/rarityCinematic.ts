import { Lang } from '../types';
import { t } from '../data/i18n';
import { sound } from '../engine/sound';

/**
 * Full-screen exclusive gacha reveal cinematic for SR, SSR, and UR pulls.
 * - SR: Violet resonance slashes + hexagonal crystal shatter
 * - SSR: Obsidian-gold rotating god-rays + diagonal starlight meteors + golden double shockwave
 * - UR: Cosmic nebula rainbow vortex + 6-beam supernova burst + holographic 100B crown seal
 * Click anywhere to skip immediately.
 */
export function playRarityCinematic(
  rarity: 'SR' | 'SSR' | 'UR',
  lang: Lang,
): Promise<void> {
  return new Promise((resolve) => {
    document.querySelector('.rarity-cinematic-overlay')?.remove();

    const dict = t(lang);
    const rCls = `cine-${rarity.toLowerCase()}`;
    const duration = rarity === 'UR' ? 1420 : rarity === 'SSR' ? 1120 : 820;

    sound.playRarityCinematic(rarity);

    const overlay = document.createElement('div');
    overlay.className = `rarity-cinematic-overlay ${rCls}`;

    // God-rays / vortex backdrop
    const rays = document.createElement('div');
    rays.className = `cine-rays ${rCls}`;
    overlay.appendChild(rays);

    // Sweeping light slashes (SR twin violet slashes, SSR meteor streaks, UR cosmic beams)
    const slashCount = rarity === 'UR' ? 6 : rarity === 'SSR' ? 5 : 3;
    for (let i = 0; i < slashCount; i++) {
      const slash = document.createElement('div');
      slash.className = `cine-slash ${rCls}`;
      slash.style.setProperty('--ang', `${-26 + i * (52 / Math.max(1, slashCount - 1))}deg`);
      slash.style.top = `${22 + (i * 56) / slashCount}%`;
      slash.style.animationDelay = `${(i * 0.055).toFixed(3)}s`;
      overlay.appendChild(slash);
    }

    // Concentric shockwave rings
    const ringCount = rarity === 'UR' ? 3 : rarity === 'SSR' ? 2 : 1;
    for (let i = 0; i < ringCount; i++) {
      const ring = document.createElement('div');
      ring.className = `cine-ring ${rCls}`;
      ring.style.animationDelay = `${(0.12 + i * 0.14).toFixed(2)}s`;
      overlay.appendChild(ring);
    }

    // Explosive particle shards
    const shardCount = rarity === 'UR' ? 34 : rarity === 'SSR' ? 24 : 16;
    for (let i = 0; i < shardCount; i++) {
      const shard = document.createElement('span');
      shard.className = `cine-shard ${rCls}`;
      const angle = (i / shardCount) * Math.PI * 2 + (i % 3) * 0.14;
      const dist = 140 + (i % 5) * 65;
      shard.style.setProperty('--sx', `${(Math.cos(angle) * dist).toFixed(0)}px`);
      shard.style.setProperty('--sy', `${(Math.sin(angle) * dist).toFixed(0)}px`);
      shard.style.setProperty('--sr', `${((i * 47) % 360)}deg`);
      shard.style.animationDelay = `${(0.14 + (i % 6) * 0.03).toFixed(2)}s`;
      overlay.appendChild(shard);
    }

    // Center crest emblem + banner text
    const bannerText =
      rarity === 'UR' ? dict.urBanner : rarity === 'SSR' ? dict.ssrBanner : dict.srBanner;
    const emblem = document.createElement('div');
    emblem.className = `cine-center ${rCls}`;
    emblem.innerHTML = `
      <div class="cine-badge-big">${rarity}</div>
      <div class="cine-tagline">${bannerText}</div>
    `;
    overlay.appendChild(emblem);

    const skipHint = document.createElement('div');
    skipHint.className = 'cine-skip-hint';
    skipHint.textContent = dict.skipCinematic;
    overlay.appendChild(skipHint);

    document.body.appendChild(overlay);

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      overlay.classList.add('cine-out');
      setTimeout(() => {
        overlay.remove();
        resolve();
      }, 220);
    };

    overlay.addEventListener('click', finish);
    const timer = window.setTimeout(finish, duration);
  });
}
