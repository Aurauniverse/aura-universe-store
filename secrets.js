// ================= AURA SHADOW RANK SYSTEM & EASTER EGG =================
(function () {
  // 1. All Rank Tiers Configuration
  const RANK_TIERS = [
    { grade: 'E-Rank', title: 'Void Wanderer', maxExp: 100, color: '#888888' },
    { grade: 'D-Rank', title: 'Shadow Disciple', maxExp: 250, color: '#4ade80' },
    { grade: 'C-Rank', title: 'Phantom Knight', maxExp: 500, color: '#60a5fa' },
    { grade: 'B-Rank', title: 'Eclipse Vanguard', maxExp: 900, color: '#c084fc' },
    { grade: 'A-Rank', title: 'Abyssal Commander', maxExp: 1500, color: '#f59e0b' },
    { grade: 'S-Rank', title: 'Shadow Sovereign', maxExp: 9999, color: '#ef4444' }
  ];

  // 2. Load or Initialize Player Rank State
  function getRankData() {
    const saved = localStorage.getItem('aura_shadow_rank');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return null;
  }

  function saveRankData(data) {
    localStorage.setItem('aura_shadow_rank', JSON.stringify(data));
  }

  // 3. Generate a Fresh Random Rank on First Unlock
  function createInitialRank() {
    // Random starting rank: Most get E or D, rare get C or B
    const rand = Math.random();
    let initialIndex = 0;
    if (rand > 0.90) initialIndex = 2; // C-Rank (10% chance)
    else if (rand > 0.50) initialIndex = 1; // D-Rank (40% chance)
    else initialIndex = 0; // E-Rank (50% chance)

    const randomId = Math.floor(1000 + Math.random() * 9000);

    const newProfile = {
      unlocked: true,
      shadowId: `AURA-#${randomId}`,
      tierIndex: initialIndex,
      currentExp: 20,
      totalVisits: 1,
      lastActive: Date.now()
    };

    saveRankData(newProfile);
    return newProfile;
  }

  // 4. XP Progression Engine (Dhire-dhire level up hoga)
  function progressRank() {
    let profile = getRankData();
    if (!profile || !profile.unlocked) return;

    // Gain XP per visit & time spent
    profile.totalVisits = (profile.totalVisits || 1) + 1;
    profile.currentExp += 15;

    const currentTier = RANK_TIERS[profile.tierIndex];
    if (profile.currentExp >= currentTier.maxExp && profile.tierIndex < RANK_TIERS.length - 1) {
      profile.tierIndex += 1;
      profile.currentExp = 0; // Level up to next rank
    }

    profile.lastActive = Date.now();
    saveRankData(profile);
    updateMenuUI();
  }

  // 5. Inject Dynamic Styles
  const style = document.createElement('style');
  style.textContent = `
    /* Secret Modal */
    .secret-modal {
      position: fixed; inset: 0; background: rgba(0, 0, 0, 0.92);
      backdrop-filter: blur(12px); z-index: 100000; display: none;
      align-items: center; justify-content: center; padding: 20px;
    }
    .secret-modal.active { display: flex; animation: modalPop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
    @keyframes modalPop { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
    
    .secret-modal-card {
      background: #0d0d11; border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 0 45px rgba(168, 85, 247, 0.25); max-width: 420px; width: 100%;
      padding: 30px 24px; text-align: center; border-radius: 2px;
    }
    .secret-modal-badge { font-family: 'Cinzel', serif; font-size: 10px; letter-spacing: 3px; color: #ff3e3e; text-transform: uppercase; margin-bottom: 8px; }
    .secret-modal-title { font-family: 'Cinzel', serif; font-size: 22px; color: #fff; margin-bottom: 6px; }
    .secret-modal-id { font-size: 12px; letter-spacing: 2px; color: #a1a1aa; margin-bottom: 18px; font-family: monospace; }
    .secret-modal-desc { font-family: 'Cormorant Garamond', serif; font-size: 16px; color: #d4d4d8; font-style: italic; line-height: 1.6; margin-bottom: 24px; }
    .secret-close-btn { background: #fff; color: #000; font-family: 'Cinzel', serif; border: none; padding: 10px 24px; font-size: 11px; font-weight: 700; letter-spacing: 2px; cursor: pointer; text-transform: uppercase; }

    /* Hidden Ancient Rune Trigger */
    .secret-rune {
      position: fixed; bottom: 8px; right: 12px; font-size: 14px;
      color: rgba(255, 255, 255, 0.12); cursor: pointer; user-select: none;
      transition: all 0.3s ease; z-index: 10;
    }
    .secret-rune:hover { color: #ff3e3e; transform: scale(1.2); }

    /* Screen Glitch Flash */
    #easter-egg-fx { position: fixed; inset: 0; pointer-events: none; z-index: 99999; }
    .fx-flash { animation: shadowFlash 0.6s ease-out; }
    @keyframes shadowFlash {
      0% { background: rgba(147, 51, 234, 0.4); filter: invert(1); }
      100% { background: transparent; filter: none; }
    }

    /* Hamburger Menu Rank Badge */
    .nav-rank-card {
      background: linear-gradient(145deg, #16161b, #0d0d10);
      border: 1px solid rgba(255, 255, 255, 0.12);
      padding: 14px 16px;
      margin-bottom: 20px;
      text-align: left;
      border-radius: 4px;
      display: none; /* Tab tak hidden jab tak unlock na ho */
    }
    .nav-rank-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
    .nav-rank-tag { font-family: 'Cinzel', serif; font-size: 9px; letter-spacing: 2px; text-transform: uppercase; color: #ff3e3e; }
    .nav-rank-id { font-size: 10px; color: #71717a; font-family: monospace; }
    .nav-rank-name { font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700; margin-bottom: 8px; letter-spacing: 0.5px; }
    .nav-exp-bar-bg { width: 100%; height: 4px; background: rgba(255, 255, 255, 0.08); border-radius: 2px; overflow: hidden; }
    .nav-exp-bar-fill { height: 100%; width: 0%; transition: width 0.5s ease; }
    .nav-exp-text { font-size: 9px; color: #71717a; margin-top: 5px; display: flex; justify-content: space-between; }
  `;
  document.head.appendChild(style);

  // 6. Inject HTML Elements
  document.body.insertAdjacentHTML('beforeend', `
    <div id="easter-egg-fx"></div>
    <div class="secret-rune" id="secretRune" title="Ancient Seal">𓁿</div>
    
    <div class="secret-modal" id="secretModal">
      <div class="secret-modal-card">
        <div class="secret-modal-badge">Shadow Awakening</div>
        <div class="secret-modal-title" id="modalRankTitle">E-Rank Void Wanderer</div>
        <div class="secret-modal-id" id="modalRankId">OPERATIVE ID: #0000</div>
        <div class="secret-modal-desc" id="modalRankDesc">
          "Your soul has resonated with the ancient shadow essence. Your classification has been recorded in the Shadow Vault. Check your menu drawer to view your rank progression."
        </div>
        <button class="secret-close-btn" id="modalCloseBtn">Accept Destiny</button>
      </div>
    </div>
  `);

  // 7. Inject Rank Card into Hamburger Menu (If Unlocked)
  function updateMenuUI() {
    const profile = getRankData();
    const navMenu = document.getElementById('navMenu') || document.querySelector('.nav-menu');
    if (!navMenu) return;

    let rankCard = document.getElementById('navRankCard');

    if (!profile || !profile.unlocked) {
      if (rankCard) rankCard.style.display = 'none';
      return;
    }

    const tier = RANK_TIERS[profile.tierIndex];
    const expPercent = Math.min(100, Math.round((profile.currentExp / tier.maxExp) * 100));

    if (!rankCard) {
      rankCard = document.createElement('div');
      rankCard.id = 'navRankCard';
      rankCard.className = 'nav-rank-card';

      // Insert right after close button inside menu
      const closeBtn = navMenu.querySelector('.nav-menu-close');
      if (closeBtn && closeBtn.nextSibling) {
        navMenu.insertBefore(rankCard, closeBtn.nextSibling);
      } else {
        navMenu.prepend(rankCard);
      }
    }

    rankCard.style.display = 'block';
    rankCard.innerHTML = `
      <div class="nav-rank-header">
        <span class="nav-rank-tag">${tier.grade}</span>
        <span class="nav-rank-id">${profile.shadowId}</span>
      </div>
      <div class="nav-rank-name" style="color: ${tier.color};">${tier.title}</div>
      <div class="nav-exp-bar-bg">
        <div class="nav-exp-bar-fill" style="width: ${expPercent}%; background: ${tier.color};"></div>
      </div>
      <div class="nav-exp-text">
        <span>Progression</span>
        <span>${profile.currentExp} / ${tier.maxExp} EXP</span>
      </div>
    `;
  }

  // 8. Trigger Unlock Function
  function triggerRankUnlock() {
    let profile = getRankData();
    let isFirstTime = false;

    if (!profile || !profile.unlocked) {
      profile = createInitialRank();
      isFirstTime = true;
    }

    const tier = RANK_TIERS[profile.tierIndex];

    // Screen Flash FX & Sound
    const fx = document.getElementById('easter-egg-fx');
    fx.classList.add('fx-flash');
    setTimeout(() => fx.classList.remove('fx-flash'), 600);

    // Populate Modal
    document.getElementById('modalRankTitle').textContent = `${tier.grade}: ${tier.title}`;
    document.getElementById('modalRankTitle').style.color = tier.color;
    document.getElementById('modalRankId').textContent = `OPERATIVE ID: ${profile.shadowId}`;
    
    if (!isFirstTime) {
      document.getElementById('modalRankDesc').textContent = 
        `"Welcome back, Operative. Your presence continues to gather shadow resonance. Current status: ${profile.currentExp} EXP accumulated."`;
    }

    document.getElementById('secretModal').classList.add('active');
    updateMenuUI();
  }

  // Close Modal
  document.getElementById('modalCloseBtn').addEventListener('click', () => {
    document.getElementById('secretModal').classList.remove('active');
  });

  // ----------------------------------------------------
  // EASTER EGG TRIGGERS
  // ----------------------------------------------------

  // 1. Typing 'SHADOW' or 'AURA' (Desktop)
  let typedBuffer = '';
  window.addEventListener('keydown', (e) => {
    typedBuffer += e.key.toUpperCase();
    if (typedBuffer.length > 10) typedBuffer = typedBuffer.slice(-10);
    if (typedBuffer.endsWith('SHADOW') || typedBuffer.endsWith('AURA')) {
      triggerRankUnlock();
      typedBuffer = '';
    }
  });

  // 2. 5 Taps on Ancient Rune '𓁿' (Mobile & Desktop)
  let runeCount = 0;
  const runeEl = document.getElementById('secretRune');
  runeEl.addEventListener('click', () => {
    runeCount++;
    runeEl.style.transform = `scale(${1 + runeCount * 0.15}) rotate(${runeCount * 25}deg)`;
    if (runeCount >= 5) {
      triggerRankUnlock();
      runeCount = 0;
      runeEl.style.transform = 'scale(1) rotate(0deg)';
    }
  });

  // Initialize on page load
  progressRank();
  updateMenuUI();

  // Give subtle bonus EXP every 45 seconds of staying on page
  setInterval(() => {
    const profile = getRankData();
    if (profile && profile.unlocked) {
      profile.currentExp += 5;
      const tier = RANK_TIERS[profile.tierIndex];
      if (profile.currentExp >= tier.maxExp && profile.tierIndex < RANK_TIERS.length - 1) {
        profile.tierIndex += 1;
        profile.currentExp = 0;
      }
      saveRankData(profile);
      updateMenuUI();
    }
  }, 45000);
})();
