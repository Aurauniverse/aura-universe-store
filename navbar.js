// navbar.js
document.addEventListener("DOMContentLoaded", function () {
  const navbarHTML = `
    <div class="navbar">
      <a href="index.html" class="nav-brand">Aura Universe</a>
      <button class="nav-toggle" id="navToggle" aria-label="Open Menu">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </div>

    <div class="nav-overlay" id="navOverlay"></div>
    
    <div class="nav-menu" id="navMenu">
      <button class="nav-menu-close" id="navClose">✕</button>
      <a href="index.html">Home</a>
      <a href="catalogue.html">Shop</a>
      <a href="track.html">Track Order</a>
      
      <div class="community-menu-block">
        <div class="menu-item-toggle" id="commToggleBtn">
          <span>Community</span>
          <span id="commIcon" style="font-size: 11px;">+</span>
        </div>
        <div class="community-sub-menu" id="communitySubMenu">
          <a href="community.html#reels">Reels</a>
          <a href="community.html#shorts">YouTube Shorts</a>
          <a href="community.html#fullVideos">Video Reviews</a>
          <a href="community.html#fanReviews">Fan Reviews</a>
          <a href="community.html#submitReview" style="color: var(--red-flame);">Submit Video / Review</a>
        </div>
      </div>

      <a href="contact.html">Contact</a>
    </div>
  `;

  // Page ke shuruat mein navbar insert karein
  document.body.insertAdjacentHTML("afterbegin", navbarHTML);

  // Toggle Events setup
  const navToggle = document.getElementById('navToggle');
  const navClose = document.getElementById('navClose');
  const navMenu = document.getElementById('navMenu');
  const navOverlay = document.getElementById('navOverlay');
  const commToggle = document.getElementById('commToggleBtn');
  const subMenu = document.getElementById('communitySubMenu');
  const commIcon = document.getElementById('commIcon');

  function openMenu() {
    navMenu.classList.add('open');
    navOverlay.classList.add('open');
  }
  function closeMenu() {
    navMenu.classList.remove('open');
    navOverlay.classList.remove('open');
  }

  if (navToggle) navToggle.addEventListener('click', openMenu);
  if (navClose) navClose.addEventListener('click', closeMenu);
  if (navOverlay) navOverlay.addEventListener('click', closeMenu);

  if (commToggle) {
    commToggle.addEventListener('click', () => {
      subMenu.classList.toggle('open');
      commIcon.textContent = subMenu.classList.contains('open') ? '—' : '+';
    });
  }
});
