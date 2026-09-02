// ================= AURA ALL-PAGES EASTER EGG ENGINE =================
(function() {
  // 1. Inject Styles Automatically into any page
  const style = document.createElement('style');
  style.textContent = `
    #easter-egg-fx { position: fixed; inset: 0; pointer-events: none; z-index: 99999; }
    .fx-flash { animation: shadowFlash 0.6s ease-out; }
    @keyframes shadowFlash {
      0% { background: rgba(255, 30, 30, 0.4); backdrop-filter: invert(1); }
      50% { background: rgba(147, 51, 234, 0.3); backdrop-filter: hue-rotate(180deg); }
      100% { background: transparent; backdrop-filter: none; }
    }
    body.overdrive-mode { filter: contrast(1.15) hue-rotate(290deg); transition: filter 0.5s ease; }
    body.overdrive-mode h1, body.overdrive-mode h2, body.overdrive-mode h3 {
      text-shadow: 0 0 12px #ff2a2a, 0 0 25px rgba(255, 42, 42, 0.6);
    }
    body.manga-vision {
      --white: #00ffcc !important;
      --dim: #79ffe1 !important;
      --line: rgba(0, 255, 204, 0.3) !important;
    }
    .secret-modal {
      position: fixed; inset: 0; background: rgba(0, 0, 0, 0.88);
      backdrop-filter: blur(12px); z-index: 100000; display: none;
      align-items: center; justify-content: center; padding: 20px;
    }
    .secret-modal.active { display: flex; animation: modalPop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
    @keyframes modalPop { from { opacity: 0; transform: scale(0.92); } to { opacity: 1; transform: scale(1); } }
    .secret-modal-card {
      background: #0d0d10; border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 0 40px rgba(147, 51, 234, 0.25); max-width: 460px; width: 100%;
      padding: 32px 26px; text-align: center;
    }
    .secret-badge { font-size: 10px; letter-spacing: 4px; color: #ff3e3e; text-transform: uppercase; font-family: 'Cinzel', serif; font-weight: 700; margin-bottom: 12px; }
    .secret-modal-card h3 { font-family: 'Cinzel', serif; font-size: 20px; color: #fff; margin-bottom: 14px; letter-spacing: 1px; }
    .secret-modal-card p { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 16px; color: #9a9a94; line-height: 1.6; margin-bottom: 22px; }
    .secret-close-btn { background: #fff; color: #000; font-family: 'Cinzel', serif; border: none; padding: 10px 24px; font-size: 11px; font-weight: 700; letter-spacing: 2px; cursor: pointer; text-transform: uppercase; }
    .secret-close-btn:hover { background: #ff3e3e; color: #fff; }
    .secret-rune { position: fixed; bottom: 8px; right: 12px; font-size: 14px; color: rgba(255, 255, 255, 0.12); cursor: pointer; user-select: none; transition: all 0.4s ease; z-index: 10; }
    .secret-rune:hover { color: rgba(255, 62, 62, 0.8); text-shadow: 0 0 10px rgba(255, 62, 62, 0.8); transform: scale(1.2) rotate(15deg); }
    #afk-whisper {
      position: fixed; bottom: 40px; left: 50%; transform: translateX(-50%);
      background: rgba(0,0,0,0.85); border: 1px solid rgba(255,255,255,0.14);
      padding: 12px 24px; border-radius: 4px; color: #9a9a94;
      font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 16px;
      opacity: 0; pointer-events: none; transition: opacity 1s ease; z-index: 9999;
    }
    #afk-whisper.show { opacity: 1; }
  `;
  document.head.appendChild(style);

  // 2. Inject HTML Elements
  document.body.insertAdjacentHTML('beforeend', `
    <div id="easter-egg-fx"></div>
    <div class="secret-rune" id="secretRune" title="Ancient Seal">𓁿</div>
    <div id="afk-whisper">"The shadow watches when the realm goes silent..."</div>
    <div class="secret-modal" id="secretModal">
      <div class="secret-modal-card">
        <div class="secret-badge" id="modalBadge">Secret Lore Unlocked</div>
        <h3 id="modalTitle">The Forbidden Grimoire</h3>
        <p id="modalDesc">"Power is not given, it is forged in silence."</p>
        <button class="secret-close-btn" id="modalCloseBtn">Seal the Realm</button>
      </div>
    </div>
  `);

  // 3. Audio & Helpers
  const AuraEasterEggs = {
    playSound(type = 'bass') {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        if (type === 'bass') {
          osc.type = 'sine'; osc.frequency.setValueAtTime(130, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.8);
          gain.gain.setValueAtTime(0.4, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
          osc.start(); osc.stop(ctx.currentTime + 0.8);
        } else {
          osc.type = 'triangle'; osc.frequency.setValueAtTime(520, ctx.currentTime);
          gain.gain.setValueAtTime(0.2, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);
          osc.start(); osc.stop(ctx.currentTime + 1.2);
        }
      } catch(e) {}
    },
    triggerFlash() {
      const fx = document.getElementById('easter-egg-fx');
      fx.classList.add('fx-flash');
      this.playSound('bass');
      setTimeout(() => fx.classList.remove('fx-flash'), 600);
    },
    openModal(badge, title, text) {
      document.getElementById('modalBadge').textContent = badge;
      document.getElementById('modalTitle').textContent = title;
      document.getElementById('modalDesc').textContent = text;
      document.getElementById('secretModal').classList.add('active');
      this.playSound('bell');
    }
  };

  document.getElementById('modalCloseBtn').addEventListener('click', () => {
    document.getElementById('secretModal').classList.remove('active');
  });

  // Egg 1: Typing Trigger ('SHADOW' / 'AURA')
  let typedChars = '';
  window.addEventListener('keydown', (e) => {
    typedChars += e.key.toUpperCase();
    if (typedChars.length > 12) typedChars = typedChars.slice(-12);
    if (typedChars.endsWith('SHADOW')) {
      AuraEasterEggs.triggerFlash();
      AuraEasterEggs.openModal('Secret Code: SHADOW', 'Shadow Sovereign Awakening', 'You spoke the forbidden name. Aura recognizes your allegiance.');
      typedChars = '';
    } else if (typedChars.endsWith('AURA')) {
      AuraEasterEggs.triggerFlash();
      AuraEasterEggs.openModal('Secret Code: AURA', 'The First Monarch', 'Power is not given, it is forged in silence. Welcome to the core archives.');
      typedChars = '';
    }
  });

  // Egg 2: Konami Code
  const konamiSeq = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let konamiIdx = 0;
  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === konamiSeq[konamiIdx].toLowerCase()) {
      konamiIdx++;
      if (konamiIdx === konamiSeq.length) {
        document.body.classList.toggle('overdrive-mode');
        AuraEasterEggs.triggerFlash();
        AuraEasterEggs.openModal('Konami Code Activated', 'Blood Shadow Overdrive Mode', 'The entire website reality has shifted into Blood Crimson Mode.');
        konamiIdx = 0;
      }
    } else {
      konamiIdx = 0;
    }
  });

  // Egg 3: Ancient Rune
  let runeClicks = 0;
  document.getElementById('secretRune').addEventListener('click', () => {
    runeClicks++;
    AuraEasterEggs.playSound('bell');
    if (runeClicks >= 5) {
      AuraEasterEggs.triggerFlash();
      AuraEasterEggs.openModal('Runic Seal Shattered (5/5)', 'The Collector Archive', 'You broke the 5 seals! Use promo code [AURA10] for discounts on Chapter 1.');
      runeClicks = 0;
    }
  });

  // Egg 4: AFK Whisper (45s)
  let idleTimer;
  const whisper = document.getElementById('afk-whisper');
  function resetTimer() {
    whisper.classList.remove('show');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { whisper.classList.add('show'); }, 45000);
  }
  ['mousemove','scroll','keydown','touchstart'].forEach(evt => window.addEventListener(evt, resetTimer));
  resetTimer();
})();

