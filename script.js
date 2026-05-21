/* ============================================================
   RITIKABHUMI MAKEOVER — Main JavaScript
   ============================================================ */

// ── AOS (Animate on Scroll) Init ──────────────────────────
AOS.init({
  duration: 900,
  once: true,
  easing: 'ease-out-quart',
  offset: 60
});

// ── NAVBAR ────────────────────────────────────────────────
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  updateActiveNav();
  toggleScrollTop();
});

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
  document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
});

navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// ── ACTIVE NAV HIGHLIGHT ──────────────────────────────────
function updateActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const scrollPos = window.scrollY + 120;
  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');
    const link = document.querySelector(`.nav-link[href="#${id}"]`);
    if (link) {
      if (scrollPos >= top && scrollPos < top + height) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    }
  });
}

// ── SMOOTH SCROLL ─────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ── GALLERY FILTER + LIGHTBOX ─────────────────────────────
const filterBtns = document.querySelectorAll('.filter-btn');
const galleryItems = document.querySelectorAll('.gallery-item');
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbClose = document.getElementById('lb-close');
const lbPrev = document.getElementById('lb-prev');
const lbNext = document.getElementById('lb-next');

let galleryImages = [];
let currentLbIndex = 0;

function buildGalleryImages() {
  galleryImages = Array.from(document.querySelectorAll('.gallery-item:not([style*="display: none"]) img'));
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    galleryItems.forEach(item => {
      const show = filter === 'all' || item.dataset.category === filter;
      item.style.display = show ? '' : 'none';
      item.style.animation = show ? 'fadeSlideUp 0.5s ease both' : '';
    });
    buildGalleryImages();
  });
});

buildGalleryImages();

galleryItems.forEach((item, idx) => {
  item.addEventListener('click', () => {
    buildGalleryImages();
    currentLbIndex = galleryImages.indexOf(item.querySelector('img'));
    openLightbox();
  });
});

function openLightbox() {
  lbImg.src = galleryImages[currentLbIndex]?.src || '';
  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('active');
  document.body.style.overflow = '';
}

lbClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

lbPrev.addEventListener('click', e => {
  e.stopPropagation();
  currentLbIndex = (currentLbIndex - 1 + galleryImages.length) % galleryImages.length;
  lbImg.style.opacity = 0;
  setTimeout(() => {
    lbImg.src = galleryImages[currentLbIndex].src;
    lbImg.style.opacity = 1;
  }, 200);
});

lbNext.addEventListener('click', e => {
  e.stopPropagation();
  currentLbIndex = (currentLbIndex + 1) % galleryImages.length;
  lbImg.style.opacity = 0;
  setTimeout(() => {
    lbImg.src = galleryImages[currentLbIndex].src;
    lbImg.style.opacity = 1;
  }, 200);
});

lbImg.style.transition = 'opacity 0.2s ease';

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('active')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') lbPrev.click();
  if (e.key === 'ArrowRight') lbNext.click();
});

// ── TESTIMONIAL SLIDER ────────────────────────────────────
const track = document.getElementById('testi-track');
const dotsContainer = document.getElementById('testi-dots');
const cards = track?.querySelectorAll('.testi-card');
let tesDragging = false, tesStartX = 0, tesScrollLeft = 0;
let autoSlideTimer;

