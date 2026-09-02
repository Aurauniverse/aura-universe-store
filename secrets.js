// ================= AURA SHADOW REALM: MINI-GAME & SOUNDBOARD ENGINE =================
(function () {
  // 1. Synthesized Web Audio API Engine (Zero External MP3s)
  const AuraSFX = {
    getAudioCtx() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },

    // ⚔️ Katana Slash / Blade Strike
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

    // ⚡ Dark Lightning Shock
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

    // 🌌 Sub-Bass Aura Burst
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

    // 💓 Demon / Abyssal Heartbeat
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

    // 🔮 Reality Shatter (Chime Arpeggio)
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

  // 2. Non-Repeating Scenarios Pool (Fate of the Shadow)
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
    },
    {
      id: 5,
      title: "The Merchant of the Void",
      desc: "A hooded figure emerges from black mist, offering three forbidden relics in exchange for a drop of your essence.",
      choices: [
        { text: "🔮 Choose the Cursed Runic Grimoire", sfx: 'shatter', result: "The pages turn automatically, revealing forbidden chapter battle scripts." },
        { text: "⚡ Choose the Shadow Fang Dagger", sfx: 'slash', result: "The dagger hums with high-frequency darkness, ready to cut through dimensional barriers." },
        { text: "💓 Refuse the trade and banish the merchant", sfx: 'heartbeat', result: "The merchant chuckles: 'Wise choice, young sovereign' and vanishes into thin air." }
      ]
    },
    {
      id: 6,
      title: "The Blood Moon Convergence",
      desc: "The moon turns crimson red. All shadow creatures across the continent begin howling in unison.",
      choices: [
        { text: "🌌 Command the creatures to fall silent", sfx: 'auraBurst', result: "Your sovereign presence sweeps across the hills. Every beast instantly bows to the dirt." },
        { text: "⚡ Absorb the red moonlight energy", sfx: 'lightning', result: "A crimson crest burns onto your forehead. You attain 'Blood Eclipse Vision'." },
        { text: "⚔️ Stand guard at the mortal sanctuary", sfx: 'slash', result: "You cut down approaching fiends throughout the night, protecting innocent souls in secret." }
      ]
    },
    {
      id: 7,
      title: "The Forgotten Executioner",
      desc: "A headless knight in rusted armor blocks the mountain pass, holding an executioner's greataxe dripping with dark mist.",
      choices: [
        { text: "⚔️ Speed blitz with blinding shadow-steps", sfx: 'slash', result: "In a fraction of a second, your blade severs the armor's core. The knight turns to stardust." },
        { text: "🔮 Cast the Ancient Monarch's Seal", sfx: 'shatter', result: "The executioner recognizes the seal, plants his axe into the dirt, and yields the pass." },
        { text: "💓 Unleash a terrifying killing intent aura", sfx: 'heartbeat', result: "The executioner trembles and dissolves back into the shadows of the gorge." }
      ]
    },
    {
      id: 8,
      title: "The Library of Infinite Echoes",
      desc: "You enter a floating archive where millions of books whisper forgotten tales of the universe simultaneously.",
      choices: [
        { text: "🔮 Open the Book of the First Shadow King", sfx: 'shatter', result: "You witness the creation of the universe and how Aura inherited the primal flame." },
        { text: "⚡ Read the Chronicles of Future Battles", sfx: 'lightning', result: "A glimpse of Chapter 3 flashes before your eyes—a battlefield under two suns." },
        { text: "🌌 Consume the floating memories into your soul", sfx: 'auraBurst', result: "Ten thousand years of tactical combat knowledge flood your instincts instantly." }
      ]
    }
  ];

  // 3. Smart Non-Repeating Selector Logic
  function getNextScenario() {
    let seen = JSON.parse(sessionStorage.getItem('aura_seen_scenarios') || '[]');
    let available = SCENARIO_POOL.filter(s => !seen.includes(s.id));

    // Reset if all seen
    if (available.length === 0) {
      seen = [];
      available = [...SCENARIO_POOL];
    }

    const chosen = available[Math.floor(Math.random() * available.length)];
    seen.push(chosen.id);
    sessionStorage.setItem('aura_seen_scenarios', JSON.stringify(seen));
    return chosen;
  }

  // 4. Inject Dynamic CSS
  const style = document.createElement('style');
  style.textContent = `
    /* Modal Container */
    .vault-modal {
      position: fixed; inset: 0; background: rgba(0, 0, 0, 0.94);
      backdrop-filter: blur(14px); z-index: 100000; display: none;
      align-items: center; justify-content: center; padding: 18px;
    }
    .vault-modal.active { display: flex; animation: vaultPop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
    @keyframes vaultPop { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }

    .vault-card {
      background: #0d0d12; border: 1px solid rgba(255, 255, 255, 0.18);
      box-shadow: 0 0 50px rgba(147, 51, 234, 0.3); max-width: 480px; width: 100%;
      padding: 24px 20px; text-align: center; border-radius: 4px; box-sizing: border-box;
    }

    /* Tabs Header */
    .vault-tabs {
      display: flex; gap: 8px; margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.1);
      padding-bottom: 12px; justify-content: center;
    }
    .vault-tab-btn {
      background: transparent; border: 1px solid rgba(255,255,255,0.15); color: #888;
      padding: 7px 14px; font-family: 'Cinzel', serif; font-size: 11px; letter-spacing: 1.5px;
      cursor: pointer; text-transform: uppercase; transition: all 0.2s ease; border-radius: 2px;
    }
    .vault-tab-btn.active { background: #ff3e3e; color: #fff; border-color: #ff3e3e; }

    /* Scenario Game UI */
    .scenario-badge { font-family: 'Cinzel', serif; font-size: 10px; letter-spacing: 3px; color: #a855f7; text-transform: uppercase; margin-bottom: 6px; }
    .scenario-title { font-family: 'Cinzel', serif; font-size: 20px; color: #fff; margin-bottom: 12px; font-weight: 700; }
    .scenario-desc { font-family: 'Cormorant Garamond', serif; font-size: 16px; color: #d4d4d8; font-style: italic; line-height: 1.6; margin-bottom: 20px; text-align: left; background: rgba(255,255,255,0.03); padding: 12px 14px; border-left: 2px solid #a855f7; }

    .choices-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 18px; }
    .choice-btn {
      background: #15151c; border: 1px solid rgba(255,255,255,0.12); color: #f4f4f2;
      padding: 11px 14px; text-align: left; font-size: 13px; font-family: 'Inter', sans-serif;
      cursor: pointer; transition: all 0.2s ease; border-radius: 3px;
    }
    .choice-btn:hover { background: #22222d; border-color: #ff3e3e; transform: translateX(3px); }

    .scenario-outcome {
      display: none; background: rgba(147, 51, 234, 0.12); border: 1px solid rgba(147, 51, 234, 0.4);
      padding: 14px; margin-bottom: 18px; border-radius: 3px; text-align: left;
    }
    .scenario-outcome.active { display: block; animation: outcomeFade 0.3s ease; }
    @keyframes outcomeFade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
    .outcome-tag { font-family: 'Cinzel', serif; font-size: 9px; letter-spacing: 2px; color: #ff3e3e; text-transform: uppercase; margin-bottom: 4px; font-weight: 700; }
    .outcome-text { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 15.5px; color: #fff; line-height: 1.5; }

    /* Soundboard UI */
    .soundboard-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 20px; }
    .sfx-card {
      background: #15151c; border: 1px solid rgba(255, 255, 255, 0.12); padding: 14px 10px;
      cursor: pointer; text-align: center; border-radius: 3px; transition: all 0.2s ease;
    }
    .sfx-card:active { transform: scale(0.96); }
    .sfx-card:hover { border-color: #a855f7; background: #1f1f2a; box-shadow: 0 0 15px rgba(168, 85, 247, 0.2); }
    .sfx-icon { font-size: 22px; margin-bottom: 6px; }
    .sfx-name { font-family: 'Cinzel', serif; font-size: 11px; letter-spacing: 1px; color: #fff; text-transform: uppercase; font-weight: 700; }
    .sfx-desc { font-size: 9.5px; color: #888; margin-top: 3px; }

    /* Bottom Action Controls */
    .vault-foot { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 14px; }
    .vault-btn {
      background: #fff; color: #000; font-family: 'Cinzel', serif; border: none; padding: 9px 18px;
      font-size: 10.5px; font-weight: 700; letter-spacing: 1.5px; cursor: pointer; text-transform: uppercase;
      transition: all 0.2s ease; border-radius: 2px;
    }
    .vault-btn:hover { background: #ff3e3e; color: #fff; }
    .vault-btn-alt { background: transparent; color: #bbb; border: 1px solid rgba(255,255,255,0.2); }
    .vault-btn-alt:hover { background: rgba(255,255,255,0.1); color: #fff; }

    /* Runic Trigger */
    .secret-rune {
      position: fixed; bottom: 8px; right: 12px; font-size: 14px;
      color: rgba(255, 255, 255, 0.15); cursor: pointer; user-select: none;
      transition: all 0.3s ease; z-index: 1000;
    }
    .secret-rune:hover { color: #ff3e3e; transform: scale(1.3); }

    /* Screen FX */
    #vault-fx { position: fixed; inset: 0; pointer-events: none; z-index: 99999; }
    .fx-flash { animation: shadowFlash 0.5s ease-out; }
    @keyframes shadowFlash { 0% { background: rgba(147, 51, 234, 0.4); filter: invert(1); } 100% { background: transparent; filter: none; } }
  `;
  document.head.appendChild(style);

  // 5. Inject DOM Elements
  document.body.insertAdjacentHTML('beforeend', `
    <div id="vault-fx"></div>
    <div class="secret-rune" id="vaultRune" title="Ancient Void Portal">𓁿</div>

    <div class="vault-modal" id="vaultModal">
      <div class="vault-card">
        <div class="vault-tabs">
          <button class="vault-tab-btn active" id="tabGameBtn">Fate of Shadow</button>
          <button class="vault-tab-btn" id="tabSfxBtn">Combat Soundboard</button>
        </div>

        <!-- Section 1: Mini Story Game -->
        <div id="sectionGame">
          <div class="scenario-badge">Interactive Lore Portal</div>
          <div class="scenario-title" id="scenTitle">The Obsidian Gate</div>
          <div class="scenario-desc" id="scenDesc">Loading ancient timeline...</div>
          
          <div class="choices-list" id="choicesContainer"></div>

          <div class="scenario-outcome" id="scenOutcome">
            <div class="outcome-tag">Fate Sealed</div>
            <div class="outcome-text" id="outcomeText"></div>
          </div>
        </div>

        <!-- Section 2: Combat Soundboard -->
        <div id="sectionSfx" style="display: none;">
          <div class="scenario-badge" style="color: #ff3e3e;">Synthesized Combat SFX</div>
          <div class="scenario-title" style="margin-bottom: 16px;">Anime SFX Matrix</div>
          
          <div class="soundboard-grid">
            <div class="sfx-card" data-sfx="slash">
              <div class="sfx-icon">⚔️</div>
              <div class="sfx-name">Katana Slash</div>
              <div class="sfx-desc">Blade Strike</div>
            </div>
            <div class="sfx-card" data-sfx="lightning">
              <div class="sfx-icon">⚡</div>
              <div class="sfx-name">Dark Lightning</div>
              <div class="sfx-desc">Shockwave</div>
            </div>
            <div class="sfx-card" data-sfx="auraBurst">
              <div class="sfx-icon">🌌</div>
              <div class="sfx-name">Aura Burst</div>
              <div class="sfx-desc">Sub-Bass Boom</div>
            </div>
            <div class="sfx-card" data-sfx="heartbeat">
              <div class="sfx-icon">💓</div>
              <div class="sfx-name">Abyssal Pulse</div>
              <div class="sfx-desc">Demon Heartbeat</div>
            </div>
          </div>

          <div class="sfx-card" data-sfx="shatter" style="margin-bottom: 18px; border-color: rgba(168,85,247,0.4);">
            <div class="sfx-icon">🔮</div>
            <div class="sfx-name">Reality Shatter</div>
            <div class="sfx-desc">Dimensional Chime</div>
          </div>
        </div>

        <!-- Footer Actions -->
        <div class="vault-foot">
          <button class="vault-btn vault-btn-alt" id="nextScenBtn">New Scenario</button>
          <button class="vault-btn" id="vaultCloseBtn">Seal Portal</button>
        </div>
      </div>
    </div>
  `);

  // 6. UI Interaction & Game Engine Logic
  let currentScenario = null;

  function loadNewScenario() {
    currentScenario = getNextScenario();
    document.getElementById('scenTitle').textContent = currentScenario.title;
    document.getElementById('scenDesc').textContent = currentScenario.desc;
    document.getElementById('scenOutcome').classList.remove('active');

    const container = document.getElementById('choicesContainer');
    container.innerH
