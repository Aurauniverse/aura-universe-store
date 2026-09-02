// ================= SUPREME SHADOW AURA: HYPER-GLOW ENGINE =================
(function () {
  // 1. Setup Canvas Overlay
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.id = 'supreme-aura-canvas';

  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '99999';
  canvas.style.mixBlendMode = 'screen'; // High intensity glow blend
  document.body.appendChild(canvas);

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // 2. Cursor / Touch Core Tracker (Smooth Lerp)
  const pointer = {
    x: width / 2,
    y: height / 2,
    targetX: width / 2,
    targetY: height / 2,
    active: false
  };

  const updatePointer = (x, y) => {
    pointer.targetX = x;
    pointer.targetY = y;
    pointer.active = true;
  };

  window.addEventListener('mousemove', (e) => updatePointer(e.clientX, e.clientY));
  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  // 3. Glow Colors Palette (Neon Violet, Deep Purple, Electric Crimson)
  const glowColors = [
    { r: 168, g: 85, b: 247 }, // Neon Violet (#a855f7)
    { r: 192, g: 132, b: 252 }, // Bright Lavender (#c084fc)
    { r: 239, g: 68, b: 68 },   // Crimson Spark (#ef4444)
    { r: 139, g: 92, b: 246 }   // Royal Purple (#8b5cf6)
  ];

  // 4. Floating Shadow Aura Wisps
  const particles = [];
  const TOTAL_WISPS = window.innerWidth < 768 ? 25 : 55;

  class AuraWisp {
    constructor() {
      this.init(true);
    }

    init(randomY = false) {
      this.x = Math.random() * width;
      this.y = randomY ? Math.random() * height : height + 20;
      this.radius = Math.random() * 4 + 2;
      this.baseRadius = this.radius;
      this.speedY = Math.random() * 1.4 + 0.6;
      this.speedX = (Math.random() - 0.5) * 0.8;
      this.color = glowColors[Math.floor(Math.random() * glowColors.length)];
      this.alpha = Math.random() * 0.7 + 0.3;
      this.fadeSpeed = Math.random() * 0.006 + 0.003;
      this.pulse = Math.random() * Math.PI;
    }

    update() {
      this.y -= this.speedY;
      this.x += this.speedX + Math.sin(this.y * 0.02) * 0.5;
      this.alpha -= this.fadeSpeed;
      this.pulse += 0.04;
      this.radius = this.baseRadius + Math.sin(this.pulse) * 1.5;

      if (this.y < -30 || this.alpha <= 0) {
        this.init(false);
      }
    }

    draw() {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      
      // Radial glow gradient for each particle
      const grad = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, this.radius * 3.5
      );
      grad.addColorStop(0, `rgba(255, 255, 255, ${this.alpha})`);
      grad.addColorStop(0.3, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.alpha * 0.8})`);
      grad.addColorStop(1, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < TOTAL_WISPS; i++) {
    particles.push(new AuraWisp());
  }

  // 5. Interactive Touch / Cursor Trail Sparks
  const sparks = [];

  class TrailSpark {
    constructor(x, y) {
      this.x = x + (Math.random() - 0.5) * 14;
      this.y = y + (Math.random() - 0.5) * 14;
      this.size = Math.random() * 6 + 3;
      this.speedX = (Math.random() - 0.5) * 2.5;
      this.speedY = (Math.random() - 0.5) * 2.5 - 1.2;
      this.color = glowColors[Math.floor(Math.random() * glowColors.length)];
      this.alpha = 1;
      this.decay = Math.random() * 0.03 + 0.02;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.size *= 0.95;
      this.alpha -= this.decay;
    }

    draw() {
      if (this.alpha <= 0 || this.size <= 0.3) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const grad = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, this.size * 4
      );
      grad.addColorStop(0, `rgba(255, 255, 255, ${this.alpha})`);
      grad.addColorStop(0.35, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.alpha * 0.9})`);
      grad.addColorStop(1, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 6. Draw Main Dynamic Cursor Aura Orb
  function drawCursorAura() {
    if (!pointer.active) return;
    
    // Smooth trailing interpolation
    pointer.x += (pointer.targetX - pointer.x) * 0.18;
    pointer.y += (pointer.targetY - pointer.y) * 0.18;

    // Spawn sparks behind movement
    for (let i = 0; i < 2; i++) {
      sparks.push(new TrailSpark(pointer.x, pointer.y));
    }
    if (sparks.length > 70) sparks.shift();

    // Intense center bloom
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const coreGrad = ctx.createRadialGradient(
      pointer.x, pointer.y, 0,
      pointer.x, pointer.y, 65
    );
    coreGrad.addColorStop(0, 'rgba(236, 72, 153, 0.45)');
    coreGrad.addColorStop(0.4, 'rgba(168, 85, 247, 0.25)');
    coreGrad.addColorStop(1, 'rgba(147, 51, 234, 0)');

    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, 65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 7. Render Loop (60 FPS)
  function render() {
    ctx.clearRect(0, 0, width, height);

    // Draw ambient floating glow wisps
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }

    // Draw cursor orb and sparks
    drawCursorAura();

    for (let i = sparks.length - 1; i >= 0; i--) {
      sparks[i].update();
      sparks[i].draw();
      if (sparks[i].alpha <= 0) {
        sparks.splice(i, 1);
      }
    }

    requestAnimationFrame(render);
  }

  render();
})();