if (cards && cards.length > 0) {
  // Build dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.classList.add('testi-dot');
    if (i === 0) dot.classList.add('active');
    dot.setAttribute('aria-label', `Testimonial ${i + 1}`);
    dot.addEventListener('click', () => scrollToCard(i));
    dotsContainer.appendChild(dot);
  });

  const dots = dotsContainer.querySelectorAll('.testi-dot');

  function scrollToCard(index) {
    const card = cards[index];
    track.scrollTo({ left: card.offsetLeft - 24, behavior: 'smooth' });
  }

  function updateDots() {
    const scrollRatio = track.scrollLeft / (track.scrollWidth - track.clientWidth);
    const activeIndex = Math.round(scrollRatio * (cards.length - 1));
    dots.forEach((d, i) => d.classList.toggle('active', i === activeIndex));
  }

  track.addEventListener('scroll', updateDots, { passive: true });

  // Drag to scroll
  track.addEventListener('mousedown', e => {
    tesDragging = true;
    tesStartX = e.pageX - track.offsetLeft;
    tesScrollLeft = track.scrollLeft;
    track.style.cursor = 'grabbing';
  });
  track.addEventListener('mouseleave', () => { tesDragging = false; track.style.cursor = 'grab'; });
  track.addEventListener('mouseup', () => { tesDragging = false; track.style.cursor = 'grab'; });
  track.addEventListener('mousemove', e => {
    if (!tesDragging) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    track.scrollLeft = tesScrollLeft - (x - tesStartX);
  });

  // Auto-slide
  let autoIndex = 0;
  function autoSlide() {
    autoIndex = (autoIndex + 1) % cards.length;
    scrollToCard(autoIndex);
  }
  autoSlideTimer = setInterval(autoSlide, 5000);
  track.addEventListener('mouseenter', () => clearInterval(autoSlideTimer));
  track.addEventListener('mouseleave', () => {
    autoSlideTimer = setInterval(autoSlide, 5000);
  });
}

// ── SCROLL TO TOP ─────────────────────────────────────────
const scrollTopBtn = document.getElementById('scroll-top');

function toggleScrollTop() {
  if (window.scrollY > 400) {
    scrollTopBtn?.classList.add('visible');
  } else {
    scrollTopBtn?.classList.remove('visible');
  }
}

scrollTopBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ── CONTACT FORM ──────────────────────────────────────────
const contactForm = document.getElementById('contact-form');
contactForm?.addEventListener('submit', e => {
  e.preventDefault();
  const btn = contactForm.querySelector('button[type="submit"]');
  const original = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
  btn.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
  setTimeout(() => {
    btn.innerHTML = original;
    btn.style.background = '';
    contactForm.reset();
  }, 3000);
});

// ── PARTICLE CANVAS ───────────────────────────────────────
const canvas = document.getElementById('particles-canvas');
const ctx = canvas?.getContext('2d');

if (canvas && ctx) {
  let particles = [];
  const PARTICLE_COUNT = 55;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2.5 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.4 - 0.15;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.life = 0;
      this.maxLife = Math.random() * 300 + 200;
      // Gold to rose tones
      const hue = Math.random() > 0.5 ? 36 : 345; // gold or rose
      this.color = `hsla(${hue}, 70%, 70%, ${this.opacity})`;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.life++;
      if (this.life > this.maxLife || this.y < -10) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity * (1 - this.life / this.maxLife);
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 6;
      ctx.shadowColor = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function initParticles() {
    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
  }

  resizeCanvas();
  initParticles();
  animateParticles();
  window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });
}

// ── COUNTER ANIMATION ─────────────────────────────────────
function animateCounter(el, target, duration = 2000) {
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start += step;
    if (start >= target) {
      el.textContent = target + '+';
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(start) + '+';
    }
  }, 16);
}

const statNums = document.querySelectorAll('.h-num');
let counted = false;
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !counted) {
      counted = true;
      statNums.forEach(el => {
        const val = parseInt(el.textContent);
        if (!isNaN(val)) animateCounter(el, val);
      });
    }
  });
}, { threshold: 0.3 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) observer.observe(heroStats);

// ── GOLDEN SHIMMER ON HEADINGS ────────────────────────────
document.querySelectorAll('.section-title em').forEach(el => {
  el.classList.add('gold-shimmer');
});

// ── TILT EFFECT ON SERVICE CARDS ─────────────────────────
document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotateX = ((y - cy) / cy) * -5;
    const rotateY = ((x - cx) / cx) * 5;
    card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ── INIT ──────────────────────────────────────────────────
updateActiveNav();
toggleScrollTop();
console.log('✦ Ritikabhumi Makeover — Luxury Website Loaded ✦');
