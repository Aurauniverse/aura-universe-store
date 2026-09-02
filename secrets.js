// ================= AURA SHADOW REALM: BULLETPROOF ENGINE =================
(function () {
  function initAuraEngine() {
    // Agar pehle se load ho chuka hai toh double insert na ho
    if (document.getElementById('vaultModal')) return;

    // 1. Synthesized Web Audio API Engine
    const AuraSFX = {
      ctx: null,
      getAudioCtx() {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
        return this.ctx;
      },

      slash() {
        try {
          const ctx = this.getAudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(1400, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.18);
          gain.gain.setValueAtTime(0.4, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.18);
        } catch (e) {}
      },

      lightning() {
        try {
          const ctx = this.getAudioCtx();
          const bufferSize = ctx.sampleRate * 0.3;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.08));
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.5, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
          noise.connect(gain);
          gain.connect(ctx.destination);
          noise.start();
        } catch (e) {}
      },

      auraBurst() {
        try {
          const ctx = this.getAudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(200, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(32, ctx.currentTime + 1.2);
          gain.gain.setValueAtTime(0.7, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 1.2);
        } catch (e) {}
      },

      heartbeat() {
        try {
          const ctx = this.getAudioCtx();
          [0, 0.22].forEach(delay => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(80, ctx.currentTime + delay);
            osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + delay + 0.16);
            gain.gain.setValueAtTime(0.6, ctx.currentTime + delay);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.16);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + delay);
            osc.stop(ctx.currentTime + delay + 0.16);
          });
        } catch (e) {}
      },

      shatter() {
        try {
          const ctx = this.getAudioCtx();
          const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + (idx * 0.05));
            gain.gain.setValueAtTime(0.2, ctx.currentTime + (idx * 0.05));
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (idx * 0.05) + 1.2);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + (idx * 0.05));
            osc.stop(ctx.currentTime + (idx * 0.05) + 1.2);
          });
        } catch (e) {}
      },

      tap() {
        try {
          const ctx = this.getAudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(600, ctx.currentTime);
          gain.gain.setValueAtTime(0.12, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.1);
        } catch (e) {}
      }
    };

    // 2. Non-Repeating Scenarios
    const SCENARIO_POOL = [
      {
        id: 1,
        title: "The Throne of Obsidian",
        desc: "You awaken in a pitch-black throne room surrounded by thousand kneeling shadow knights. A colossal sovereign points an obsidian blade toward your chest.",
        choices: [
          { text: "⚔️ Draw your weapon and parry the blade", sfx: 'slash', result: "Your steel clashes with the obsidian blade! The sovereign pauses and whispers: 'The bloodline has indeed survived.'" },
          { text: "🌌 Reach out and absorb the dark aura", sfx: 'auraBurst', result: "Dark tendrils enter your veins. Your eyes turn pitch black. You have awakened the First Shadow Vessel." },
          { text: "👁️ Stare directly into the monarch's eyes in silence", sfx: 'heartbeat', result: "Silence echoes across the throne room. The shadow knights bow their heads lower in pure reverence." }
        ]
      },
      {
        id: 2,
        title: "The Eclipse Gate",
        desc: "A massive fracture tears open the night sky above the ruined academy. Violet lightning surges from within the void gate.",
        choices: [
          { text: "⚡ Channel the purple lightning into your hands", sfx: 'lightning', result: "Lightning surges through your core. You learn the forbidden art: 'Thunder of the Abyss'." },
          { text: "🔮 Cast a runic barrier to seal the fracture", sfx: 'shatter', result: "The ancient rune glows brightly. The gate stabilizes, leaving a dark crystal in your palm." },
          { text: "⚔️ Step into the gate alone", sfx: 'auraBurst', result: "The mortal realm fades away. You cross the boundary into Chapter 2 territory." }
        ]
      },
      {
        id: 3,
        title: "The Slumbering Monarch",
        desc: "Deep under the temple ruins, you discover a colossal dragon encased in black crystalline frost. Its single eye opens slightly.",
        choices: [
          { text: "💓 Place your bare palm upon the black crystal", sfx: 'heartbeat', result: "A deep pulse resonates through the ground. The beast bonds its ancient soul to your spirit." },
          { text: "⚔️ Strike the crystal seal to liberate the beast", sfx: 'slash', result: "Cracks shatter across the chamber! A roar shakes the realm, waking ancient guardians." },
          { text: "🔮 Recite the forgotten incantation", sfx: 'shatter', result: "The dragon's eye closes peacefully, granting you its timeless dragon mark." }
        ]
      },
      {
        id: 4,
        title: "The Shadow Doppelgänger",
        desc: "Your reflection in the abyssal pool detaches itself and steps onto dry ground, holding an identical copy of your blade.",
        choices: [
          { text: "⚔️ Engage in a duel with your reflection", sfx: 'slash', result: "Every strike is mirrored with lethal precision until you break the rhythm with raw instinct." },
          { text: "🌌 Sheathe your blade and merge with it", sfx: 'auraBurst', result: "The reflection dissolves into your shadow, doubling your internal spiritual strength." },
          { text: "⚡ Blast the pool with concentrated shockwaves", sfx: 'lightning', result: "The reflection shatters into shadowy droplets, revealing a secret ancient scroll beneath." }
        ]
      }
    ];

    function getNextScenario() {
      let seen = JSON.parse(sessionStorage.getItem('aura_seen_scenarios') || '[]');
      let available = SCENARIO_POOL.filter(s => !seen.includes(s.id));

      if (available.length === 0) {
        seen = [];
        available = [...SCENARIO_POOL];
      }

      const chosen = available[Math.floor(Math.random() * available.length)];
      seen.push(chosen.id);
      sessionStorage.setItem('aura_seen_scenarios', JSON.stringify(seen));
      return chosen;
    }

    // 3. Inject Styles
    const style = document.createElement('style');
    style.id = 'aura-vault-styles';
    style.textContent = `
      .vault-modal {
        position: fixed !important; inset: 0 !important; background: rgba(0, 0, 0, 0.94) !important;
        backdrop-filter: blur(14px) !important; -webkit-backdrop-filter: blur(14px) !important;
        z-index: 9999999 !important; display: none; align-items: center; justify-content: center; padding: 18px;
        box-sizing: border-box;
      }
      .vault-modal.active { display: flex !important; }

      .vault-card {
        background: #0d0d12; border: 1px solid rgba(255, 255, 255, 0.2);
        box-shadow: 0 0 50px rgba(147, 51, 234, 0.35); max-width: 480px; width: 100%;
        padding: 24px 20px; text-align: center; border-radius: 4px; box-sizing: border-box;
      }

      .vault-tabs { display: flex; gap: 8px; margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 12px; justify-content: center; }
      .vault-tab-btn { background: transparent; border: 1px solid rgba(255,255,255,0.2); color: #888; padding: 7px 14px; font-size: 11px; letter-spacing: 1.5px; cursor: pointer; text-transform: uppercase; border-radius: 2px; }
      .vault-tab-btn.active { background: #ff3e3e; color: #fff; border-color: #ff3e3e; font-weight: 700; }

      .scenario-badge { font-size: 10px; letter-spacing: 3px; color: #a855f7; text-transform: uppercase; margin-bottom: 6px; font-weight: 700; }
      .scenario-title { font-size: 20px; color: #fff; margin-bottom: 12px; font-weight: 700; }
      .scenario-desc { font-size: 15px; color: #d4d4d8; font-style: italic; line-height: 1.6; margin-bottom: 20px; text-align: left; background: rgba(255,255,255,0.04); padding: 12px 14px; border-left: 2px solid #a855f7; }

      .choices-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 18px; }
      .choice-btn { background: #15151c; border: 1px solid rgba(255,255,255,0.15); color: #f4f4f2; padding: 11px 14px; text-align: left; font-size: 13px; cursor: pointer; border-radius: 3px; }
      .choice-btn:hover { background: #22222d; border-color: #ff3e3e; }

      .scenario-outcome { display: none; background: rgba(147, 51, 234, 0.15); border: 1px solid rgba(147, 51, 234, 0.4); padding: 14px; margin-bottom: 18px; border-radius: 3px; text-align: left; }
      .scenario-outcome.active { display: block; }
      .outcome-tag { font-size: 9px; letter-spacing: 2px; color: #ff3e3e; text-transform: uppercase; margin-bottom: 4px; font-weight: 700; }
      .outcome-text { font-style: italic; font-size: 15px; color: #fff; line-height: 1.5; }

      .soundboard-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 14px; }
      .sfx-card { background: #15151c; border: 1px solid rgba(255, 255, 255, 0.15); padding: 14px 10px; cursor: pointer; text-align: center; border-radius: 3px; }
      .sfx-card:active { transform: scale(0.96); background: #22222d; }
      .sfx-icon { font-size: 22px; margin-bottom: 4px; }
      .sfx-name { font-size: 11px; letter-spacing: 1px; color: #fff; text-transform: uppercase; font-weight: 700; }

      .vault-foot { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 14px; }
      .vault-btn { background: #fff; color: #000; border: none; padding: 9px 18px; font-size: 10.5px; font-weight: 700; letter-spacing: 1.5px; cursor: pointer; text-transform: uppercase; border-radius: 2px; }
      .vault-btn-alt { background: transparent; color: #bbb; border: 1px solid rgba(255,255,255,0.2); }

      /* Secret Clickable Rune (Bottom-Right) */
      .secret-rune {
        position: fixed !important; bottom: 15px !important; right: 15px !important;
        font-size: 20px !important; color: rgba(255, 255, 255, 0.4) !important;
        cursor: pointer !important; user-select: none !important; z-index: 999999 !important;
        padding: 10px !important; background: rgba(0,0,0,0.5); border-radius: 50%;
        line-height: 1; text-align: center;
      }
      .secret-rune:hover { color: #ff3e3e !important; transform: scale(1.2); }

      #vault-fx { position: fixed !important; inset: 0 !important; pointer-events: none !important; z-index: 9999998 !important; }
      .fx-flash { animation: shadowFlash 0.5s ease-out; }
      @keyframes shadowFlash { 0% { background: rgba(147, 51, 234, 0.5); filter: invert(1); } 100% { background: transparent; filter: none; } }
    `;
    document.head.appendChild(style);

    // 4. Inject DOM Elements
    document.body.insertAdjacentHTML('beforeend', `
      <div id="vault-fx"></div>
      <div class="secret-rune" id="vaultRune" title="Secret Portal">𓁿</div>

      <div class="vault-modal" id="vaultModal">
        <div class="vault-card">
          <div class="vault-tabs">
            <button type="button" class="vault-tab-btn active" id="tabGameBtn">Fate of Shadow</button>
            <button type="button" class="vault-tab-btn" id="tabSfxBtn">Soundboard</button>
          </div>

          <div id="sectionGame">
            <div class="scenario-badge">Interactive Lore Portal</div>
            <div class="scenario-title" id="scenTitle">Loading...</div>
            <div class="scenario-desc" id="scenDesc">Loading timeline...</div>
            <div class="choices-list" id="choicesContainer"></div>
            <div class="scenario-outcome" id="scenOutcome">
              <div class="outcome-tag">Fate Sealed</div>
              <div class="outcome-text" id="outcomeText"></div>
            </div>
          </div>

          <div id="sectionSfx" style="display: none;">
            <div class="scenario-badge" style="color: #ff3e3e;">Combat SFX Matrix</div>
            <div class="scenario-title" style="margin-bottom: 14px;">Anime Soundboard</div>
            <div class="soundboard-grid">
              <div class="sfx-card" data-sfx="slash"><div class="sfx-icon">⚔️</div><div class="sfx-name">Katana Slash</div></div>
              <div class="sfx-card" data-sfx="lightning"><div class="sfx-icon">⚡</div><div class="sfx-name">Dark Lightning</div></div>
              <div class="sfx-card" data-sfx="auraBurst"><div class="sfx-icon">🌌</div><div class="sfx-name">Aura Burst</div></div>
              <div class="sfx-card" data-sfx="heartbeat"><div class="sfx-icon">💓</div><div class="sfx-name">Abyssal Pulse</div></div>
            </div>
            <div class="sfx-card" data-sfx="shatter" style="margin-bottom: 14px; border-color: rgba(168,85,247,0.5);">
              <div class="sfx-icon">🔮</div>
              <div class="sfx-name">Reality Shatter</div>
            </div>
          </div>

          <div class="vault-foot">
            <button type="button" class="vault-btn vault-btn-alt" id="nextScenBtn">New Scenario</button>
            <button type="button" class="vault-btn" id="vaultCloseBtn">Close</button>
          </div>
        </div>
      </div>
    `);

    // 5. Logic & Listeners
    function loadNewScenario() {
      const scenario = getNextScenario();
      document.getElementById('scenTitle').textContent = scenario.title;
      document.getElementById('scenDesc').textContent = scenario.desc;
      document.getElementById('scenOutcome').classList.remove('active');

      const container = document.getElementById('choicesContainer');
      container.innerHTML = '';

      scenario.choices.forEach(c => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.textContent = c.text;
        btn.onclick = function () {
          if (AuraSFX[c.sfx]) AuraSFX[c.sfx]();
          const fx = document.getElementById('vault-fx');
          fx.classList.add('fx-flash');
          setTimeout(() => fx.classList.remove('fx-flash'), 500);

          document.getElementById('outcomeText').textContent = c.result;
          document.getElementById('scenOutcome').classList.add('active');
        };
        container.appendChild(btn);
      });
    }

    window.openAuraVault = function () {
      AuraSFX.shatter();
      loadNewScenario();
      const fx = document.getElementById('vault-fx');
      fx.classList.add('fx-flash');
      setTimeout(() => fx.classList.remove('fx-flash'), 500);
      document.getElementById('vaultModal').classList.add('active');
    };

    window.closeAuraVault = function () {
      document.getElementById('vaultModal').classList.remove('active');
    };

    // Tab buttons
    document.getElementById('tabGameBtn').onclick = function () {
      AuraSFX.tap();
      this.classList.add('active');
      document.getElementById('tabSfxBtn').classList.remove('active');
      document.getElementById('sectionGame').style.display = 'block';
      document.getElementById('sectionSfx').style.display = 'none';
      document.getElementById('nextScenBtn').style.display = 'inline-block';
    };

    document.getElementById('tabSfxBtn').onclick = function () {
      AuraSFX.tap();
      this.classList.add('active');
      document.getElementById('tabGameBtn').classList.remove('active');
      document.getElementById('sectionGame').style.display = 'none';
      document.getElementById('sectionSfx').style.display = 'block';
      document.getElementById('nextScenBtn').style.display = 'none';
    };

    // Soundboard items
    document.querySelectorAll('.sfx-card').forEach(card => {
      card.onclick = function () {
        const sfx = this.getAttribute('data-sfx');
        if (AuraSFX[sfx]) AuraSFX[sfx]();
      };
    });

    document.getElementById('nextScenBtn').onclick = function () {
      AuraSFX.tap();
      loadNewScenario();
    };

    document.getElementById('vaultCloseBtn').onclick = window.closeAuraVault;

    // 5 Taps Trigger on Rune
    let taps = 0;
    const rune = document.getElementById('vaultRune');
    rune.onclick = function () {
      taps++;
      AuraSFX.tap();
      rune.style.transform = `scale(${1 + taps * 0.15})`;
      if (taps >= 5) {
        window.openAuraVault();
        taps = 0;
        rune.style.transform = 'scale(1)';
      }
    };

    // Keyboard trigger (Type SHADOW)
    let typed = '';
    window.addEventListener('keydown', (e) => {
      typed += e.key.toUpperCase();
      if (typed.length > 10) typed = typed.slice(-10);
      if (typed.endsWith('SHADOW') || typed.endsWith('AURA')) {
        window.openAuraVault();
        typed = '';
      }
    });

    console.log("⚔️ Aura Shadow Realm Engine Loaded Successfully!");
  }

  // Safe DOM ready check
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuraEngine);
  } else {
    initAuraEngine();
  }
})();
      
