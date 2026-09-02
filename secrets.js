// ================= AURA UNIVERSE: SUBTLE MICRO-GLOW ENGINE =================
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
  canvas.style.mixBlendMode = 'screen';
  document.body.appendChild(canvas);

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // 2. Touch / Cursor Tracker with Auto-Fade
  const pointer = {
    x: width / 2,
    y: height / 2,
    targetX: width / 2,
    targetY: height / 2,
    active: false,
    alpha: 0 // Smooth fade-in/out
  };

  const updatePointer = (x, y) => {
    pointer.targetX = x;
    pointer.targetY = y;
    pointer.active = true;
  };

  const stopPointer = () => {
    pointer.active = false;
  };

  // Touch Events (Mobile)
  window.addEventListener('touchstart', (e) => {
    if (e.touches.length > 0) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  window.addEventListener('touchend', stopPointer, { passive: true });
  window.addEventListener('touchcancel', stopPointer, { passive: true });

  // Mouse Events (Desktop)
  window.addEventListener('mousemove', (e) => updatePointer(e.clientX, e.clientY));
  window.addEventListener('mouseleave', stopPointer);

  // 3. Glow Colors Palette
  const glowColors = [
    { r: 168, g: 85, b: 247 }, // Neon Violet
    { r: 192, g: 132, b: 252 }, // Bright Lavender
    { r: 239, g: 68, b: 68 },   // Crimson Spark
    { r: 139, g: 92, b: 246 }   // Purple
  ];

  // 4. Tiny Ambient Floating Wisps (Chote Embers)
  const particles = [];
  const TOTAL_WISPS = window.innerWidth < 768 ? 20 : 40;

  class AuraWisp {
    constructor() {
      this.init(true);
    }

    init(randomY = false) {
      this.x = Math.random() * width;
      this.y = randomY ? Math.random() * height : height + 10;
      this.radius = Math.random() * 1.2 + 0.6; // Chota size (0.6px - 1.8px)
      this.baseRadius = this.radius;
      this.speedY = Math.random() * 0.8 + 0.3;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.color = glowColors[Math.floor(Math.random() * glowColors.length)];
      this.alpha = Math.random() * 0.5 + 0.2;
      this.fadeSpeed = Math.random() * 0.005 + 0.002;
    }

    update() {
      this.y -= this.speedY;
      this.x += this.speedX;
      this.alpha -= this.fadeSpeed;

      if (this.y < -10 || this.alpha <= 0) {
        this.init(false);
      }
    }

    draw() {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      
      const grad = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, this.radius * 2.2
      );
      grad.addColorStop(0, `rgba(255, 255, 255, ${this.alpha})`);
      grad.addColorStop(0.4, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.alpha * 0.7})`);
      grad.addColorStop(1, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < TOTAL_WISPS; i++) {
    particles.push(new AuraWisp());
  }

  // 5. Small Touch Trail Sparks (Micro Particles)
  const sparks = [];

  class TrailSpark {
    constructor(x, y) {
      this.x = x + (Math.random() - 0.5) * 6;
      this.y = y + (Math.random() - 0.5) * 6;
      this.size = Math.random() * 1.8 + 0.8; // Tiny trail spark size
      this.speedX = (Math.random() - 0.5) * 1.2;
      this.speedY = (Math.random() - 0.5) * 1.2 - 0.4;
      this.color = glowColors[Math.floor(Math.random() * glowColors.length)];
      this.alpha = 0.9;
      this.decay = Math.random() * 0.04 + 0.03;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.size *= 0.94;
      this.alpha -= this.decay;
    }

    draw() {
      if (this.alpha <= 0 || this.size <= 0.2) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const grad = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, this.size * 2.5
      );
      grad.addColorStop(0, `rgba(255, 255, 255, ${this.alpha})`);
      grad.addColorStop(0.5, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.alpha * 0.8})`);
      grad.addColorStop(1, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 6. Draw Small Dynamic Finger Glow Orb
  function drawCursorAura() {
    // Smooth fade in / fade out
    if (pointer.active) {
      pointer.alpha = Math.min(1, pointer.alpha + 0.15);
    } else {
      pointer.alpha = Math.max(0, pointer.alpha - 0.1);
    }

    if (pointer.alpha <= 0.01) return;

    pointer.x += (pointer.targetX - pointer.x) * 0.25;
    pointer.y += (pointer.targetY - pointer.y) * 0.25;

    // Finger chalte waqt hi sparks banenge
    if (pointer.active) {
      sparks.push(new TrailSpark(pointer.x, pointer.y));
      if (sparks.length > 40) sparks.shift();
    }

    // Small, subtle core glow (Radius sirf 22px)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const coreGrad = ctx.createRadialGradient(
      pointer.x, pointer.y, 0,
      pointer.x, pointer.y, 22
    );
    coreGrad.addColorStop(0, `rgba(255, 255, 255, ${0.4 * pointer.alpha})`);
    coreGrad.addColorStop(0.3, `rgba(168, 85, 247, ${0.35 * pointer.alpha})`);
    coreGrad.addColorStop(1, `rgba(147, 51, 234, 0)`);

    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 7. Render Loop (60 FPS)
  function render() {
    ctx.clearRect(0, 0, width, height);

    // Ambient floating wisps
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }

    // Finger glow & sparks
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
