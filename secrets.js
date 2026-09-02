// ================= AURA UNIVERSE: SHADOW GLOW & EMBER ENGINE =================
(function () {
  // 1. Fullscreen Overlay Canvas Create Karein
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.id = 'aura-glow-canvas';
  
  // Style: Screen ke upar rahega par clicks/scroll ko block nahi karega
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  canvas.style.opacity = '0.85';
  document.body.appendChild(canvas);

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // 2. Color Palette (Dark Violet & Crimson Shadow Energy)
  const colors = [
    'rgba(168, 85, 247, ', // Purple Aura
    'rgba(192, 132, 252, ', // Light Violet
    'rgba(239, 68, 68, ',   // Crimson Flame
    'rgba(244, 63, 94, '    // Rose Aura
  ];

  // 3. Ambient Floating Embers (Background Energy)
  const embers = [];
  const TOTAL_EMBERS = window.innerWidth < 768 ? 18 : 35; // Mobile ke liye optimized

  class Ember {
    constructor() {
      this.reset(true);
    }
    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : height + 10;
      this.size = Math.random() * 2.2 + 0.8;
      this.speedY = Math.random() * 0.8 + 0.3;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.alpha = Math.random() * 0.6 + 0.2;
      this.fade = Math.random() * 0.005 + 0.002;
    }
    update() {
      this.y -= this.speedY;
      this.x += this.speedX;
      this.alpha -= this.fade;
      if (this.y < -10 || this.alpha <= 0) this.reset();
    }
    draw() {
      ctx.save();
      ctx.shadowBlur = 12;
      ctx.shadowColor = this.color + '0.8)';
      ctx.fillStyle = this.color + this.alpha + ')';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < TOTAL_EMBERS; i++) {
    embers.push(new Ember());
  }

  // 4. Interactive Touch & Cursor Aura Trail
  const trails = [];

  class TrailParticle {
    constructor(x, y) {
      this.x = x + (Math.random() - 0.5) * 8;
      this.y = y + (Math.random() - 0.5) * 8;
      this.size = Math.random() * 5 + 3;
      this.speedX = (Math.random() - 0.5) * 1.5;
      this.speedY = (Math.random() - 0.5) * 1.5 - 0.5;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.alpha = 0.85;
      this.decay = 0.035;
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
      ctx.shadowBlur = 16;
      ctx.shadowColor = this.color + '1)';
      ctx.fillStyle = this.color + this.alpha + ')';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function addTrail(x, y) {
    for (let i = 0; i < 2; i++) {
      trails.push(new TrailParticle(x, y));
    }
    if (trails.length > 50) trails.shift();
  }

  // Desktop Mouse Movement
  window.addEventListener('mousemove', (e) => {
    addTrail(e.clientX, e.clientY);
  });

  // Mobile Touch Swipe Movement
  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      addTrail(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  // 5. 60FPS Render Loop
  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Draw ambient floating embers
    for (let i = 0; i < embers.length; i++) {
      embers[i].update();
      embers[i].draw();
    }

    // Draw touch/cursor trail
    for (let i = trails.length - 1; i >= 0; i--) {
      trails[i].update();
      trails[i].draw();
      if (trails[i].alpha <= 0) {
        trails.splice(i, 1);
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
})();
