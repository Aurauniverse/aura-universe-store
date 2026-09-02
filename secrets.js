// ================= AURA SHADOW RANK SYSTEM & EASTER EGG ENGINE =================
(function () {
  // 1. Rank Tiers Configuration
  const RANK_TIERS = [
    { grade: 'E-Rank', title: 'Void Wanderer', maxExp: 100, color: '#888888' },
    { grade: 'D-Rank', title: 'Shadow Disciple', maxExp: 250, color: '#4ade80' },
    { grade: 'C-Rank', title: 'Phantom Knight', maxExp: 500, color: '#60a5fa' },
    { grade: 'B-Rank', title: 'Eclipse Vanguard', maxExp: 900, color: '#c084fc' },
    { grade: 'A-Rank', title: 'Abyssal Commander', maxExp: 1500, color: '#f59e0b' },
    { grade: 'S-Rank', title: 'Shadow Sovereign', maxExp: 9999, color: '#ef4444' }
  ];

  // 2. Storage Engine (Local persistence)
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

  // 3. Random Initial Rank Generator
  function createInitialRank() {
    const rand = Math.random();
    let initialIndex = 0;
    if (rand > 0.90) initialIndex = 2;      // 10% Chance: C-Rank
    else if (rand > 0.50) initialIndex = 1; // 40% Chance: D-Rank
    else initialIndex = 0;                  // 50% Chance: E-Rank

    const randomId = Math.floor(1000 + Math.random() * 9000);

    const newProfile = {
      unlocked: true,
      shadowId: `AURA-#${randomId}`,
      tierIndex: initialIndex,
      currentExp: 25,
      totalVisits: 1,
      lastActive: Date.now()
    };

    saveRankData(newProfile);
    return newProfile;
  }

  // 4. XP Progression Logic
  function progressRank() {
    let profile = getRankData();
    if (!profile || !profile.unlocked) return;

    profile.totalVisits = (profile.totalVisits || 1) + 1;
    profile.currentExp += 15;

    const currentTier = RANK_TIERS[profile.tierIndex];
    if (profile.currentExp >= currentTier.maxExp && profile.tierIndex < RANK_TIERS.length - 1) {
      profile.tierIndex += 1;
      profile.currentExp = 0;
    }

    profile.lastActive = Date.now();
    saveRankData(profile);
    updateMenuUI();
  }

  // 5. Synthesized Audio Engine (Web Audio API - Zero External Files)
  const AuraAudio = {
    // Subtle bell for clicks
    playTapChime() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5 Note
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } catch (e) {}
    },

    // Heavy Cinematic Awakening Sound (Bass Drop + Chimes + Distortion Sweep)
    playAwakeningSound() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();

        // Layer 1: Sub-Bass Impact
        const bassOsc = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(180, ctx.currentTime);
        bassOsc.frequency.exponentialRampToValueAtTime(32, ctx.currentTime + 1.2);
        bassGain.gain.setValueAtTime(0.65, ctx.currentTime);
        bassGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
        bassOsc.connect(bassGain);
        bassGain.connect(ctx.destination);
        bassOsc.start();
        bassOsc.stop(ctx.currentTime + 1.2);

        // Layer 2: Anime Chime Arpeggio
        const notes = [440, 659.25, 880, 1174.66]; // A4, E5, A5, D6
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + (idx * 0.07));
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.setValueAtTime(0.25, ctx.currentTime + (idx * 0.07));
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (idx * 0.07) + 1.6);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + (idx * 0.07));
          osc.stop(ctx.currentTime + (idx * 0.07) + 1.6);
        });

        // Layer 3: Dark Energy Distortion Sweep
        const sweepOsc = ctx.createOscillator();
        const sweepGain = ctx.createGain();
        sweepOsc.type = 'sawtooth';
        sweepOsc.frequency.setValueAtTime(120, ctx.currentTime);
        sweepOsc.frequency.exponentialRampToValueAtTime(700, ctx.currentTime + 0.4);
        sweepGain.gain.setValueAtTime(0.08, ctx.currentTime);
        sweepGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
        sweepOsc.connect(sweepGain);
        sweepGain.connect(ctx.destination);
        sweepOsc.start();
        sweepOsc.stop(ctx.currentTime + 0.5);
      } catch (e) {
        console.log("Audio permission needed:", e);
      }
    }
  };

  // 6. Dynamic CSS Styles
  const style = document.createElement('style');
  style.textContent = `
    /* Secret Awakening Modal */
    .secret-modal {
      position: fixed; inset: 0; background: rgba(0, 0, 0, 0.92);
      backdrop-filter: blur(14px); z-index: 100000; display: none;
      align-items: center; justify-content: center; padding: 20px;
    }
    .secret-modal.active { display: flex; animation: modalPop 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
    @keyframes modalPop { from { opacity: 0; transform: scale(0.88); } to { opacity: 1; transform: scale(1); } }
    
    .secret-modal-card {
      background: #0d0d11; border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 0 50px rgba(168, 85, 247, 0.25), inset 0 0 20px rgba(0,0,0,0.8);
      max-width: 420px; width: 100%; padding: 32px 24px; text-align: center; border-radius: 2px;
    }
    .secret-modal-badge { font-family: 'Cinzel', serif; font-size: 10px; letter-spacing: 3px; color: #ff3e3e; text-transform: uppercase; margin-bottom: 8px; font-weight: 700; }
    .secret-modal-title { font-family: 'Cinzel', serif; font-size: 22px; color: #fff; margin-bottom: 6px; font-weight: 700; }
    .secret-modal-id { font-size: 12px; letter-spacing: 2px; color: #a1a1aa; margin-bottom: 18px; font-family: monospace; }
    .secret-modal-desc { font-family: 'Cormorant Garamond', serif; font-size: 16px; color: #d4d4d8; font-style: italic; line-height: 1.6; margin-bottom: 24px; }
    .secret-close-btn { background: #fff; color: #000; font-family: 'Cinzel', serif; border: none; padding: 11px 26px; font-size: 11px; font-weight: 700; letter-spacing: 2px; cursor: pointer; text-transform: uppercase; transition: all 0.2s ease; }
    .secret-close-btn:hover { background: #ff3e3e; color: #fff; }

    /* Hidden Ancient Rune Trigger */
    .secret-rune {
      position: fixed; bottom: 8px; right: 12px; font-size: 14px;
      color: rgba(255, 255, 255, 0.12); cursor: pointer; user-select: none;
      transition: all 0.3s ease; z-index: 10;
    }
    .secret-rune:hover { color: #ff3e3e; transform: scale(1.25); text-shadow: 0 0 10px rgba(255, 62, 62, 0.8); }

    /* Screen Glitch Flash */
    #easter-egg-fx { position: fixed; inset: 0; pointer-events: none; z-index: 99999; }
    .fx-flash { animation: shadowFlash 0.65s ease-out; }
    @keyframes shadowFlash {
      0% { background: rgba(147, 51, 234, 0.45); filter: invert(1); }
      50% { background: rgba(255, 30, 30, 0.25); filter: hue-rotate(180deg); }
      100% { background: transparent; filter: none; }
    }

    /* Hamburger Menu Rank Card */
    .nav-rank-card {
      background: linear-gradient(145deg, #16161b, #0d0d10);
      border: 1px solid rgba(255, 255, 255, 0.12);
      padding: 14px 16px;
      margin-bottom: 20px;
      text-align: left;
      border-radius: 4px;
      display: none;
    }
    .nav-rank-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
    .nav-rank-tag { font-family: 'Cinzel', serif; font-size: 9px; letter-spacing: 2px; text-transform: uppercase; color: #ff3e3e; font-weight: 700; }
    .nav-rank-id { font-size: 10px; color: #71717a; font-family: monospace; }
    .nav-rank-name { font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700; margin-bottom: 8px; letter-spacing: 0.5px; }
    .nav-exp-bar-bg { width: 100%; height: 4px; background: rgba(255, 255, 255, 0.08); border-radius: 2px; overflow: hidden; }
    .nav-exp-bar-fill { height: 100%; width: 0%; transition: width 0.5s ease; }
    .nav-exp-text { font-size: 9px; color: #71717a; margin-top: 5px; display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; }
  `;
  document.head.appendChild(style);

  // 7. Inject DOM Elements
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

  // 8. Update Hamburger Menu UI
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

  // 9. Trigger Rank Unlock Sequence
  function triggerRankUnlock() {
    let profile = getRankData();
    let isFirstTime = false;

    if (!profile || !profile.unlocked) {
      profile = createInitialRank();
      isFirstTime = true;
    }

    // Play Layered Cinematic SFX
    AuraAudio.playAwakeningSound();

    const tier = RANK_TIERS[profile.tierIndex];

    // Screen Flash FX
    const fx = document.getElementById('easter-egg-fx');
    fx.classList.add('fx-flash');
    setTimeout(() => fx.classList.remove('fx-flash'), 650);

    // Modal Content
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

  // Close Modal Handler
  document.getElementById('modalCloseBtn').addEventListener('click', () => {
    document.getElementById('secretModal').classList.remove('active');
  });

  // ----------------------------------------------------
  // EVENT LISTENERS & TRIGGERS
  // ----------------------------------------------------

  // Trigger 1: Keyboard Typing ('SHADOW' or 'AURA')
  let typedBuffer = '';
  window.addEventListener('keydown', (e) => {
    typedBuffer += e.key.toUpperCase();
    if (typedBuffer.length > 10) typedBuffer = typedBuffer.slice(-10);
    if (typedBuffer.endsWith('SHADOW') || typedBuffer.endsWith('AURA')) {
      triggerRankUnlock();
      typedBuffer = '';
    }
  });

  // Trigger 2: 5 Taps on Rune '𓁿' (Mobile & Desktop)
  let runeCount = 0;
  const runeEl = document.getElementById('secretRune');
  runeEl.addEventListener('click', () => {
    runeCount++;
    AuraAudio.playTapChime();
    runeEl.style.transform = `scale(${1 + runeCount * 0.15}) rotate(${runeCount * 25}deg)`;
    
    if (runeCount >= 5) {
      triggerRankUnlock();
      runeCount = 0;
      runeEl.style.transform = 'scale(1) rotate(0deg)';
    }
  });

  // Run on page load
  progressRank();
  updateMenuUI();

  // Passive EXP generation (Every 45s while browsing)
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
